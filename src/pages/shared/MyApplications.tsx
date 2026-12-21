import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, ExternalLink, FilePlus2, Search, Save, Clock3, CheckCircle2 } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Stage =
  | 'saved' | 'researching' | 'eligible' | 'preparing' | 'submitted'
  | 'follow_up' | 'interview' | 'accepted' | 'rejected' | 'withdrawn'
  | 'awarded' | 'disbursed';

type Application = {
  id: string;
  grant_id: string;
  status: Stage;
  notes: string | null;
  next_action: string | null;
  next_action_date: string | null;
  submitted_at: string | null;
  follow_up_date: string | null;
  grant?: {
    id: string;
    name: string;
    organization: string;
    deadline: string | null;
    link: string | null;
    amount_min: number | null;
    amount_max: number | null;
    currency: string;
    is_rolling: boolean;
  };
};

const STAGES: { value: Stage; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'researching', label: 'Researching' },
  { value: 'eligible', label: 'Eligible' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'interview', label: 'Interview' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: 'awarded', label: 'Awarded' },
  { value: 'disbursed', label: 'Disbursed' },
];

const labelFor = (value: string) => STAGES.find((s) => s.value === value)?.label ?? value;

function amountLabel(g?: Application['grant']) {
  if (!g || (g.amount_min == null && g.amount_max == null)) return 'Amount not listed';
  const min = g.amount_min == null ? null : g.amount_min.toLocaleString();
  const max = g.amount_max == null ? null : g.amount_max.toLocaleString();
  if (min && max && min !== max) return `${g.currency} ${min}–${max}`;
  return `${g.currency} ${max ?? min}`;
}

