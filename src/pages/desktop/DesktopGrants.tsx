import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Search, Calendar, MapPin, Tag, Clock, ArrowUpRight,
  Bookmark, BookmarkCheck, BadgeCheck, SlidersHorizontal,
  ChevronDown, ChevronUp, X,
} from 'lucide-react';
import { format, isPast, isFuture, formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

// is_verified exists in the live DB but hasn't been added to the generated types yet
type Grant = {
  id: string;
  name: string;
  type: string;
  organization: string;
  description: string;
  amount_min: number | null;
  amount_max: number | null;
  currency: string;
  deadline: string | null;
  eligibility: string | null;
  countries: string[] | null;
  sectors: string[] | null;
  link: string | null;
  is_rolling: boolean;
  is_verified?: boolean;
};

type DeadlineFilter = 'all' | 'upcoming' | 'rolling';

// ── helpers ──────────────────────────────────────────────────

function formatAmount(g: Grant) {
  if (!g.amount_min && !g.amount_max) return 'Equity-free';
  if (g.amount_min === g.amount_max)
    return `${g.currency} ${(g.amount_min ?? 0).toLocaleString()}`;
  if (!g.amount_min)
    return `Up to ${g.currency} ${(g.amount_max ?? 0).toLocaleString()}`;
  return `${g.currency} ${g.amount_min.toLocaleString()} – ${(g.amount_max ?? 0).toLocaleString()}`;
}

const TYPE_COLORS: Record<string, string> = {
  grant: 'bg-emerald-500/12 text-emerald-700 border-emerald-200',
  accelerator: 'bg-blue-500/12 text-blue-700 border-blue-200',
  competition: 'bg-amber-500/12 text-amber-700 border-amber-200',
};

function typeColor(type: string) {
  return TYPE_COLORS[type.toLowerCase()] ?? 'bg-muted text-muted-foreground border-border';
}

// ── filter sidebar section ────────────────────────────────────

function FilterSection({
  label,
  children,
  defaultOpen = true,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
      >
        {label}
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>
      {open && <div className="pb-3 space-y-1.5">{children}</div>}
    </div>
  );
}

function CheckItem({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <div
        className={cn(
          'h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors',
          checked
            ? 'bg-primary border-primary'
            : 'border-border group-hover:border-primary/50',
        )}
        onClick={onChange}
      >
        {checked && (
          <svg className="h-2.5 w-2.5 text-primary-foreground" viewBox="0 0 10 10" fill="none">
            <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span className="text-sm text-foreground/80 group-hover:text-foreground truncate">{label}</span>
    </label>
  );
}

// ── main component ────────────────────────────────────────────

export default function DesktopGrants() {
  const { user } = useAuth();
  const { toast } = useToast();

  // filter state
  const [search, setSearch] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [deadlineFilter, setDeadlineFilter] = useState<DeadlineFilter>('all');
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);

  // save state
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);

  // ── data ──────────────────────────────────────────────────

  const { data: grants = [], isLoading } = useQuery({
    queryKey: ['grants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('grants')
        .select('*')
        .order('deadline', { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data as Grant[];
    },
  });

  // Load saved and applied records without allowing a save action to overwrite an application.
  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      setAppliedIds(new Set());
      return;
    }
    (supabase as any)
      .from('grant_applications')
      .select('grant_id,status')
      .eq('user_id', user.id)
      .then(({ data, error }: { data: { grant_id: string; status: string }[] | null; error: unknown }) => {
        if (error || !data) return;
        setSavedIds(new Set(data.filter((r) => r.status === 'saved').map((r) => r.grant_id)));
        setAppliedIds(new Set(data.filter((r) => r.status !== 'saved').map((r) => r.grant_id)));
      });
  }, [user]);

  // ── derived filter options ────────────────────────────────

  const allCountries = useMemo(() => {
    const set = new Set<string>();
    grants.forEach((g) => (g.countries ?? []).forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [grants]);

  const allSectors = useMemo(() => {
    const set = new Set<string>();
    grants.forEach((g) => (g.sectors ?? []).forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [grants]);

  const allCurrencies = useMemo(() => {
    return Array.from(new Set(grants.map((g) => g.currency))).sort();
  }, [grants]);

  // ── filtering ────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const minAmt = amountMin ? parseInt(amountMin, 10) : null;
    const maxAmt = amountMax ? parseInt(amountMax, 10) : null;

    return grants.filter((g) => {
      if (selectedTypes.length && !selectedTypes.includes(g.type.toLowerCase())) return false;

      if (q) {
        const hit =
          g.name.toLowerCase().includes(q) ||
          g.organization.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          (g.sectors ?? []).some((s) => s.toLowerCase().includes(q)) ||
          (g.countries ?? []).some((c) => c.toLowerCase().includes(q));
        if (!hit) return false;
      }

      if (selectedCountries.length) {
        const gCountries = g.countries ?? [];
        if (!selectedCountries.some((c) => gCountries.includes(c))) return false;
      }

      if (selectedSectors.length) {
        const gSectors = g.sectors ?? [];
        if (!selectedSectors.some((s) => gSectors.includes(s))) return false;
      }

      if (selectedCurrencies.length && !selectedCurrencies.includes(g.currency)) return false;

      if (minAmt !== null && g.amount_max !== null && g.amount_max < minAmt) return false;
      if (maxAmt !== null && g.amount_min !== null && g.amount_min > maxAmt) return false;

      if (deadlineFilter === 'rolling') return g.is_rolling;
      if (deadlineFilter === 'upcoming') {
        return !g.is_rolling && g.deadline != null && isFuture(new Date(g.deadline));
      }

      return true;
    });
  }, [grants, search, selectedTypes, selectedCountries, selectedSectors, selectedCurrencies, amountMin, amountMax, deadlineFilter]);

  // ── save / unsave ─────────────────────────────────────────

  async function toggleSave(grant: Grant) {
    if (!user) {
      toast({ title: 'Sign in to save grants', variant: 'destructive' });
      return;
    }
    setSavingId(grant.id);
    try {
      if (appliedIds.has(grant.id)) {
        toast({ title: 'Already in your application tracker', description: 'Your existing application record has been kept.' });
      } else if (savedIds.has(grant.id)) {
        await (supabase as any)
          .from('grant_applications')
          .delete()
          .eq('grant_id', grant.id)
          .eq('user_id', user.id);
        setSavedIds((prev) => { const n = new Set(prev); n.delete(grant.id); return n; });
        toast({ title: 'Removed from saved grants' });
      } else {
        const { error } = await (supabase as any)
          .from('grant_applications')
          .upsert({ grant_id: grant.id, user_id: user.id, status: 'saved' }, { onConflict: 'user_id,grant_id', ignoreDuplicates: true });
        if (error) throw error;
        setSavedIds((prev) => new Set(prev).add(grant.id));
        toast({ title: 'Grant saved!', description: grant.name });
      }
    } catch {
      toast({ title: 'Could not save grant', variant: 'destructive' });
    } finally {
      setSavingId(null);
    }
  }

  // ── reset ─────────────────────────────────────────────────

  const hasFilters =
    selectedTypes.length ||
    selectedCountries.length ||
    selectedSectors.length ||
    selectedCurrencies.length ||
    amountMin ||
    amountMax ||
    deadlineFilter !== 'all';

  function resetFilters() {
    setSelectedTypes([]);
    setSelectedCountries([]);
    setSelectedSectors([]);
    setSelectedCurrencies([]);
    setAmountMin('');
    setAmountMax('');
    setDeadlineFilter('all');
  }

  function toggle<T>(arr: T[], val: T): T[] {
    return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
  }

  // ── render ────────────────────────────────────────────────

  return (
    <div className="flex h-full">
      {/* Filter sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border bg-card flex flex-col overflow-y-auto">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">Filters</span>
          </div>
          {hasFilters && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>

        <div className="flex-1 p-4 space-y-1 overflow-y-auto">
          {/* Type */}
          <FilterSection label="Type">
            {['grant', 'accelerator', 'competition'].map((t) => (
              <CheckItem
                key={t}
                label={t.charAt(0).toUpperCase() + t.slice(1)}
                checked={selectedTypes.includes(t)}
                onChange={() => setSelectedTypes((prev) => toggle(prev, t))}
              />
            ))}
          </FilterSection>

          <Separator />

          {/* Deadline */}
          <FilterSection label="Deadline">
            {(['all', 'upcoming', 'rolling'] as DeadlineFilter[]).map((d) => (
              <label key={d} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={cn(
                    'h-4 w-4 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors',
                    deadlineFilter === d ? 'border-primary' : 'border-border group-hover:border-primary/50',
                  )}
                  onClick={() => setDeadlineFilter(d)}
                >
                  {deadlineFilter === d && <div className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <span className="text-sm text-foreground/80 group-hover:text-foreground capitalize">{d}</span>
              </label>
            ))}
          </FilterSection>

          <Separator />

          {/* Amount range */}
          <FilterSection label="Amount (USD)">
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={amountMin}
                onChange={(e) => setAmountMin(e.target.value)}
                className="h-8 text-xs"
              />
              <span className="text-muted-foreground text-xs">–</span>
              <Input
                type="number"
                placeholder="Max"
                value={amountMax}
                onChange={(e) => setAmountMax(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </FilterSection>

          <Separator />

          {/* Currency */}
          {allCurrencies.length > 1 && (
            <>
              <FilterSection label="Currency" defaultOpen={false}>
                {allCurrencies.map((c) => (
                  <CheckItem
                    key={c}
                    label={c}
                    checked={selectedCurrencies.includes(c)}
                    onChange={() => setSelectedCurrencies((prev) => toggle(prev, c))}
                  />
                ))}
              </FilterSection>
              <Separator />
            </>
          )}

          {/* Countries */}
          <FilterSection label="Country" defaultOpen={false}>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {allCountries.map((c) => (
                <CheckItem
                  key={c}
                  label={c}
                  checked={selectedCountries.includes(c)}
                  onChange={() => setSelectedCountries((prev) => toggle(prev, c))}
                />
              ))}
            </div>
          </FilterSection>

          <Separator />

          {/* Sectors */}
          <FilterSection label="Sector" defaultOpen={false}>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {allSectors.map((s) => (
                <CheckItem
                  key={s}
                  label={s}
                  checked={selectedSectors.includes(s)}
                  onChange={() => setSelectedSectors((prev) => toggle(prev, s))}
                />
              ))}
            </div>
          </FilterSection>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-border bg-background space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-display text-foreground">Grants & Funding</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Discover opportunities for African founders</p>
            </div>
            <span className="text-sm text-muted-foreground pb-0.5">
              {isLoading ? '…' : `${filtered.length} of ${grants.length}`} opportunities
            </span>
          </div>

          {/* Search */}
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search grants, organizations, sectors, countries…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10 bg-card"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Active filter chips */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2">
              {selectedTypes.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
                  {t}
                  <button onClick={() => setSelectedTypes((p) => p.filter((x) => x !== t))}><X className="h-3 w-3" /></button>
                </span>
              ))}
              {deadlineFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
                  {deadlineFilter}
                  <button onClick={() => setDeadlineFilter('all')}><X className="h-3 w-3" /></button>
                </span>
              )}
              {selectedCountries.map((c) => (
                <span key={c} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
                  {c}
                  <button onClick={() => setSelectedCountries((p) => p.filter((x) => x !== c))}><X className="h-3 w-3" /></button>
                </span>
              ))}
              {selectedSectors.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
                  {s}
                  <button onClick={() => setSelectedSectors((p) => p.filter((x) => x !== s))}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Grant grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-card h-52 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Search className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="font-semibold text-foreground">No grants match your filters</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting or clearing your filters</p>
              {hasFilters && (
                <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((grant) => (
                <GrantCard
                  key={grant.id}
                  grant={grant}
                  saved={savedIds.has(grant.id) || appliedIds.has(grant.id)}
                  saving={savingId === grant.id}
                  onSave={() => toggleSave(grant)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Grant card ────────────────────────────────────────────────

function GrantCard({
  grant,
  saved,
  saving,
  onSave,
}: {
  grant: Grant;
  saved: boolean;
  saving: boolean;
  onSave: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const deadlinePassed = grant.deadline ? isPast(new Date(grant.deadline)) : false;
  const deadlineSoon =
    !deadlinePassed &&
    grant.deadline
      ? new Date(grant.deadline).getTime() - Date.now() < 14 * 24 * 60 * 60 * 1000
      : false;
  const countries = grant.countries ?? [];
  const sectors = grant.sectors ?? [];

  return (
    <div className="group flex flex-col rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden">
      <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}
        className="w-full text-left p-4 flex-1 space-y-3 hover:bg-accent/20 transition-colors">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border', typeColor(grant.type))}>{grant.type}</span>
          <div className="flex items-center gap-2">
            {grant.is_verified && <span className="flex items-center gap-1 text-[10px] font-semibold text-primary"><BadgeCheck className="h-3.5 w-3.5" />Verified</span>}
            <span className="text-xs text-primary font-semibold">{expanded ? 'Close details' : 'View details'} {expanded ? '−' : '+'}</span>
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">{grant.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{grant.organization}</p>
        </div>
        <p className="text-base font-bold text-foreground">{formatAmount(grant)}</p>
        <div className="flex items-center gap-1.5 text-xs">
          {grant.is_rolling ? <span className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3 w-3" />Rolling deadline</span> :
            grant.deadline ? <span className={cn('flex items-center gap-1', deadlinePassed ? 'text-muted-foreground line-through' : deadlineSoon ? 'text-amber-600 font-medium' : 'text-muted-foreground')}>
              <Calendar className="h-3 w-3 flex-shrink-0" />{deadlinePassed ? 'Closed' : `${format(new Date(grant.deadline), 'MMM d, yyyy')} · ${formatDistanceToNow(new Date(grant.deadline), { addSuffix: true })}`}
            </span> : <span className="text-muted-foreground">No deadline listed</span>}
        </div>
        {countries.length > 0 && <div className="flex items-start gap-1.5"><MapPin className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" /><p className="text-xs text-muted-foreground leading-relaxed">{countries.slice(0, 3).join(', ')}{countries.length > 3 && ` +${countries.length - 3} more`}</p></div>}
        {sectors.length > 0 && <div className="flex items-start gap-1.5 flex-wrap"><Tag className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" /><div className="flex flex-wrap gap-1">{sectors.slice(0, 3).map((s) => <span key={s} className="text-[10px] font-medium bg-accent text-accent-foreground px-1.5 py-0.5 rounded-md">{s}</span>)}{sectors.length > 3 && <span className="text-[10px] text-muted-foreground">+{sectors.length - 3}</span>}</div></div>}
      </button>
      {expanded && <div className="px-4 py-3 border-t border-border/60 bg-muted/20 space-y-3">
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">About this opportunity</p><p className="text-sm leading-relaxed text-foreground/90">{grant.description || 'No description added yet.'}</p></div>
        {grant.eligibility && <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Eligibility</p><p className="text-sm leading-relaxed text-foreground/90">{grant.eligibility}</p></div>}
        {grant.deadline && <p className="text-sm"><strong>Deadline:</strong> {format(new Date(grant.deadline), 'MMMM d, yyyy')}{deadlinePassed ? ' (closed)' : ''}</p>}
        <p className="text-xs text-muted-foreground">Check the official source for the latest requirements and dates before applying.</p>
      </div>}
      <div className="px-4 py-3 border-t border-border/60 flex items-center justify-between gap-2 bg-card">
        {grant.link ? <a href={grant.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">Official details / Apply <ArrowUpRight className="h-3.5 w-3.5" /></a> : <span className="text-xs text-muted-foreground">No link available</span>}
        <button onClick={onSave} disabled={saving} title={saved ? 'Remove from saved' : 'Save grant'} className={cn('flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-all', saved ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground', saving && 'opacity-50 cursor-wait')}>
          {saved ? <><BookmarkCheck className="h-3.5 w-3.5" />Saved</> : <><Bookmark className="h-3.5 w-3.5" />Save to tracker</>}
        </button>
      </div>
    </div>
  );
}
