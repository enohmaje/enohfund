import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  ArrowLeft, MapPin, ExternalLink, Briefcase, Target, DollarSign,
  Award, Check, Loader2, Users, Clock, TrendingUp, Zap, ShieldCheck,
  ChevronRight, CalendarDays,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

// ── types ─────────────────────────────────────────────────────

interface BuilderProfile {
  id: string;
  name: string;
  email: string;
  what_building: string;
  what_would_build: string;
  why_funding: string;
  country: string;
  linkedin_twitter: string | null;
  proof_of_work: string | null;
  monthly_income: string | null;
  sector: string | null;
  funding_path: string | null;
  score: number | null;
  avatar_url: string | null;
  created_at: string;
}

interface BuilderUpdate {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

// ── constants ─────────────────────────────────────────────────

const FUNDING_PATHS = [
  {
    key: 'fund_and_grow',
    label: 'Path A — Fund & Grow',
    shortLabel: 'Fund & Grow',
    description: 'Returns are ploughed back when the builder hits pre-agreed milestones. No equity, no debt.',
    detail: 'Milestone-based · No equity · No debt',
    icon: TrendingUp,
    color: 'border-emerald-200 bg-emerald-500/5 text-emerald-700',
    activeColor: 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_0_2px_hsl(142,72%,29%,0.2)]',
    badge: 'bg-emerald-500/15 text-emerald-700',
  },
  {
    key: 'income_share',
    label: 'Path B — Income Share',
    shortLabel: 'Income Share',
    description: 'Builder shares 3–5% of future income, capped at 1.5× the funded amount. Fair and time-bounded.',
    detail: '3–5% of income · Capped at 1.5× · Time-bounded',
    icon: Zap,
    color: 'border-blue-200 bg-blue-500/5 text-blue-700',
    activeColor: 'border-blue-400 bg-blue-500/10 shadow-[0_0_0_2px_hsl(221,83%,53%,0.2)]',
    badge: 'bg-blue-500/15 text-blue-700',
  },
  {
    key: 'first_refusal',
    label: 'Path C — First Refusal',
    shortLabel: 'First Refusal',
    description: 'You receive the right of first refusal on the builder\'s next funding round. No pressure, maximum upside.',
    detail: 'First-look rights · Next round · No obligation',
    icon: ShieldCheck,
    color: 'border-amber-200 bg-amber-500/5 text-amber-700',
    activeColor: 'border-amber-400 bg-amber-500/10 shadow-[0_0_0_2px_hsl(38,92%,50%,0.25)]',
    badge: 'bg-amber-500/15 text-amber-700',
  },
];

const PATH_LABEL: Record<string, string> = {
  fund_and_grow: 'Fund & Grow',
  income_share: 'Income Share',
  first_refusal: 'First Refusal',
};

// ── score ring SVG ────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const size = 140;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Show a 270° arc (gap at bottom). Start at ~135° (top-left).
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;
  const filled = arcLength * (Math.min(score, 100) / 100);

  const color =
    score >= 80 ? '#16a34a' :
    score >= 60 ? '#d97706' :
    score >= 40 ? '#2563eb' : '#6b7280';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-[135deg]">
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Fill */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="-mt-[76px] flex flex-col items-center">
        <span className="text-4xl font-bold text-foreground tabular-nums leading-none">{score}</span>
        <span className="text-xs text-muted-foreground font-medium mt-1">Builder Score</span>
      </div>
      <div className="mt-10" />
    </div>
  );
}

// ── section wrapper ───────────────────────────────────────────

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary flex-shrink-0" />
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ── funding path card ─────────────────────────────────────────

