import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ShieldAlert, ShieldCheck, Plus, Trash2, Check, X, Pencil,
  BadgeCheck, BadgeX, Loader2, BarChart3, Users, DollarSign,
  Award, TrendingUp, RefreshCw,
} from 'lucide-react';
import { format } from 'date-fns';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';

// ── local types ───────────────────────────────────────────────

type Grant = {
  id: string; name: string; organization: string; type: string;
  amount_min: number | null; amount_max: number | null; currency: string;
  deadline: string | null; is_rolling: boolean; is_verified?: boolean;
  description: string; eligibility: string | null; countries: string[] | null;
  sectors: string[] | null; link: string | null; created_at: string;
};

type BuilderApp = {
  id: string; name: string; email: string; country: string;
  sector: string | null; score: number | null; status: string; created_at: string;
};

type FunderApp = {
  id: string; name: string; email: string;
  amount_interested: number; status: string; created_at: string;
};

type Stats = {
  builders: number; funders: number; grants: number;
  commitments: number; totalFunded: number;
  recentBuilders: { name: string; email: string; created_at: string }[];
  recentFunders: { name: string; email: string; created_at: string }[];
};

// ── small shared helpers ──────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  approved: 'bg-emerald-500/12 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-500/12 text-red-700 border-red-200',
  pending:  'bg-amber-500/12 text-amber-700 border-amber-200',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border', STATUS_COLORS[status] ?? 'bg-muted text-muted-foreground border-border')}>
      {status}
    </span>
  );
}

function SectionHeader({ title, count, action }: { title: string; count?: number; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {count !== undefined && (
          <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">{count}</span>
        )}
      </div>
      {action}
    </div>
  );
}

// ── add grant slide-over ──────────────────────────────────────

const BLANK_GRANT = {
  name: '', organization: '', type: 'grant', description: '',
  amount_min: '', amount_max: '', currency: 'USD', deadline: '',
  eligibility: '', countries: '', sectors: '', link: '',
  is_rolling: false, is_verified: false,
};

