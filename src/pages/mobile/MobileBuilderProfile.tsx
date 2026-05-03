import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, MapPin, ExternalLink, Briefcase, Target, DollarSign, Award, ChevronRight, Check, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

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
  created_at: string;
}

const PATHS = [
  { key: 'fund_and_grow', label: 'Path A — Fund & Grow', desc: 'Returns ploughed back when builder hits milestones' },
  { key: 'income_share', label: 'Path B — Income Share', desc: 'Builder shares a percentage of future income' },
  { key: 'first_refusal', label: 'Path C — First Refusal', desc: 'Right of first refusal on next funding round' },
];

export default function MobileBuilderProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { isFunder } = useUserRole();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [builder, setBuilder] = useState<BuilderProfile | null>(null);
  const [updates, setUpdates] = useState<BuilderUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [committing, setCommitting] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [commitCount, setCommitCount] = useState(0);
  const [amount, setAmount] = useState<string>('1000');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('builder_applications').select('*, email').eq('id', id).eq('status', 'approved').single(),
      supabase.from('builder_updates').select('id, title, content, created_at').eq('builder_application_id', id).order('created_at', { ascending: false }).limit(5),
      supabase.from('funding_commitments').select('id').eq('builder_application_id', id),
    ]).then(([b, u, c]) => {
      setBuilder(b.data);
      setUpdates(u.data || []);
      setCommitCount((c.data || []).length);
      setLoading(false);
    });
  }, [id]);

  const commitFunding = async () => {
    if (!user || !selectedPath || !id) {
      if (!user) {
        toast({ title: 'Sign in required', description: 'Please sign in to fund a builder.', variant: 'destructive' });
        navigate('/m/auth');
        return;
      }
      return;
    }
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
        <div className="h-20 w-20 rounded-2xl bg-muted animate-pulse mx-auto" />
        <div className="h-6 w-48 rounded-lg bg-muted animate-pulse mx-auto" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <p className="text-muted-foreground">Builder not found</p>
        <Link to="/m/builders" className="text-sm font-bold text-primary">← Back to builders</Link>
      </div>
    );
  }

  const initials = builder.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const joinDate = new Date(builder.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div className="pb-8 animate-fade-in">
      <div className="px-4 pt-4 pb-2">
        <Link to="/m/builders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {/* Hero */}
      <div className="px-4 py-6 text-center space-y-3">
        {builder.avatar_url ? (
          <img src={builder.avatar_url} alt={builder.name} className="h-20 w-20 rounded-2xl object-cover mx-auto shadow-glow animate-scale-in border-2 border-primary/20" />
        ) : (
          <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-glow animate-scale-in">
            <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
          </div>
        )}
        <div>
          <h1 className="text-2xl font-display text-foreground">{builder.name}</h1>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1">
            <MapPin className="h-3.5 w-3.5" /> {builder.country} · Joined {joinDate}
          </p>
        </div>
        <div className="flex items-center justify-center gap-2">
          {builder.sector && (
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{builder.sector}</span>
          )}
          {builder.score != null && builder.score > 0 && (
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground font-medium">Score: {builder.score}</span>
          )}
          {commitCount > 0 && (
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{commitCount} backer{commitCount !== 1 ? 's' : ''}</span>
          )}
        </div>
        {builder.linkedin_twitter && (
          <a href={builder.linkedin_twitter} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            <ExternalLink className="h-3.5 w-3.5" /> LinkedIn / Twitter
          </a>
        )}
      </div>

      <div className="px-4 space-y-4">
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

        {/* Builder updates */}
        {updates.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recent Updates</h3>
            {updates.map((u) => (
              <div key={u.id} className="rounded-2xl border border-border bg-card p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-foreground">{u.title}</h4>
                  <time className="text-[10px] text-muted-foreground">{format(new Date(u.created_at), 'MMM d')}</time>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{u.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* Fund CTA — always visible, interactive for funders */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-display text-lg text-foreground">Invest in {builder.name.split(' ')[0]}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Back this builder's journey with $1,000. Choose a funding path that works for both of you.
          </p>

          {committed ? (
            <div className="rounded-xl bg-accent p-4 text-center space-y-1">
              <Check className="h-6 w-6 text-accent-foreground mx-auto" />
              <p className="text-sm font-semibold text-accent-foreground">Commitment recorded!</p>
              <p className="text-xs text-accent-foreground/70">We'll be in touch to finalize the details.</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {PATHS.map((path) => (
                  <button
                    key={path.key}
                    onClick={() => setSelectedPath(path.key)}
                    className={`w-full text-left rounded-xl border p-3 press lift flex items-center justify-between group transition-all ${
                      selectedPath === path.key
                        ? 'border-primary bg-primary/5 shadow-glow'
                        : 'border-border bg-card'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{path.label}</p>
                      <p className="text-xs text-muted-foreground">{path.desc}</p>
                    </div>
                    {selectedPath === path.key ? (
                      <div className="h-5 w-5 rounded-full gradient-primary flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {selectedPath && (
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-foreground">Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                    <input
                      type="number"
                      min={1000}
                      step={100}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-7 pr-3 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="1000"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Minimum $1,000 · 10% platform fee (${Math.max(0, Math.round(Number(amount || 0) * 0.1)).toLocaleString()}) added at checkout · authorized now, captured later.
                  </p>
                  <button
                    onClick={commitFunding}
                    disabled={committing}
                    className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow press disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {committing ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
                    {committing ? 'Starting checkout…' : `Authorize $${(Number(amount) || 0).toLocaleString()}`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileSection({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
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