export default function MyApplications() {
  const { user } = useAuth();
  const location = useLocation();
  const base = location.pathname.startsWith('/m') ? '/m' : '/d';
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [drafts, setDrafts] = useState<Record<string, { notes: string; next_action: string; next_action_date: string; follow_up_date: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const { data: applications = [], isLoading, error } = useQuery({
    queryKey: ['my-grant-applications', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: rows, error: appError } = await (supabase as any)
        .from('grant_applications')
        .select('id, grant_id, status, notes, next_action, next_action_date, submitted_at, follow_up_date')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (appError) throw appError;
      const grantIds = [...new Set((rows ?? []).map((row: any) => row.grant_id).filter(Boolean))];
      if (!grantIds.length) return [] as Application[];
      const { data: grants, error: grantError } = await supabase
        .from('grants')
        .select('id, name, organization, deadline, link, amount_min, amount_max, currency, is_rolling')
        .in('id', grantIds);
      if (grantError) throw grantError;
      const byId = new Map((grants ?? []).map((grant) => [grant.id, grant]));
      return (rows ?? []).map((row: any) => ({ ...row, grant: byId.get(row.grant_id) })) as Application[];
    },
  });

  useEffect(() => {
    setDrafts((current) => {
      const next = { ...current };
      applications.forEach((app) => {
        if (!next[app.id]) next[app.id] = {
          notes: app.notes ?? '',
          next_action: app.next_action ?? '',
          next_action_date: app.next_action_date ?? '',
          follow_up_date: app.follow_up_date ?? '',
        };
      });
      return next;
    });
  }, [applications]);

  const filtered = useMemo(() => applications.filter((app) => {
    const text = `${app.grant?.name ?? ''} ${app.grant?.organization ?? ''}`.toLowerCase();
    return (!search || text.includes(search.toLowerCase())) &&
      (stageFilter === 'all' || app.status === stageFilter);
  }), [applications, search, stageFilter]);

  const counts = useMemo(() => ({
    active: applications.filter((a) => !['rejected', 'withdrawn', 'disbursed'].includes(a.status)).length,
    submitted: applications.filter((a) => ['submitted', 'follow_up', 'interview'].includes(a.status)).length,
    awarded: applications.filter((a) => ['accepted', 'awarded', 'disbursed'].includes(a.status)).length,
  }), [applications]);

  async function updateStage(app: Application, status: Stage) {
    const patch: Record<string, unknown> = { status };
    if (status === 'submitted' && !app.submitted_at) patch.submitted_at = new Date().toISOString();
    const { error } = await (supabase as any).from('grant_applications')
      .update(patch).eq('id', app.id).eq('user_id', user!.id);
    if (error) {
      toast({ title: 'Could not update stage', description: error.message, variant: 'destructive' });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['my-grant-applications', user?.id] });
    toast({ title: 'Application stage updated', description: labelFor(status) });
  }

  async function saveDetails(app: Application) {
    const draft = drafts[app.id];
    if (!draft || !user) return;
    setSavingId(app.id);
    const { error } = await (supabase as any).from('grant_applications').update({
      notes: draft.notes || null,
      next_action: draft.next_action || null,
      next_action_date: draft.next_action_date || null,
      follow_up_date: draft.follow_up_date || null,
    }).eq('id', app.id).eq('user_id', user.id);
    setSavingId(null);
    if (error) {
      toast({ title: 'Could not save application notes', description: error.message, variant: 'destructive' });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['my-grant-applications', user.id] });
    toast({ title: 'Application details saved' });
  }

  if (!user) return (
    <div className="mx-auto max-w-2xl px-6 py-16 text-center space-y-4">
      <h1 className="text-2xl font-display">My grant applications</h1>
      <p className="text-sm text-muted-foreground">Sign in to keep your opportunities, notes, deadlines and follow-ups private to your account.</p>
      <Button asChild><Link to={`${base}/auth`}>Sign in</Link></Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your funding workspace</p>
          <h1 className="text-3xl font-display text-foreground mt-1">My grant applications</h1>
          <p className="text-sm text-muted-foreground mt-1">Move each opportunity from discovery to submission, follow-up and funding.</p>
        </div>
        <Button asChild><Link to={`${base}/grants`}><FilePlus2 className="h-4 w-4 mr-2" /> Find opportunities</Link></Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Active pipeline', value: counts.active },
          { label: 'Submitted / in review', value: counts.submitted },
          { label: 'Accepted / funded', value: counts.awarded },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-2xl font-semibold mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your applications…" className="pl-9" />
        </div>
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="all">All stages</option>
          {STAGES.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
        </select>
      </div>

      {isLoading ? <div className="rounded-2xl border border-border p-8 text-sm text-muted-foreground">Loading your applications…</div> : null}
      {error ? <div className="rounded-2xl border border-destructive/30 p-5 text-sm text-destructive">Could not load applications. The tracker database migration may still need to be applied.</div> : null}
      {!isLoading && !error && applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-3">
          <FilePlus2 className="h-8 w-8 text-muted-foreground mx-auto" />
          <h2 className="font-semibold">Your pipeline starts here</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">Browse the opportunity library and save grants or accelerators you want to pursue. They will appear here for tracking.</p>
          <Button asChild><Link to={`${base}/grants`}>Browse opportunities</Link></Button>
        </div>
      ) : null}

      <div className="space-y-4">
        {filtered.map((app) => {
          const draft = drafts[app.id] ?? { notes: '', next_action: '', next_action_date: '', follow_up_date: '' };
          const deadline = app.grant?.deadline ? new Date(app.grant.deadline) : null;
          const overdue = deadline && isPast(deadline) && !['submitted', 'follow_up', 'interview', 'accepted', 'awarded', 'disbursed', 'rejected', 'withdrawn'].includes(app.status);
          return (
            <article key={app.id} className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs rounded-full bg-primary/10 text-primary px-2.5 py-1 font-medium">{labelFor(app.status)}</span>
                    {overdue ? <span className="text-xs rounded-full bg-destructive/10 text-destructive px-2.5 py-1">Deadline passed</span> : null}
                  </div>
                  <h2 className="text-lg font-semibold mt-2">{app.grant?.name ?? 'Opportunity record'}</h2>
                  <p className="text-sm text-muted-foreground">{app.grant?.organization ?? 'Organization unavailable'} · {amountLabel(app.grant)}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {app.grant?.link ? <Button variant="outline" size="sm" asChild><a href={app.grant.link} target="_blank" rel="noreferrer">Opportunity <ExternalLink className="h-3.5 w-3.5 ml-1" /></a></Button> : null}
                  {deadline ? <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground px-2"><CalendarDays className="h-3.5 w-3.5" /> {format(deadline, 'MMM d, yyyy')}</span> : <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground px-2"><Clock3 className="h-3.5 w-3.5" /> Rolling / no deadline</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Application stage
                  <select value={app.status} onChange={(e) => updateStage(app, e.target.value as Stage)} className="block h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground">
                    {STAGES.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Next action
                  <Input value={draft.next_action} onChange={(e) => setDrafts((d) => ({ ...d, [app.id]: { ...draft, next_action: e.target.value } }))} placeholder="e.g. Adapt project summary" />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Next action date
                  <Input type="date" value={draft.next_action_date} onChange={(e) => setDrafts((d) => ({ ...d, [app.id]: { ...draft, next_action_date: e.target.value } }))} />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-muted-foreground">Follow-up date
                  <Input type="date" value={draft.follow_up_date} onChange={(e) => setDrafts((d) => ({ ...d, [app.id]: { ...draft, follow_up_date: e.target.value } }))} />
                </label>
              </div>
              <label className="block space-y-1.5 text-xs font-medium text-muted-foreground">Private notes
                <textarea value={draft.notes} onChange={(e) => setDrafts((d) => ({ ...d, [app.id]: { ...draft, notes: e.target.value } }))} rows={3} placeholder="Eligibility notes, documents needed, application answers, contact history…" className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground" />
              </label>
              <div className="flex justify-end">
                <Button size="sm" onClick={() => saveDetails(app)} disabled={savingId === app.id}>
                  {savingId === app.id ? <span className="mr-2 animate-spin">◌</span> : <Save className="h-3.5 w-3.5 mr-2" />}
                  Save details
                </Button>
              </div>
            </article>
          );
        })}
        {!isLoading && !error && applications.length > 0 && filtered.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">No applications match these filters.</p> : null}
      </div>

      <p className="text-xs text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5" /> Your notes and application stages are private to your signed-in account.</p>
    </div>
  );
}
