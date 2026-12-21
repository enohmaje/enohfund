import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import {
  Search, Calendar, MapPin, Tag, Clock, ArrowUpRight,
  Bookmark, BookmarkCheck, BadgeCheck, SlidersHorizontal, X,
} from 'lucide-react';
import { format, isPast, formatDistanceToNow, differenceInDays } from 'date-fns';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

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
  countries: string[];
  sectors: string[];
  link: string | null;
  is_rolling: boolean;
  is_verified?: boolean;
};

const TYPE_FILTERS = ['All', 'Grant', 'Accelerator', 'Competition'] as const;

const DEADLINE_OPTIONS = [
  { value: 'all', label: 'Any deadline' },
  { value: 'rolling', label: 'Rolling' },
  { value: '14', label: 'Closing in 14 days' },
  { value: '30', label: 'Closing in 30 days' },
] as const;

export default function MobileGrants() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  // filter state
  const [selectedDeadline, setSelectedDeadline] = useState<string>('all');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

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

  const toggleSave = async (e: React.MouseEvent, grantId: string, grantName: string) => {
    e.stopPropagation();
    if (!user) {
      toast({ title: 'Sign in to save grants', variant: 'destructive' });
      return;
    }
    setSavingId(grantId);
    try {
      if (appliedIds.has(grantId)) {
        toast({ title: 'Already in your application tracker', description: 'Your existing application record has been kept.' });
      } else if (savedIds.has(grantId)) {
        await (supabase as any)
          .from('grant_applications')
          .delete()
          .eq('user_id', user.id)
          .eq('grant_id', grantId);
        setSavedIds((prev) => { const s = new Set(prev); s.delete(grantId); return s; });
      } else {
        const { error } = await (supabase as any)
          .from('grant_applications')
          .upsert({ user_id: user.id, grant_id: grantId, status: 'saved' }, { onConflict: 'user_id,grant_id', ignoreDuplicates: true });
        if (error) throw error;
        setSavedIds((prev) => new Set(prev).add(grantId));
        toast({ title: 'Grant saved!', description: grantName });
      }
    } catch {
      toast({ title: 'Could not save grant', variant: 'destructive' });
    } finally {
      setSavingId(null);
    }
  };

  const allCountries = useMemo(() => {
    const set = new Set<string>();
    grants.forEach((g) => g.countries.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [grants]);

  const allSectors = useMemo(() => {
    const set = new Set<string>();
    grants.forEach((g) => g.sectors.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [grants]);

  const activeFilterCount =
    (selectedDeadline !== 'all' ? 1 : 0) + selectedCountries.length + selectedSectors.length;

  const filtered = useMemo(() => {
    return grants.filter((g) => {
      const matchesType = activeType === 'All' || g.type.toLowerCase() === activeType.toLowerCase();
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.organization.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.sectors.some((s) => s.toLowerCase().includes(q)) ||
        g.countries.some((c) => c.toLowerCase().includes(q));

      let matchesDeadline = true;
      if (selectedDeadline === 'rolling') {
        matchesDeadline = g.is_rolling;
      } else if (selectedDeadline === '14') {
        matchesDeadline =
          !!g.deadline && !isPast(new Date(g.deadline)) && differenceInDays(new Date(g.deadline), new Date()) <= 14;
      } else if (selectedDeadline === '30') {
        matchesDeadline =
          !!g.deadline && !isPast(new Date(g.deadline)) && differenceInDays(new Date(g.deadline), new Date()) <= 30;
      }

      const matchesCountries = selectedCountries.length === 0 || g.countries.some((c) => selectedCountries.includes(c));
      const matchesSectors = selectedSectors.length === 0 || g.sectors.some((s) => selectedSectors.includes(s));

      return matchesType && matchesSearch && matchesDeadline && matchesCountries && matchesSectors;
    });
  }, [grants, activeType, search, selectedDeadline, selectedCountries, selectedSectors]);

  const formatAmount = (g: Grant) => {
    if (!g.amount_min && !g.amount_max) return 'Equity-free';
    if (g.amount_min === g.amount_max) return `${g.currency} ${(g.amount_min ?? 0).toLocaleString()}`;
    if (!g.amount_min) return `Up to ${g.currency} ${(g.amount_max ?? 0).toLocaleString()}`;
    return `${g.currency} ${g.amount_min.toLocaleString()} – ${(g.amount_max ?? 0).toLocaleString()}`;
  };

  const typeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'grant': return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
      case 'accelerator': return 'bg-blue-500/15 text-blue-600 dark:text-blue-400';
      case 'competition': return 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const toggleCountry = (c: string) =>
    setSelectedCountries((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  const toggleSector = (s: string) =>
    setSelectedSectors((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const clearFilters = () => {
    setSelectedDeadline('all');
    setSelectedCountries([]);
    setSelectedSectors([]);
  };

  return (
    <div className="px-4 py-5 space-y-4">
      {/* Header */}
      <div className="space-y-1 animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Grants & Funding</h1>
        <p className="text-sm text-muted-foreground">Discover opportunities for African founders</p>
      </div>

      {/* Search + Filter button */}
      <div className="flex gap-2 animate-slide-up">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search grants, sectors, countries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <button
          onClick={() => setFilterOpen(true)}
          className={`relative h-11 w-11 rounded-xl border flex items-center justify-center press transition-colors shrink-0 ${
            activeFilterCount > 0
              ? 'bg-primary/10 border-primary/30 text-primary'
              : 'bg-card border-border text-muted-foreground'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full gradient-primary text-[9px] text-primary-foreground flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Type filters */}
      <div className="flex gap-2 overflow-x-auto pb-0.5 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {TYPE_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setActiveType(t)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all press shrink-0 ${
              activeType === t
                ? 'gradient-primary text-primary-foreground shadow-glow'
                : 'bg-card border border-border text-muted-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 animate-fade-in">
          {selectedDeadline !== 'all' && (
            <FilterChip
              label={DEADLINE_OPTIONS.find((d) => d.value === selectedDeadline)?.label ?? ''}
              onRemove={() => setSelectedDeadline('all')}
            />
          )}
          {selectedCountries.map((c) => (
            <FilterChip key={c} label={c} onRemove={() => toggleCountry(c)} />
          ))}
          {selectedSectors.map((s) => (
            <FilterChip key={s} label={s} onRemove={() => toggleSector(s)} />
          ))}
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-muted-foreground">{filtered.length} opportunities</p>

      {/* Grant cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-4 animate-pulse h-32" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          No opportunities match your search.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((grant, i) => {
            const isExpanded = expandedId === grant.id;
            const deadlinePassed = grant.deadline ? isPast(new Date(grant.deadline)) : false;
            const daysLeft = grant.deadline && !deadlinePassed
              ? differenceInDays(new Date(grant.deadline), new Date())
              : null;
            const isSoon = daysLeft !== null && daysLeft <= 14;
            const isSaved = savedIds.has(grant.id) || appliedIds.has(grant.id);
            const isSaving = savingId === grant.id;

            return (
              <div
                key={grant.id}
                className="rounded-2xl border border-border bg-card overflow-hidden animate-slide-up"
                style={{ animationDelay: `${0.05 * i}s` }}
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : grant.id)}
                  className="w-full text-left p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${typeColor(grant.type)}`}>
                          {grant.type}
                        </span>
                        {grant.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-blue-500 shrink-0" aria-label="Verified" />
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-foreground leading-tight line-clamp-2">{grant.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{grant.organization}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <p className="text-sm font-bold text-foreground">{formatAmount(grant)}</p>
                      <button
                        onClick={(e) => toggleSave(e, grant.id, grant.name)}
                        disabled={isSaving}
                        aria-label={isSaved ? 'Unsave grant' : 'Save grant'}
                        className="press transition-colors disabled:opacity-50"
                      >
                        {isSaved
                          ? <BookmarkCheck className="h-4 w-4 text-primary" />
                          : <Bookmark className="h-4 w-4 text-muted-foreground" />
                        }
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    {grant.is_rolling ? (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Rolling
                      </span>
                    ) : grant.deadline ? (
                      <span className={`flex items-center gap-1 ${
                        deadlinePassed ? 'text-destructive' : isSoon ? 'text-amber-500 font-medium' : ''
                      }`}>
                        <Calendar className="h-3 w-3" />
                        {deadlinePassed ? 'Closed' : formatDistanceToNow(new Date(grant.deadline), { addSuffix: true })}
                      </span>
                    ) : null}
                    {grant.sectors.length > 0 && (
                      <span className="flex items-center gap-1 truncate">
                        <Tag className="h-3 w-3" /> {grant.sectors.slice(0, 2).join(', ')}
                      </span>
                    )}
                  </div>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 border-t border-border/50 pt-3 animate-fade-in">
                    <p className="text-xs text-muted-foreground leading-relaxed">{grant.description}</p>

                    {grant.eligibility && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Eligibility</p>
                        <p className="text-xs text-foreground leading-relaxed">{grant.eligibility}</p>
                      </div>
                    )}

                    {grant.countries.length > 0 && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground">{grant.countries.join(', ')}</p>
                      </div>
                    )}

                    {grant.deadline && !deadlinePassed && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">Deadline:</span>{' '}
                        {format(new Date(grant.deadline), 'MMM d, yyyy')}
                      </p>
                    )}

                    {grant.link && (
                      <a
                        href={grant.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary press"
                      >
                        Apply <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Bottom Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh] overflow-y-auto">
          <SheetHeader className="pb-2">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-base">Filter Grants</SheetTitle>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-xs text-primary font-semibold">
                  Clear all
                </button>
              )}
            </div>
          </SheetHeader>

          <div className="space-y-5 pt-2 pb-8">
            {/* Deadline */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Deadline</p>
              <div className="flex flex-wrap gap-2">
                {DEADLINE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedDeadline(opt.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                      selectedDeadline === opt.value
                        ? 'gradient-primary text-primary-foreground shadow-glow'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sectors */}
            {allSectors.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Sector</p>
                <div className="flex flex-wrap gap-2">
                  {allSectors.map((s) => (
                    <button
                      key={s}
                      onClick={() => toggleSector(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                        selectedSectors.includes(s)
                          ? 'gradient-primary text-primary-foreground shadow-glow'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Countries */}
            {allCountries.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Country</p>
                <div className="flex flex-wrap gap-2">
                  {allCountries.slice(0, 24).map((c) => (
                    <button
                      key={c}
                      onClick={() => toggleCountry(c)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                        selectedCountries.includes(c)
                          ? 'gradient-primary text-primary-foreground shadow-glow'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setFilterOpen(false)}
              className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow press"
            >
              Show {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 text-primary">
      {label}
      <button onClick={onRemove} className="ml-0.5 hover:text-primary/70" aria-label={`Remove ${label} filter`}>
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