function PathCard({
  path,
  selected,
  onSelect,
}: {
  path: typeof FUNDING_PATHS[number];
  selected: boolean;
  onSelect: () => void;
}) {
  const Icon = path.icon;
  return (
    <button
      onClick={onSelect}
      className={cn(
        'w-full text-left rounded-xl border p-4 transition-all duration-200 group',
        selected ? path.activeColor : 'border-border bg-card hover:border-primary/30',
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', path.badge)}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">{path.label}</p>
            {selected && (
              <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{path.description}</p>
          <p className={cn('text-[10px] font-semibold mt-2 tracking-wide', selected ? 'opacity-80' : 'text-muted-foreground/60')}>
            {path.detail}
          </p>
        </div>
      </div>
    </button>
  );
}

// ── main component ────────────────────────────────────────────

export default function DesktopBuilderProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [builder, setBuilder] = useState<BuilderProfile | null>(null);
  const [updates, setUpdates] = useState<BuilderUpdate[]>([]);
  const [commitCount, setCommitCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // funding state
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [amount, setAmount] = useState('1000');
  const [committing, setCommitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase
        .from('builder_applications')
        .select('*')
        .eq('id', id)
        .eq('status', 'approved')
        .single(),
      supabase
        .from('builder_updates')
        .select('id, title, content, image_url, created_at')
        .eq('builder_application_id', id)
        .order('created_at', { ascending: false })
        .limit(8),
      supabase
        .from('funding_commitments')
        .select('id', { count: 'exact' })
        .eq('builder_application_id', id),
    ]).then(([b, u, c]) => {
      setBuilder(b.data as BuilderProfile);
      setUpdates((u.data || []) as BuilderUpdate[]);
      setCommitCount(c.count ?? 0);
      setLoading(false);
    });
  }, [id]);

  const commitFunding = async () => {
    if (!user) {
      toast({ title: 'Sign in required', description: 'Please sign in to fund a builder.', variant: 'destructive' });
      navigate('/d/auth');
      return;
    }
    if (!selectedPath || !id) return;
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 1000) {
      toast({ title: 'Minimum $1,000', description: 'Please enter $1,000 or more.', variant: 'destructive' });
      return;
    }
    setCommitting(true);
    const { data, error } = await supabase.functions.invoke('create-funding-checkout', {
      body: { builder_application_id: id, funding_path: selectedPath, amount: amt },
    });
    setCommitting(false);
    if (error || !data?.url) {
      toast({ title: 'Checkout failed', description: error?.message || 'Could not start checkout.', variant: 'destructive' });
      return;
    }
    window.location.href = data.url as string;
  };

  // ── loading ──────────────────────────────────────────────

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-5 w-24 rounded bg-muted" />
        <div className="h-48 rounded-2xl bg-muted" />
        <div className="grid grid-cols-[1fr_360px] gap-6">
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-32 rounded-2xl bg-muted" />)}
          </div>
          <div className="space-y-4">
            {[1,2].map(i => <div key={i} className="h-40 rounded-2xl bg-muted" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <Users className="h-12 w-12 text-muted-foreground/30" />
        <p className="font-semibold text-foreground">Builder not found</p>
        <p className="text-sm text-muted-foreground">This profile may not exist or isn't approved yet.</p>
        <Link to="/d/builders">
          <Button variant="outline" size="sm"><ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Builders</Button>
        </Link>
      </div>
    );
  }

  const initials = builder.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const joinDate = format(new Date(builder.created_at), 'MMM yyyy');
  const preferredPath = FUNDING_PATHS.find(p => p.key === builder.funding_path);
  const platformFee = Math.round(Number(amount || 0) * 0.1);

  return (
    <div className="h-full overflow-y-auto">
      {/* Sticky back bar */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-border/50 px-8 py-3 flex items-center gap-3">
        <Link
          to="/d/builders"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Builders
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
        <span className="text-sm font-medium text-foreground truncate">{builder.name}</span>
      </div>

      <div className="px-8 py-6 space-y-8 max-w-6xl">
        {/* ── Hero ─────────────────────────────────────────── */}
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          {/* Gradient banner */}
          <div className="h-24 gradient-hero" />

          <div className="px-6 pb-6">
            {/* Avatar — overlapping banner */}
            <div className="-mt-10 mb-4 flex items-end justify-between">
              <div>
                {builder.avatar_url ? (
                  <img
                    src={builder.avatar_url}
                    alt={builder.name}
                    className="h-20 w-20 rounded-2xl object-cover border-4 border-card shadow-lg"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center border-4 border-card shadow-lg">
                    <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
                  </div>
                )}
              </div>
              {builder.linkedin_twitter && (
                <a
                  href={builder.linkedin_twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary border border-border rounded-lg px-3 py-1.5 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> LinkedIn / Twitter
                </a>
              )}
            </div>

            {/* Name + meta */}
            <div className="space-y-3">
              <div>
                <h1 className="text-2xl font-display text-foreground">{builder.name}</h1>
                <div className="flex items-center flex-wrap gap-3 mt-1.5 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {builder.country}
                  </span>
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" /> Joined {joinDate}
                  </span>
                  {commitCount > 0 && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {commitCount} backer{commitCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {builder.sector && (
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {builder.sector}
                  </span>
                )}
                {preferredPath && (
                  <span className={cn('text-xs font-semibold px-3 py-1 rounded-full border', preferredPath.badge, 'border-current/20')}>
                    Prefers: {preferredPath.shortLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Body: two columns ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">

          {/* Left column */}
          <div className="space-y-8">

            {/* About */}
            <Section title="About" icon={Briefcase}>
              <p className="text-sm text-foreground/80 leading-relaxed">{builder.what_building}</p>
            </Section>

            <Separator />

            {/* Proof of work */}
            {builder.proof_of_work && (
              <>
                <Section title="Proof of Work" icon={Award}>
                  <div className="rounded-xl border border-border bg-card/60 p-4">
                    <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{builder.proof_of_work}</p>
                  </div>
                </Section>
                <Separator />
              </>
            )}

            {/* Why funding */}
            <Section title="Why They Need Funding" icon={DollarSign}>
              <p className="text-sm text-foreground/80 leading-relaxed">{builder.why_funding}</p>
            </Section>

            <Separator />

            {/* Products & vision */}
            <Section title="Products & Vision" icon={Target}>
              <p className="text-sm text-foreground/80 leading-relaxed">{builder.what_would_build}</p>
            </Section>

            {/* Recent updates — timeline */}
            {updates.length > 0 && (
              <>
                <Separator />
                <Section title="Recent Updates" icon={Clock}>
                  <div className="relative pl-5">
                    {/* Vertical line */}
                    <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />

                    <div className="space-y-6">
                      {updates.map((u, i) => (
                        <div key={u.id} className="relative">
                          {/* Dot */}
                          <div className={cn(
                            'absolute -left-5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background',
                            i === 0 ? 'bg-primary' : 'bg-muted-foreground/30',
                          )} />

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                              <h4 className="text-sm font-semibold text-foreground leading-snug">{u.title}</h4>
                              <time className="text-[11px] text-muted-foreground flex-shrink-0">
                                {formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                              </time>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{u.content}</p>
                            {u.image_url && (
                              <img
                                src={u.image_url}
                                alt="Update"
                                className="mt-2 rounded-xl max-h-48 object-cover border border-border"
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Section>
              </>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-5 lg:sticky lg:top-16">

            {/* Builder score */}
            {builder.score != null && builder.score > 0 && (
              <div className="rounded-2xl border border-border bg-card p-5 flex flex-col items-center">
                <ScoreRing score={builder.score} />
                <p className="text-xs text-center text-muted-foreground mt-1 leading-relaxed">
                  Score reflects proof of work, updates posted, and community engagement.
                </p>
              </div>
            )}

            {/* Monthly income */}
            {builder.monthly_income && (
              <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current Monthly Income</p>
                <div className="flex items-end gap-2">
                  <p className="text-2xl font-bold text-foreground">{builder.monthly_income}</p>
                </div>
                <p className="text-xs text-muted-foreground">Self-reported baseline</p>
              </div>
            )}

            {/* Fund this builder */}
            <div className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-5 space-y-4">
              <div>
                <h3 className="font-display text-lg text-foreground">
                  Invest in {builder.name.split(' ')[0]}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Choose a funding path, set your amount, and proceed to checkout.
                </p>
              </div>

              {/* Path cards */}
              <div className="space-y-2.5">
                {FUNDING_PATHS.map((path) => (
                  <PathCard
                    key={path.key}
                    path={path}
                    selected={selectedPath === path.key}
                    onSelect={() => setSelectedPath(prev => prev === path.key ? null : path.key)}
                  />
                ))}
              </div>

              {/* Amount + checkout */}
              {selectedPath && (
                <div className="space-y-3 pt-1 animate-fade-in">
                  <Separator />
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Amount (USD)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">$</span>
                      <input
                        type="number"
                        min={1000}
                        step={100}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full pl-7 pr-3 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                        placeholder="1000"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Min $1,000 · 10% platform fee (${platformFee.toLocaleString()}) added at checkout
                    </p>
                  </div>

                  <button
                    onClick={commitFunding}
                    disabled={committing}
                    className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 transition-opacity"
                  >
                    {committing
                      ? <><Loader2 className="h-4 w-4 animate-spin" /> Starting checkout…</>
                      : <><DollarSign className="h-4 w-4" /> Authorize ${(Number(amount) || 0).toLocaleString()}</>
                    }
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