function AddGrantSheet({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState(BLANK_GRANT);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof BLANK_GRANT) => (v: string | boolean) =>
    setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.organization || !form.description) {
      toast({ title: 'Name, organization, and description are required', variant: 'destructive' });
      return;
    }
    setSaving(true);
    const { error } = await (supabase as any).from('grants').insert([{
      name: form.name,
      organization: form.organization,
      type: form.type,
      description: form.description,
      amount_min: form.amount_min ? parseInt(form.amount_min as string) : null,
      amount_max: form.amount_max ? parseInt(form.amount_max as string) : null,
      currency: form.currency || 'USD',
      deadline: form.deadline || null,
      eligibility: form.eligibility || null,
      countries: form.countries ? form.countries.split(',').map(s => s.trim()).filter(Boolean) : [],
      sectors:   form.sectors   ? form.sectors.split(',').map(s => s.trim()).filter(Boolean)   : [],
      link: form.link || null,
      is_rolling: form.is_rolling,
      is_verified: form.is_verified,
    }]);
    setSaving(false);
    if (error) { toast({ title: 'Failed to add grant', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Grant added' });
    setForm(BLANK_GRANT);
    onSaved();
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="right" className="sm:max-w-xl w-full overflow-y-auto flex flex-col gap-0 p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <SheetTitle>Add Grant</SheetTitle>
          <SheetDescription>Fill in the details for the new grant opportunity.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Grant Name *" value={form.name} onChange={v => set('name')(v)} placeholder="e.g. Google for Startups" />
            <FormField label="Organization *" value={form.organization} onChange={v => set('organization')(v)} placeholder="e.g. Google" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Type</Label>
              <select value={form.type} onChange={e => set('type')(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-border bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <option value="grant">Grant</option>
                <option value="accelerator">Accelerator</option>
                <option value="competition">Competition</option>
              </select>
            </div>
            <FormField label="Currency" value={form.currency} onChange={v => set('currency')(v)} placeholder="USD" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">Description *</Label>
            <Textarea value={form.description} onChange={e => set('description')(e.target.value)}
              rows={3} placeholder="What does this grant fund?" className="resize-none bg-card border-border/60" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Amount Min" value={form.amount_min as string} onChange={v => set('amount_min')(v)} placeholder="5000" type="number" />
            <FormField label="Amount Max" value={form.amount_max as string} onChange={v => set('amount_max')(v)} placeholder="50000" type="number" />
          </div>

          <FormField label="Deadline" value={form.deadline} onChange={v => set('deadline')(v)} type="date" />

          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">Eligibility</Label>
            <Textarea value={form.eligibility} onChange={e => set('eligibility')(e.target.value)}
              rows={2} placeholder="Who can apply?" className="resize-none bg-card border-border/60" />
          </div>

          <FormField label="Countries (comma-separated)" value={form.countries} onChange={v => set('countries')(v)} placeholder="Nigeria, Ghana, Kenya" />
          <FormField label="Sectors (comma-separated)" value={form.sectors} onChange={v => set('sectors')(v)} placeholder="Fintech, Healthtech" />
          <FormField label="Apply Link" value={form.link} onChange={v => set('link')(v)} placeholder="https://..." />

          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={form.is_rolling} onCheckedChange={c => set('is_rolling')(!!c)} />
              <span className="text-sm font-medium">Rolling deadline</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={form.is_verified} onCheckedChange={c => set('is_verified')(!!c)} />
              <span className="text-sm font-medium">Mark as verified</span>
            </label>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving} className="gradient-primary min-w-[120px]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Grant'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FormField({ label, value, onChange, type = 'text', placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">{label}</Label>
      <Input type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} className="h-10 bg-card border-border/60" />
    </div>
  );
}

// ── tab 1: grants ─────────────────────────────────────────────

function GrantsTab() {
  const { toast } = useToast();
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await (supabase as any).from('grants').select('*').order('created_at', { ascending: false });
    setGrants((data as Grant[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleVerified = async (grant: Grant) => {
    setTogglingId(grant.id);
    // optimistic
    setGrants(prev => prev.map(g => g.id === grant.id ? { ...g, is_verified: !g.is_verified } : g));
    const { error } = await (supabase as any).from('grants').update({ is_verified: !grant.is_verified }).eq('id', grant.id);
    if (error) {
      setGrants(prev => prev.map(g => g.id === grant.id ? { ...g, is_verified: grant.is_verified } : g));
      toast({ title: 'Update failed', variant: 'destructive' });
    }
    setTogglingId(null);
  };

  const deleteGrant = async (id: string) => {
    const { error } = await supabase.from('grants').delete().eq('id', id);
    if (error) { toast({ title: 'Delete failed', variant: 'destructive' }); return; }
    setGrants(prev => prev.filter(g => g.id !== id));
    setDeletingId(null);
    toast({ title: 'Grant deleted' });
  };

  const formatAmount = (g: Grant) => {
    if (!g.amount_min && !g.amount_max) return '—';
    if (g.amount_min === g.amount_max) return `${g.currency} ${(g.amount_min ?? 0).toLocaleString()}`;
    if (!g.amount_min) return `≤ ${g.currency} ${(g.amount_max ?? 0).toLocaleString()}`;
    return `${g.currency} ${g.amount_min.toLocaleString()}–${(g.amount_max ?? 0).toLocaleString()}`;
  };

  return (
    <>
      <SectionHeader
        title="Grants" count={grants.length}
        action={
          <Button size="sm" className="gap-2 gradient-primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Add Grant
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton cols={6} rows={5} />
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Name</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grants.map(grant => (
                <TableRow key={grant.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">{grant.name}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{grant.organization}</TableCell>
                  <TableCell>
                    <span className={cn('text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border', {
                      'bg-emerald-500/12 text-emerald-700 border-emerald-200': grant.type === 'grant',
                      'bg-blue-500/12 text-blue-700 border-blue-200': grant.type === 'accelerator',
                      'bg-amber-500/12 text-amber-700 border-amber-200': grant.type === 'competition',
                    })}>
                      {grant.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm font-medium">{formatAmount(grant)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {grant.is_rolling ? 'Rolling' : grant.deadline ? format(new Date(grant.deadline), 'MMM d, yyyy') : '—'}
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => toggleVerified(grant)}
                      disabled={togglingId === grant.id}
                      className="flex items-center gap-1.5 text-xs font-medium transition-colors"
                    >
                      {togglingId === grant.id
                        ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        : grant.is_verified
                        ? <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        : <BadgeX className="h-4 w-4 text-muted-foreground" />}
                      <span className={grant.is_verified ? 'text-emerald-700' : 'text-muted-foreground'}>
                        {grant.is_verified ? 'Verified' : 'Unverified'}
                      </span>
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    {deletingId === grant.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-muted-foreground">Delete?</span>
                        <button onClick={() => deleteGrant(grant.id)} className="text-xs font-semibold text-red-600 hover:underline">Yes</button>
                        <button onClick={() => setDeletingId(null)} className="text-xs text-muted-foreground hover:underline">No</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeletingId(grant.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/8 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AddGrantSheet open={addOpen} onClose={() => setAddOpen(false)} onSaved={load} />
    </>
  );
}

// ── tab 2: builders ───────────────────────────────────────────

function BuildersTab() {
  const { toast } = useToast();
  const [builders, setBuilders] = useState<BuilderApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState('');

  useEffect(() => {
    supabase.from('builder_applications')
      .select('id, name, email, country, sector, score, status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setBuilders((data as BuilderApp[]) || []); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    const { error } = await supabase.from('builder_applications').update({ status } as any).eq('id', id);
    if (error) { toast({ title: 'Update failed', variant: 'destructive' }); }
    else { setBuilders(prev => prev.map(b => b.id === id ? { ...b, status } : b)); }
    setUpdatingId(null);
  };

  const saveScore = async (id: string) => {
    const val = parseInt(scoreInput, 10);
    if (isNaN(val) || val < 0 || val > 100) { toast({ title: 'Score must be 0–100', variant: 'destructive' }); return; }
    const { error } = await supabase.from('builder_applications').update({ score: val } as any).eq('id', id);
    if (error) { toast({ title: 'Score update failed', variant: 'destructive' }); }
    else { setBuilders(prev => prev.map(b => b.id === id ? { ...b, score: val } : b)); }
    setEditingScoreId(null);
  };

  return (
    <>
      <SectionHeader title="Builder Applications" count={builders.length} />
      {loading ? <TableSkeleton cols={7} rows={5} /> : (
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Sector</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {builders.map(b => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{b.email}</TableCell>
                  <TableCell className="text-sm">{b.country}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{b.sector ?? '—'}</TableCell>
                  <TableCell>
                    {editingScoreId === b.id ? (
                      <div className="flex items-center gap-1">
                        <Input
                          autoFocus type="number" min={0} max={100}
                          value={scoreInput} onChange={e => setScoreInput(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') saveScore(b.id); if (e.key === 'Escape') setEditingScoreId(null); }}
                          className="h-7 w-16 text-xs px-2"
                        />
                        <button onClick={() => saveScore(b.id)} className="p-1 text-emerald-600 hover:bg-emerald-500/10 rounded">
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setEditingScoreId(null)} className="p-1 text-muted-foreground hover:bg-muted rounded">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingScoreId(b.id); setScoreInput(String(b.score ?? 0)); }}
                        className="flex items-center gap-1.5 text-sm font-semibold hover:text-primary transition-colors group"
                      >
                        {b.score ?? 0}
                        <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-50" />
                      </button>
                    )}
                  </TableCell>
                  <TableCell><StatusBadge status={b.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(b.created_at), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    {updatingId === b.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-auto" />
                    ) : (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => updateStatus(b.id, 'approved')}
                          disabled={b.status === 'approved'}
                          className="flex items-center gap-1 text-xs font-semibold text-emerald-700 px-2 py-1 rounded-lg hover:bg-emerald-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => updateStatus(b.id, 'rejected')}
                          disabled={b.status === 'rejected'}
                          className="flex items-center gap-1 text-xs font-semibold text-red-700 px-2 py-1 rounded-lg hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

// ── tab 3: funders ────────────────────────────────────────────

function FundersTab() {
  const { toast } = useToast();
  const [funders, setFunders] = useState<FunderApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('funder_applications')
      .select('id, name, email, amount_interested, status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setFunders((data as FunderApp[]) || []); setLoading(false); });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    const { error } = await supabase.from('funder_applications').update({ status } as any).eq('id', id);
    if (error) { toast({ title: 'Update failed', variant: 'destructive' }); }
    else { setFunders(prev => prev.map(f => f.id === id ? { ...f, status } : f)); }
    setUpdatingId(null);
  };

  return (
    <>
      <SectionHeader title="Funder Applications" count={funders.length} />
      {loading ? <TableSkeleton cols={5} rows={4} /> : (
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Amount Interested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {funders.map(f => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{f.email}</TableCell>
                  <TableCell className="text-sm font-semibold">${f.amount_interested.toLocaleString()}</TableCell>
                  <TableCell><StatusBadge status={f.status} /></TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(f.created_at), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    {updatingId === f.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-auto" />
                    ) : (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => updateStatus(f.id, 'approved')}
                          disabled={f.status === 'approved'}
                          className="flex items-center gap-1 text-xs font-semibold text-emerald-700 px-2 py-1 rounded-lg hover:bg-emerald-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => updateStatus(f.id, 'rejected')}
                          disabled={f.status === 'rejected'}
                          className="flex items-center gap-1 text-xs font-semibold text-red-700 px-2 py-1 rounded-lg hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

// ── tab 4: stats ──────────────────────────────────────────────

function StatsTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [builders, funders, grants, commitments, recentB, recentF] = await Promise.all([
      supabase.from('builder_applications').select('id', { count: 'exact' }).eq('status', 'approved'),
      supabase.from('funder_applications').select('id', { count: 'exact' }),
      supabase.from('grants').select('id', { count: 'exact' }),
      supabase.from('funding_commitments').select('amount'),
      supabase.from('builder_applications').select('name, email, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('funder_applications').select('name, email, created_at').order('created_at', { ascending: false }).limit(5),
    ]);
    const totalFunded = (commitments.data ?? []).reduce((sum, c) => sum + (c.amount ?? 0), 0);
    setStats({
      builders: builders.count ?? 0,
      funders: funders.count ?? 0,
      grants: grants.count ?? 0,
      commitments: (commitments.data ?? []).length,
      totalFunded,
      recentBuilders: (recentB.data ?? []) as any,
      recentFunders: (recentF.data ?? []) as any,
    });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {[1,2,3,4].map(i => <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />)}
    </div>
  );
  if (!stats) return null;

  const statCards = [
    { icon: Users,     label: 'Approved Builders',     value: stats.builders,                    color: 'text-blue-600 bg-blue-500/10' },
    { icon: DollarSign,label: 'Funder Applications',   value: stats.funders,                     color: 'text-emerald-600 bg-emerald-500/10' },
    { icon: Award,     label: 'Total Grants',           value: stats.grants,                      color: 'text-amber-600 bg-amber-500/10' },
    { icon: TrendingUp,label: 'Total Funded',           value: `$${stats.totalFunded.toLocaleString()}`, color: 'text-primary bg-primary/10' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Platform Overview</h2>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent signups */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RecentList title="Recent Builder Signups" items={stats.recentBuilders} />
        <RecentList title="Recent Funder Signups"  items={stats.recentFunders} />
      </div>
    </div>
  );
}

function RecentList({ title, items }: { title: string; items: { name: string; email: string; created_at: string }[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-3.5 border-b border-border bg-muted/30">
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">None yet</p>
      ) : (
        <div className="divide-y divide-border">
          {items.map((item, i) => (
            <div key={i} className="px-5 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.email}</p>
              </div>
              <time className="text-xs text-muted-foreground flex-shrink-0 ml-4">
                {format(new Date(item.created_at), 'MMM d')}
              </time>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── skeleton loader ───────────────────────────────────────────

function TableSkeleton({ cols, rows }: { cols: number; rows: number }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="bg-muted/40 px-4 py-3 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 rounded bg-muted animate-pulse" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-t border-border px-4 py-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="h-4 rounded bg-muted animate-pulse" style={{ opacity: 1 - j * 0.1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ── admin panel shell ─────────────────────────────────────────

function AdminPanel() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="px-8 py-6 space-y-6 max-w-7xl">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-display text-foreground">Admin Panel</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Manage grants, applications, and platform data</p>
          </div>
        </div>

        <Tabs defaultValue="grants" className="space-y-6">
          <TabsList className="h-11 p-1 bg-muted rounded-xl gap-1">
            <TabsTrigger value="grants"  className="rounded-lg px-5 data-[state=active]:shadow-sm">Grants</TabsTrigger>
            <TabsTrigger value="builders" className="rounded-lg px-5 data-[state=active]:shadow-sm">Builders</TabsTrigger>
            <TabsTrigger value="funders"  className="rounded-lg px-5 data-[state=active]:shadow-sm">Funders</TabsTrigger>
            <TabsTrigger value="stats"   className="rounded-lg px-5 data-[state=active]:shadow-sm">Stats</TabsTrigger>
          </TabsList>

          <TabsContent value="grants">  <GrantsTab />   </TabsContent>
          <TabsContent value="builders"><BuildersTab /> </TabsContent>
          <TabsContent value="funders"> <FundersTab />  </TabsContent>
          <TabsContent value="stats">   <StatsTab />    </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ── entry point with auth gate ────────────────────────────────

export default function DesktopAdmin() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }).then(({ data }) => setIsAdmin(!!data));
  }, [user, authLoading]);

  if (authLoading || isAdmin === null) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <div className="h-16 w-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
          <ShieldAlert className="h-8 w-8 text-red-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Access Denied</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs">
            {!user
              ? 'You must be signed in to access this page.'
              : 'Your account does not have admin privileges.'}
          </p>
        </div>
      </div>
    );
  }

  return <AdminPanel />;
}
