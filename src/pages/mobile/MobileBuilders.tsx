import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink, Users, Trophy, MapPin, ArrowRight, Sparkles, Filter, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

interface Builder {
  id: string;
  name: string;
  what_building: string;
  country: string;
  linkedin_twitter: string | null;
  sector: string | null;
  funding_path: string | null;
  score: number;
  avatar_url: string | null;
  created_at: string;
}

type SortKey = 'score_desc' | 'date_desc' | 'country_asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'score_desc', label: 'Top score' },
  { value: 'date_desc', label: 'Newest' },
  { value: 'country_asc', label: 'Country A→Z' },
];

const FUNDING_PATHS = ['All', 'fund_and_grow', 'income_share', 'first_refusal'];

const pathLabels: Record<string, string> = {
  fund_and_grow: 'Fund & Grow',
  income_share: 'Income Share',
  first_refusal: 'First Refusal',
};

function scoreBadgeColor(score: number) {
  if (score >= 80) return 'bg-emerald-500/15 text-emerald-700 ring-emerald-200';
  if (score >= 60) return 'bg-amber-500/15 text-amber-700 ring-amber-200';
  if (score >= 40) return 'bg-blue-500/15 text-blue-700 ring-blue-200';
  return 'bg-muted text-muted-foreground ring-border';
}

export default function MobileBuilders() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderCommunityView /> : <FunderBrowseView />;
}

