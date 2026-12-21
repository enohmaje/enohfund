import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Archive, ArchiveRestore, ExternalLink, Calendar, CheckCircle2 } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type View = 'active' | 'archived';
type GrantRecord = {
  id: string;
  status: string;
  notes: string | null;
  applied_at: string | null;
  archived_at: string | null;
  grant: {
    id: string; name: string; organization: string; deadline: string | null;
    link: string | null; description: string; amount_min: number | null;
    amount_max: number | null; currency: string; is_rolling: boolean;
  } | null;
};

export default function GrantTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>('active');
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: records = [], isLoading, error } = useQuery({
    queryKey: ['grant-tracker', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('grant_applications')
        .select('id,status,notes,applied_at,archived_at,grant:grants(id,name,organization,deadline,link,description,amount_min,amount_max,currency,is_rolling)')
        .eq('user_id', user!.id)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as GrantRecord[];
    },
  });

  const updateArchive = async (record: GrantRecord, archive: boolean) => {
    setBusyId(record.id);
    const { error } = await (supabase as any)
      .from('grant_applications')
      .update({ archived_at: archive ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
      .eq('id', record.id)
      .eq('user_id', user!.id);
    setBusyId(null);
    if (error) {
      toast({ title: 'Could not update tracker', description: error.message, variant: 'destructive' });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ['grant-tracker', user?.id] });
    toast({ title: archive ? 'Moved to archive' : 'Restored to active tracker' });
  };

  const visible = records.filter((record) => view === 'archived' ? !!record.archived_at : !record.archived_at);
  const activeCount = records.filter((record) => !record.archived_at).length;
  const archivedCount = records.length - activeCount;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-widest font-semibold text-primary">Your workspace</p>
        <h1 className="text-2xl font-display text-foreground">My Grant Tracker</h1>
        <p className="text-sm text-muted-foreground">Keep saved and submitted opportunities together. Archive completed applications or opportunities that have closed without losing their history.</p>
      </header>

      <div className="flex flex-wrap items-center gap-2 border-b border-border">
        <button onClick={() => setView('active')} className={`px-4 py-3 text-sm font-semibold border-b-2 ${view === 'active' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>
          Active <span className="ml-1 text-xs">{activeCount}</span>
        </button>
        <button onClick={() => setView('archived')} className={`px-4 py-3 text-sm font-semibold border-b-2 ${view === 'archived' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>
          Archived <span className="ml-1 text-xs">{archivedCount}</span>
        </button>
      </div>

      {!user ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="font-semibold text-foreground">Sign in to view your tracker</p>
          <p className="text-sm text-muted-foreground mt-1">Your saved and applied opportunities are private to your account.</p>
        </div>
      ) : isLoading ? (
        <p className="text-sm text-muted-foreground">Loading your opportunities…</p>
      ) : error ? (
        <p className="text-sm text-destructive">We couldn't load your tracker. Please try again.</p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Archive className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
          <p className="font-semibold text-foreground">{view === 'archived' ? 'Nothing archived yet' : 'Your tracker is empty'}</p>
          <p className="text-sm text-muted-foreground mt-1">{view === 'archived' ? 'Archive an applied or closed opportunity to keep your active list focused.' : 'Save an opportunity from Grants & Funding and it will appear here automatically.'}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {visible.map((record) => {
            const grant = record.grant;
            if (!grant) return null;
            const closed = !!grant.deadline && isPast(new Date(grant.deadline));
            return (
              <article key={record.id} className="rounded-2xl border border-border bg-card p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-foreground">{grant.name}</h2>
                    <Badge variant="outline">{record.status.replace('_', ' ')}</Badge>
                    {closed && <Badge variant="secondary">Deadline passed</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{grant.organization}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {grant.deadline && <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />Deadline {format(new Date(grant.deadline), 'MMM d, yyyy')}</span>}
                    {record.applied_at && <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Applied {format(new Date(record.applied_at), 'MMM d, yyyy')}</span>}
                  </div>
                  {record.notes && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{record.notes}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {grant.link && <a href={grant.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">Official link <ExternalLink className="h-3 w-3" /></a>}
                  <Button size="sm" variant="outline" disabled={busyId === record.id} onClick={() => updateArchive(record, !record.archived_at)}>
                    {record.archived_at ? <><ArchiveRestore className="h-3.5 w-3.5 mr-1.5" />Restore</> : <><Archive className="h-3.5 w-3.5 mr-1.5" />Archive</>}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
