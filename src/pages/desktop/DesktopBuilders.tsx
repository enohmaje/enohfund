import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import {
  Search, MapPin, ArrowRight, Users, X, ChevronDown, SlidersHorizontal,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { formatDistanceToNow } from 'date-fns';

// ── types ─────────────────────────────────────────────────────

interface Builder {
  id: string;
  name: string;
  what_building: string;
  country: string;
  linkedin_twitter: string | null;
  sector: string | null;
  funding_path: string | null;
  score: number | null;
  avatar_url: string | null;
  created_at: string;
}

type SortKey = 'score_desc' | 'date_desc' | 'country_asc';

// ── constants ─────────────────────────────────────────────────

const PATH_LABEL: Record<string, string> = {
  fund_and_grow: 'Fund & Grow',
  income_share: 'Income Share',
  first_refusal: 'First Refusal',
};

const PATH_COLOR: Record<string, string> = {
  fund_and_grow: 'bg-emerald-500/12 text-emerald-700 border-emerald-200',
  income_share: 'bg-blue-500/12 text-blue-700 border-blue-200',
  first_refusal: 'bg-amber-500/12 text-amber-700 border-amber-200',
};

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'score_desc', label: 'Score: High → Low' },
  { value: 'date_desc', label: 'Newest first' },
  { value: 'country_asc', label: 'Country: A → Z' },
];

// ── multi-select dropdown ─────────────────────────────────────

function MultiSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (val: string[]) => void;
}) {
  const active = value.length > 0;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
            active
              ? 'border-primary/40 bg-primary/8 text-primary'
              : 'border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground',
          )}
        >
          {active ? `${label} (${value.length})` : label}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-2">
        <div className="max-h-60 overflow-y-auto space-y-0.5">
          {options.map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2.5 cursor-pointer rounded-md px-2 py-1.5 hover:bg-accent transition-colors"
            >
              <Checkbox
                checked={value.includes(opt)}
                onCheckedChange={(checked) =>
                  onChange(checked ? [...value, opt] : value.filter((v) => v !== opt))
                }
              />
              <span className="text-sm text-foreground truncate">{opt}</span>
            </label>
          ))}
          {options.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-3">No options</p>
          )}
        </div>
        {value.length > 0 && (
          <button
            onClick={() => onChange([])}
            className="mt-2 w-full text-xs text-muted-foreground hover:text-destructive text-center py-1 border-t border-border"
          >
            Clear
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}

// ── score badge ───────────────────────────────────────────────

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? 'bg-emerald-500/15 text-emerald-700 ring-emerald-200' :
    score >= 60 ? 'bg-amber-500/15 text-amber-700 ring-amber-200' :
    score >= 40 ? 'bg-blue-500/15 text-blue-700 ring-blue-200' :
                  'bg-muted text-muted-foreground ring-border';
  return (
    <div className={cn('h-10 w-10 rounded-full flex items-center justify-center ring-2 font-bold text-sm flex-shrink-0', color)}>
      {score}
    </div>
  );
}

// ── builder card ──────────────────────────────────────────────

