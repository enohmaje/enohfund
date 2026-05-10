import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft, MapPin, ExternalLink, Briefcase, Target, DollarSign,
  Award, Check, Loader2, Users, TrendingUp, Zap, ShieldCheck, CalendarDays,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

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

const FUNDING_PATHS = [
  {
    key: 'fund_and_grow',
    label: 'Path A — Fund & Grow',
    desc: 'Returns are ploughed back when the builder hits pre-agreed milestones. No equity, no debt.',
    detail: 'Milestone-based · No equity · No debt',
    icon: TrendingUp,
    badge: 'bg-emerald-500/15 text-emerald-700',
    activeBorder: 'border-emerald-400 bg-emerald-500/8',
  },
  {
    key: 'income_share',
    label: 'Path B — Income Share',
    desc: 'Builder shares 3–5% of future income, capped at 1.5× the funded amount.',
    detail: '3–5% of income · Capped at 1.5× · Time-bounded',
    icon: Zap,
    badge: 'bg-blue-500/15 text-blue-700',
    activeBorder: 'border-blue-400 bg-blue-500/8',
  },
  {
    key: 'first_refusal',
    label: 'Path C — First Refusal',
    desc: "You receive first-look rights on the builder's next funding round. No pressure, maximum upside.",
    detail: 'First-look rights · Next round · No obligation',
    icon: ShieldCheck,
    badge: 'bg-amber-500/15 text-amber-700',
    activeBorder: 'border-amber-400 bg-amber-500/8',
  },
];

// ── Score ring ────────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const size = 96;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;
  const filled = arcLength * (Math.min(score, 100) / 100);
  const color =
    score >= 80 ? '#16a34a' :
    score >= 60 ? '#d97706' :
    score >= 40 ? '#2563eb' : '#6b7280';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-[135deg]">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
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
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-foreground tabular-nums leading-none">{score}</span>
        <span className="text-[8px] font-medium text-muted-foreground uppercase tracking-wider">score</span>
      </div>
    </div>
  );
}

// ── Profile section wrapper ───────────────────────────────────

