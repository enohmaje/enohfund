import { useState, useEffect } from 'react';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, DollarSign, Rocket, Target, BarChart3, Heart, Zap, Clock, Sparkles, Award, Trophy, UserPlus, Bot } from 'lucide-react';

export default function MobileHome() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderHome /> : <FunderHome />;
}

function BuilderHome() {
  const { user } = useAuth();

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero */}
      <div className="rounded-2xl gradient-hero p-6 space-y-3 animate-fade-in shadow-card">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">Dashboard</span>
        </div>
        <h1 className="text-3xl font-display text-primary-foreground leading-tight">
          Your Builder<br />Journey
        </h1>
        <p className="text-sm text-primary-foreground/70 leading-relaxed">
          Track progress, get funded, keep building.
        </p>
      </div>

      {!user && (
        <Link to="/m/auth" className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 p-4 press animate-slide-up">
          <UserPlus className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-foreground">Sign in to track your progress</p>
            <p className="text-xs text-muted-foreground">Create an account or sign in</p>
          </div>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
      )}

      {/* Status card */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm text-foreground">Application Status</span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Submit your application for talent-first funding — no equity, no debt.
        </p>
        <Link to="/m/apply" className="inline-flex items-center gap-2 text-sm font-bold text-primary press">
          Apply now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Target, label: 'Application', desc: 'Check status', to: '/m/apply', delay: '0.15s' },
          { icon: BarChart3, label: 'Updates', desc: 'Latest news', to: '/m/updates', delay: '0.2s' },
          { icon: Users, label: 'Community', desc: 'Fellow builders', to: '/m/builders', delay: '0.25s' },
          { icon: Trophy, label: 'Scoreboard', desc: 'Rankings', to: '/m/scoreboard', delay: '0.3s' },
        ].map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="rounded-2xl border border-border bg-card p-4 space-y-2.5 block press lift animate-slide-up"
            style={{ animationDelay: item.delay }}
          >
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <item.icon className="h-4.5 w-4.5 text-primary" />
            </div>
            <p className="text-sm font-semibold text-foreground">{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* AI Assistant */}
      <Link
        to="/m/ai"
        className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 press lift animate-slide-up"
        style={{ animationDelay: '0.32s' }}
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-semibold text-sm text-foreground">AI Assistant</p>
            <p className="text-xs text-muted-foreground">Grant writing & brand building</p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </Link>

      {/* Grants button */}
      <Link
        to="/m/grants"
        className="flex items-center justify-between rounded-2xl gradient-primary p-5 shadow-glow press animate-slide-up"
        style={{ animationDelay: '0.35s' }}
      >
        <div className="flex items-center gap-3">
          <Award className="h-6 w-6 text-primary-foreground" />
          <div>
            <p className="font-bold text-primary-foreground">Grants & Funding</p>
            <p className="text-xs text-primary-foreground/70">Browse opportunities for African founders</p>
          </div>
        </div>
        <ArrowRight className="h-5 w-5 text-primary-foreground" />
      </Link>

      {/* Tips */}
      <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
        <h2 className="font-display text-lg text-foreground mb-3">Tips for Builders</h2>
        <div className="space-y-2.5">
          {[
            { title: 'Complete your profile', desc: 'Strong applications get noticed faster' },
            { title: 'Show proof of work', desc: 'Demos & prototypes make a big difference' },
            { title: 'Stay active', desc: 'Post updates to build funder confidence' },
          ].map((tip) => (
            <div key={tip.title} className="flex gap-3 rounded-2xl border border-border bg-card p-3.5 press">
              <div className="h-8 w-8 rounded-xl bg-accent flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{tip.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FunderHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalFunded: 0, buildersCount: 0, rounds: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user) { setLoadingStats(false); return; }
    supabase
      .from('funding_commitments')
      .select('amount, builder_application_id')
      .eq('funder_user_id', user.id)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const totalFunded = data.reduce((sum, c) => sum + (c.amount || 0), 0);
          const uniqueBuilders = new Set(data.map(c => c.builder_application_id)).size;
          setStats({ totalFunded, buildersCount: uniqueBuilders, rounds: data.length });
        }
        setLoadingStats(false);
      });
  }, [user]);

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero */}
      <div className="rounded-2xl gradient-hero p-6 space-y-3 animate-fade-in shadow-card">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shadow-glow">
            <DollarSign className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">Marketplace</span>
        </div>
        <h1 className="text-3xl font-display text-primary-foreground leading-tight">
          Discover<br />Builders
        </h1>
        <p className="text-sm text-primary-foreground/70 leading-relaxed">
          Find and fund exceptional talent across Africa.
        </p>
      </div>

      {!user && (
        <Link to="/m/auth" className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 p-4 press animate-slide-up">
          <UserPlus className="h-5 w-5 text-primary" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-foreground">Sign in to start funding</p>
            <p className="text-xs text-muted-foreground">Create an account or sign in</p>
          </div>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
      )}

      {/* Browse builders CTA */}
      <Link
        to="/m/builders"
        className="flex items-center justify-between rounded-2xl gradient-primary p-5 shadow-glow press animate-slide-up"
        style={{ animationDelay: '0.1s' }}
      >
        <div>
          <p className="font-bold text-lg text-primary-foreground">Browse Builders</p>
          <p className="text-sm text-primary-foreground/70 mt-0.5">See founders you can back today</p>
        </div>
        <ArrowRight className="h-6 w-6 text-primary-foreground" />
      </Link>

      {/* Portfolio dashboard */}
      {user && (
        <Link
          to="/m/portfolio"
          className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 p-5 press lift animate-slide-up"
          style={{ animationDelay: '0.12s' }}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">Your Portfolio</p>
              <p className="text-xs text-muted-foreground">Track commitments & builder progress</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      )}

      {/* Scoreboard link */}
      <Link
        to="/m/scoreboard"
        className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 press lift animate-slide-up"
        style={{ animationDelay: '0.15s' }}
      >
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Trophy className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm text-foreground">Builder Scoreboard</p>
          <p className="text-xs text-muted-foreground">See top-ranked builders by performance</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </Link>

      {/* Impact stats — real data */}
      <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h2 className="font-display text-lg text-foreground mb-3">Your Impact</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: DollarSign, value: loadingStats ? '...' : `$${stats.totalFunded.toLocaleString()}`, label: 'Funded' },
            { icon: Users, value: loadingStats ? '...' : String(stats.buildersCount), label: 'Builders' },
            { icon: TrendingUp, value: loadingStats ? '...' : String(stats.rounds), label: 'Rounds' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-border bg-card p-3.5 text-center press">
              <stat.icon className="h-4 w-4 text-primary mx-auto mb-1.5" />
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Why fund */}
      <div className="animate-slide-up" style={{ animationDelay: '0.25s' }}>
        <h2 className="font-display text-lg text-foreground mb-3">Why Fund on Enoh</h2>
        <div className="space-y-2.5">
          {[
            { icon: Heart, title: 'Talent-first', desc: 'Back people, not just ideas' },
            { icon: BarChart3, title: 'Full transparency', desc: 'See exactly where funds go' },
            { icon: Zap, title: 'Direct impact', desc: 'Your funding changes lives directly' },
          ].map((item) => (
            <div key={item.title} className="flex gap-3 rounded-2xl border border-border bg-card p-3.5 press">
              <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <item.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Funder preferences */}
      {user && (
        <Link
          to="/m/funder-setup"
          className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 press lift animate-slide-up"
          style={{ animationDelay: '0.3s' }}
        >
          <div>
            <p className="font-semibold text-foreground">Investment Preferences</p>
            <p className="text-sm text-muted-foreground mt-0.5">Set sectors, countries & funding paths</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      )}

      {/* Become a funder */}
      <Link
        to="/m/apply"
        className="block rounded-2xl border-2 border-dashed border-primary/30 p-5 text-center press animate-slide-up"
        style={{ animationDelay: '0.35s' }}
      >
        <p className="font-semibold text-foreground">Become a Funder</p>
        <p className="text-sm text-muted-foreground mt-1">Join funders backing the next generation</p>
        <span className="inline-flex items-center gap-1 text-sm font-bold text-primary mt-2">
          Apply now <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}