function BuilderCard({ builder }: { builder: Builder }) {
  const initials = builder.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const score = builder.score ?? 0;
  const pathInfo = builder.funding_path ? PATH_LABEL[builder.funding_path] : null;
  const pathColor = builder.funding_path ? PATH_COLOR[builder.funding_path] : '';

  return (
    <div className="group flex flex-col rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-200 overflow-hidden">
      <div className="p-5 flex-1 space-y-4">
        {/* Avatar row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {builder.avatar_url ? (
              <img
                src={builder.avatar_url}
                alt={builder.name}
                className="h-12 w-12 rounded-xl object-cover flex-shrink-0 border-2 border-primary/10"
              />
            ) : (
              <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-glow">
                <span className="text-base font-bold text-primary-foreground">{initials}</span>
              </div>
            )}
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">{builder.name}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{builder.country}</span>
              </p>
            </div>
          </div>
          {score > 0 && <ScoreBadge score={score} />}
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5">
          {builder.sector && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/15">
              {builder.sector}
            </span>
          )}
          {pathInfo && (
            <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full border', pathColor)}>
              {pathInfo}
            </span>
          )}
        </div>

        {/* What building */}
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {builder.what_building}
        </p>
      </div>

      {/* Footer */}
      <div className="px-5 py-3.5 border-t border-border/60 flex items-center justify-between gap-3 bg-card">
        <span className="text-[11px] text-muted-foreground">
          Joined {formatDistanceToNow(new Date(builder.created_at), { addSuffix: true })}
        </span>
        <Link
          to={`/d/builders/${builder.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
        >
          View Profile <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

// ── main component ────────────────────────────────────────────

export default function DesktopBuilders() {
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [loading, setLoading] = useState(true);

  // filters
  const [search, setSearch] = useState('');
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('all');
  const [minScore, setMinScore] = useState('');
  const [maxScore, setMaxScore] = useState('');
  const [sort, setSort] = useState<SortKey>('score_desc');

  useEffect(() => {
    supabase
      .from('builder_applications')
      .select('id, name, what_building, country, linkedin_twitter, sector, funding_path, score, avatar_url, created_at')
      .eq('status', 'approved')
      .then(({ data }) => {
        setBuilders((data as Builder[]) || []);
        setLoading(false);
      });
  }, []);

  // derived filter options from data
  const allSectors = useMemo(() => {
    return Array.from(new Set(builders.map((b) => b.sector).filter(Boolean) as string[])).sort();
  }, [builders]);

  const allCountries = useMemo(() => {
    return Array.from(new Set(builders.map((b) => b.country))).sort();
  }, [builders]);

  // filter + sort
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const minS = minScore !== '' ? parseInt(minScore, 10) : null;
    const maxS = maxScore !== '' ? parseInt(maxScore, 10) : null;

    const result = builders.filter((b) => {
      if (q) {
        const hit =
          b.name.toLowerCase().includes(q) ||
          b.what_building.toLowerCase().includes(q) ||
          b.country.toLowerCase().includes(q) ||
          (b.sector ?? '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedSectors.length && !selectedSectors.includes(b.sector ?? '')) return false;
      if (selectedCountries.length && !selectedCountries.includes(b.country)) return false;
      if (selectedPath !== 'all' && b.funding_path !== selectedPath) return false;
      const score = b.score ?? 0;
      if (minS !== null && score < minS) return false;
      if (maxS !== null && score > maxS) return false;
      return true;
    });

    result.sort((a, b) => {
      if (sort === 'score_desc') return (b.score ?? 0) - (a.score ?? 0);
      if (sort === 'date_desc') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sort === 'country_asc') return a.country.localeCompare(b.country);
      return 0;
    });

    return result;
  }, [builders, search, selectedSectors, selectedCountries, selectedPath, minScore, maxScore, sort]);

  const hasFilters =
    search ||
    selectedSectors.length ||
    selectedCountries.length ||
    selectedPath !== 'all' ||
    minScore !== '' ||
    maxScore !== '';

  function clearFilters() {
    setSearch('');
    setSelectedSectors([]);
    setSelectedCountries([]);
    setSelectedPath('all');
    setMinScore('');
    setMaxScore('');
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ── sticky filter bar ─────────────────────────────── */}
      <div className="flex-shrink-0 border-b border-border bg-background px-6 py-4 space-y-3">
        {/* Row 1: search + sort */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search name, project, sector, country…"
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

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-muted-foreground hidden sm:block">Sort:</span>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="h-10 w-44 bg-card text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 2: filters */}
        <div className="flex items-center flex-wrap gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground flex-shrink-0" />

          <MultiSelect
            label="Sector"
            options={allSectors}
            value={selectedSectors}
            onChange={setSelectedSectors}
          />

          <MultiSelect
            label="Country"
            options={allCountries}
            value={selectedCountries}
            onChange={setSelectedCountries}
          />

          {/* Funding path */}
          <Select value={selectedPath} onValueChange={setSelectedPath}>
            <SelectTrigger
              className={cn(
                'h-9 w-auto min-w-[130px] text-sm border',
                selectedPath !== 'all'
                  ? 'border-primary/40 bg-primary/8 text-primary'
                  : 'border-border bg-card text-muted-foreground',
              )}
            >
              <SelectValue placeholder="Funding path" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All paths</SelectItem>
              <SelectItem value="fund_and_grow">Fund & Grow</SelectItem>
              <SelectItem value="income_share">Income Share</SelectItem>
              <SelectItem value="first_refusal">First Refusal</SelectItem>
            </SelectContent>
          </Select>

          {/* Score range */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground flex-shrink-0">Score</span>
            <Input
              type="number"
              placeholder="Min"
              min={0}
              max={100}
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
              className="h-9 w-16 text-xs bg-card px-2"
            />
            <span className="text-muted-foreground text-xs">–</span>
            <Input
              type="number"
              placeholder="Max"
              min={0}
              max={100}
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value)}
              className="h-9 w-16 text-xs bg-card px-2"
            />
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors ml-1"
            >
              <X className="h-3.5 w-3.5" /> Clear all
            </button>
          )}

          {/* Result count */}
          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {loading ? '…' : `${filtered.length} of ${builders.length} builders`}
          </span>
        </div>

        {/* Active filter chips */}
        {(selectedSectors.length > 0 || selectedCountries.length > 0) && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {selectedSectors.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-0.5 font-medium">
                {s}
                <button onClick={() => setSelectedSectors((p) => p.filter((x) => x !== s))}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {selectedCountries.map((c) => (
              <span key={c} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-0.5 font-medium">
                {c}
                <button onClick={() => setSelectedCountries((p) => p.filter((x) => x !== c))}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── builder grid ──────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center gap-3">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
              <Users className="h-7 w-7 text-muted-foreground/40" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {builders.length === 0 ? 'No builders yet' : 'No builders match your filters'}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {builders.length === 0
                  ? 'Approved builders will appear here.'
                  : 'Try adjusting or clearing your filters.'}
              </p>
            </div>
            {hasFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filtered.map((builder) => (
              <BuilderCard key={builder.id} builder={builder} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