function ProfileSection({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-2 animate-slide-up">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────

export default function MobileBuilderProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [builder, setBuilder] = useState<BuilderProfile | null>(null);
  const [updates, setUpdates] = useState<BuilderUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [commitCount, setCommitCount] = useState(0);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [committing, setCommitting] = useState(false);
  const [amount, setAmount] = useState<string>('1000');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('builder_applications').select('*').eq('id', id).eq('status', 'approved').single(),
      supabase
        .from('builder_updates')
        .select('id, title, content, image_url, created_at')
        .eq('builder_application_id', id)
        .order('created_at', { ascending: false })
        .limit(8),
      supabase.from('funding_commitments').select('id', { count: 'exact' }).eq('builder_application_id', id),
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
      navigate('/m/auth');
      return;
    }
    if (!selectedPath || !id) return;
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 1000) {
      toast({ title: 'Minimum is $1,000', description: 'Enter an amount of $1,000 or more.', variant: 'destructive' });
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

  if (loading) {
    return (
      <div className="px-4 py-6 space-y-4">
        <div className="h-8 w-24 rounded-lg bg-muted animate-pulse" />
        <div className="h-20 rounded-2xl bg-muted animate-pulse" />
        <div className="h-28 rounded-2xl bg-muted animate-pulse" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <Users className="h-10 w-10 text-muted-foreground/30 mx-auto" />
        <p className="text-muted-foreground">Builder not found</p>
        <Link to="/m/builders" className="text-sm font-bold text-primary">← Back to builders</Link>
      </div>
    );
  }

  const initials = builder.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const joinDate = format(new Date(builder.created_at), 'MMM yyyy');
  const platformFee = Math.max(0, Math.round(Number(amount || 0) * 0.1));

  return (
    <div className="pb-10 animate-fade-in">
      {/* Back link */}
      <div className="px-4 pt-4 pb-2">
        <Link to="/m/builders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {/* Gradient hero banner */}
      <div className="h-20 gradient-hero" />

      {/* Avatar + info (overlapping banner) */}
      <div className="px-4 -mt-10 pb-2 flex flex-col items-center text-center space-y-3">
        {builder.avatar_url ? (
          <img
            src={builder.avatar_url}
            alt={builder.name}
            className="h-20 w-20 rounded-2xl object-cover border-4 border-background shadow-lg animate-scale-in"
          />
        ) : (
          <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center border-4 border-background shadow-lg animate-scale-in">
            <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
          </div>
        )}
        <div>
          <h1 className="text-2xl font-display text-foreground">{builder.name}</h1>
          <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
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
        <div className="flex items-center flex-wrap justify-center gap-2">
          {builder.sector && (
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{builder.sector}</span>
          )}
        </div>
        {builder.linkedin_twitter && (
          <a
            href={builder.linkedin_twitter}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" /> LinkedIn / Twitter
          </a>
        )}
      </div>

      {/* Score ring card */}
      {builder.score != null && builder.score > 0 && (
        <div className="mx-4 mt-3 mb-1 rounded-2xl border border-border bg-card p-4 flex items-center gap-4">
          <ScoreRing score={builder.score} />
          <div>
            <p className="text-sm font-semibold text-foreground">Builder Score</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Reflects proof of work, updates posted, and community engagement.
            </p>
          </div>
        </div>
      )}

      <div className="px-4 mt-4 space-y-4">
        <ProfileSection icon={Briefcase} title="What they're building">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.what_building}</p>
        </ProfileSection>

        <ProfileSection icon={Target} title="Future vision">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.what_would_build}</p>
        </ProfileSection>

        <ProfileSection icon={DollarSign} title="Why they need funding">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.why_funding}</p>
        </ProfileSection>

        {builder.proof_of_work && (
          <ProfileSection icon={Award} title="Proof of work">
            <p className="text-sm text-muted-foreground leading-relaxed">{builder.proof_of_work}</p>
          </ProfileSection>
        )}

        {builder.monthly_income && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Current Monthly Income</p>
            <p className="text-lg font-bold text-foreground">{builder.monthly_income}</p>
          </div>
        )}

        {/* Timeline updates */}
        {updates.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recent Updates</h3>
            <div className="relative pl-5">
              {/* Vertical line */}
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-5">
                {updates.map((u, i) => (
                  <div key={u.id} className="relative">
                    {/* Dot */}
                    <div
                      className={`absolute -left-5 top-1.5 h-3 w-3 rounded-full border-2 border-background ${
                        i === 0 ? 'bg-primary' : 'bg-muted-foreground/30'
                      }`}
                    />
                    <div className="rounded-2xl border border-border bg-card p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-foreground leading-snug">{u.title}</h4>
                        <time className="text-[10px] text-muted-foreground shrink-0">
                          {formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                        </time>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-4 leading-relaxed">{u.content}</p>
                      {u.image_url && (
                        <img
                          src={u.image_url}
                          alt="Update"
                          className="mt-1 rounded-xl max-h-40 w-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Fund CTA */}
        <div className="rounded-2xl border border-primary/20 bg-primary/[0.03] p-5 space-y-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div>
            <h3 className="font-display text-lg text-foreground">Invest in {builder.name.split(' ')[0]}</h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              Choose a funding path, set your amount, and proceed to checkout.
            </p>
          </div>

          <div className="space-y-2.5">
            {FUNDING_PATHS.map((path) => {
              const Icon = path.icon;
              const isSelected = selectedPath === path.key;
              return (
                <button
                  key={path.key}
                  onClick={() => setSelectedPath(isSelected ? null : path.key)}
                  className={`w-full text-left rounded-xl border p-3.5 press transition-all ${
                    isSelected ? `${path.activeBorder} shadow-glow` : 'border-border bg-card'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${path.badge}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">{path.label}</p>
                        {isSelected && (
                          <div className="h-5 w-5 rounded-full gradient-primary flex items-center justify-center shrink-0">
                            <Check className="h-3 w-3 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{path.desc}</p>
                      {isSelected && (
                        <p className="text-[10px] font-semibold text-muted-foreground mt-1.5 tracking-wide">{path.detail}</p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPath && (
            <div className="space-y-3 pt-1 animate-fade-in">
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
                    className="w-full pl-7 pr-3 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="1000"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Minimum $1,000 · 10% platform fee (${platformFee.toLocaleString()}) added at checkout · authorized now, captured later.
                </p>
              </div>

              <button
                onClick={commitFunding}
                disabled={committing}
                className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow press disabled:opacity-50 flex items-center justify-center gap-2"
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
  );
}