function BuilderCommunityView() {
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Builder Community</h1>
        <p className="text-sm text-muted-foreground mt-1">Connect with fellow builders in the Enoh network</p>
      </div>

      <div className="flex gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 rounded-2xl bg-accent/50 p-3.5 text-center press">
          <Users className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-xl font-bold text-foreground">{builders.length}</p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Active</p>
        </div>
        <div className="flex-1 rounded-2xl bg-accent/50 p-3.5 text-center press">
          <Trophy className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-xl font-bold text-foreground">3</p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Cohorts</p>
        </div>
      </div>

      {loading ? (
        <Skeletons />
      ) : builders.length === 0 ? (
        <EmptyState message="No builders in the network yet. Be the first!" ctaLabel="Apply Now" ctaTo="/m/apply" />
      ) : (
        <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Your peers</p>
          {builders.map((b, i) => (
            <BuilderCard key={b.id} builder={b} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function FunderBrowseView() {
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState<string[]>([]);
  const [countryFilter, setCountryFilter] = useState<string[]>([]);
  const [pathFilter, setPathFilter] = useState('All');
  const [minScore, setMinScore] = useState('');
  const [maxScore, setMaxScore] = useState('');
  const [sort, setSort] = useState<SortKey>('score_desc');
  const [showFilters, setShowFilters] = useState(false);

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

  // derive filter options from data
  const allSectors = useMemo(
    () => Array.from(new Set(builders.map((b) => b.sector).filter(Boolean) as string[])).sort(),
    [builders],
  );
  const allCountries = useMemo(
    () => Array.from(new Set(builders.map((b) => b.country))).sort(),
    [builders],
  );

  const toggleSector = (s: string) =>
    setSectorFilter((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  const toggleCountry = (c: string) =>
    setCountryFilter((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const minS = minScore !== '' ? parseInt(minScore, 10) : null;
    const maxS = maxScore !== '' ? parseInt(maxScore, 10) : null;

    const result = builders.filter((b) => {
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.what_building.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q) ||
        (b.sector || '').toLowerCase().includes(q);
      const matchesSector = sectorFilter.length === 0 || sectorFilter.includes(b.sector ?? '');
      const matchesCountry = countryFilter.length === 0 || countryFilter.includes(b.country);
      const matchesPath = pathFilter === 'All' || b.funding_path === pathFilter;
      const score = b.score ?? 0;
      const matchesScore = (minS === null || score >= minS) && (maxS === null || score <= maxS);
      return matchesSearch && matchesSector && matchesCountry && matchesPath && matchesScore;
    });

    result.sort((a, b) => {
      if (sort === 'score_desc') return (b.score ?? 0) - (a.score ?? 0);
      if (sort === 'date_desc') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sort === 'country_asc') return a.country.localeCompare(b.country);
      return 0;
    });

    return result;
  }, [builders, search, sectorFilter, countryFilter, pathFilter, minScore, maxScore, sort]);

  const activeFilterCount =
    sectorFilter.length + countryFilter.length +
    (pathFilter !== 'All' ? 1 : 0) +
    (minScore !== '' || maxScore !== '' ? 1 : 0);

  const clearFilters = () => {
    setSectorFilter([]);
    setCountryFilter([]);
    setPathFilter('All');
    setMinScore('');
    setMaxScore('');
  };

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-display text-foreground">Matched Builders</h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Builders recommended based on your preferences</p>
      </div>

      <div className="flex gap-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search name, project, country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl h-11 bg-card border-border/60"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`relative h-11 w-11 rounded-xl border flex items-center justify-center press transition-colors shrink-0 ${
            showFilters || activeFilterCount > 0
              ? 'bg-primary/10 border-primary/30 text-primary'
              : 'bg-card border-border/60 text-muted-foreground'
          }`}
        >
          <Filter className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full gradient-primary text-[9px] text-primary-foreground flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="space-y-4 animate-fade-in rounded-2xl border border-border bg-card p-4">
          {/* Sort */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Sort by</p>
            <div className="flex flex-wrap gap-1.5">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSort(opt.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                    sort === opt.value
                      ? 'gradient-primary text-primary-foreground shadow-glow'
                      : 'bg-accent text-accent-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sector */}
          {allSectors.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Sector</p>
              <div className="flex flex-wrap gap-1.5">
                {allSectors.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggleSector(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                      sectorFilter.includes(s)
                        ? 'gradient-primary text-primary-foreground shadow-glow'
                        : 'bg-accent text-accent-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Country */}
          {allCountries.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Country</p>
              <div className="flex flex-wrap gap-1.5">
                {allCountries.map((c) => (
                  <button
                    key={c}
                    onClick={() => toggleCountry(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                      countryFilter.includes(c)
                        ? 'gradient-primary text-primary-foreground shadow-glow'
                        : 'bg-accent text-accent-foreground'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Funding Path */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Funding Path</p>
            <div className="flex flex-wrap gap-1.5">
              {FUNDING_PATHS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPathFilter(p)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold press transition-all ${
                    pathFilter === p
                      ? 'gradient-primary text-primary-foreground shadow-glow'
                      : 'bg-accent text-accent-foreground'
                  }`}
                >
                  {p === 'All' ? 'All Paths' : pathLabels[p] || p}
                </button>
              ))}
            </div>
          </div>

          {/* Score range */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Score Range</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                min={0}
                max={100}
                value={minScore}
                onChange={(e) => setMinScore(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <span className="text-muted-foreground text-sm">–</span>
              <input
                type="number"
                placeholder="Max"
                min={0}
                max={100}
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="h-3 w-3" /> Clear filters
            </button>
          )}
        </div>
      )}

      <p className="text-xs font-medium text-muted-foreground">
        {filtered.length} builder{filtered.length !== 1 ? 's' : ''} matched
      </p>

      {loading ? (
        <Skeletons />
      ) : filtered.length === 0 ? (
        <EmptyState message="No builders match your filters" />
      ) : (
        <div className="space-y-3">
          {filtered.map((b, i) => (
            <BuilderCard key={b.id} builder={b} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function BuilderCard({ builder, index }: { builder: Builder; index: number }) {
  const score = builder.score ?? 0;
  return (
    <Link
      to={`/m/builders/${builder.id}`}
      className="block rounded-2xl border border-border bg-card p-4 space-y-2 press lift animate-slide-up"
      style={{ animationDelay: `${0.05 * index}s` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {builder.avatar_url ? (
            <img
              src={builder.avatar_url}
              alt={builder.name}
              className="h-11 w-11 rounded-full object-cover shrink-0 border-2 border-primary/20"
            />
          ) : (
            <div className="h-11 w-11 rounded-full gradient-primary flex items-center justify-center shrink-0 shadow-glow">
              <span className="text-sm font-bold text-primary-foreground">{builder.name.charAt(0)}</span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-foreground truncate">{builder.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{builder.country}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {score > 0 && (
            <div className={`h-9 w-9 rounded-full flex items-center justify-center ring-2 font-bold text-xs shrink-0 ${scoreBadgeColor(score)}`}>
              {score}
            </div>
          )}
          {builder.linkedin_twitter && (
            <span
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              onClick={(e) => { e.preventDefault(); window.open(builder.linkedin_twitter!, '_blank'); }}
            >
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </span>
          )}
        </div>
      </div>

      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{builder.what_building}</p>

      <div className="flex items-center gap-2 pt-1 flex-wrap">
        {builder.sector && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{builder.sector}</span>
        )}
        {builder.funding_path && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-medium">
            {pathLabels[builder.funding_path] || builder.funding_path}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          {builder.created_at && (
            <span className="text-[10px] text-muted-foreground">
              {formatDistanceToNow(new Date(builder.created_at), { addSuffix: true })}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            View <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Skeletons() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />
      ))}
    </div>
  );
}

function EmptyState({ message, ctaLabel, ctaTo }: { message: string; ctaLabel?: string; ctaTo?: string }) {
  return (
    <div className="text-center py-16 space-y-3 animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto">
        <Users className="h-7 w-7 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground">{message}</p>
      {ctaLabel && ctaTo && (
        <Link to={ctaTo} className="inline-flex items-center gap-1 text-sm font-bold text-primary press">
          {ctaLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
