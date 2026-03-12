import { useUserRole } from '@/hooks/useUserRole';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, DollarSign, Rocket, Target, BarChart3, Heart, Zap, Clock } from 'lucide-react';

export default function MobileHome() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderHome /> : <FunderHome />;
}

function BuilderHome() {
  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero greeting */}
      <div>
        <h1 className="text-2xl font-serif text-foreground">Your Builder Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track your journey, get funded, keep building.</p>
      </div>

      {/* Status card */}
      <div className="rounded-2xl bg-primary/5 border border-primary/20 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-primary" />
          <span className="font-semibold text-foreground">Application Status</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Submit your application to get talent-first funding — no equity, no debt.
        </p>
        <Link
          to="/m/apply"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
        >
          Apply now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Builder-specific quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <QuickCard icon={Target} label="My Application" desc="Check status" to="/m/apply" />
        <QuickCard icon={BarChart3} label="Fund Updates" desc="Latest news" to="/m/updates" />
        <QuickCard icon={Users} label="Community" desc="Fellow builders" to="/m/builders" />
        <QuickCard icon={Zap} label="Resources" desc="Builder toolkit" to="/m/updates" />
      </div>

      {/* Builder tips */}
      <div>
        <h2 className="font-semibold text-foreground mb-3">Tips for Builders</h2>
        <div className="space-y-2">
          {[
            { title: 'Complete your profile', desc: 'Strong applications get noticed faster' },
            { title: 'Show proof of work', desc: 'Demos & prototypes make a big difference' },
            { title: 'Stay active', desc: 'Post updates to build funder confidence' },
          ].map((tip) => (
            <div key={tip.title} className="flex gap-3 rounded-xl border border-border bg-card p-3">
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{tip.title}</p>
                <p className="text-xs text-muted-foreground">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FunderHome() {
  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero greeting */}
      <div>
        <h1 className="text-2xl font-serif text-foreground">Discover Builders</h1>
        <p className="text-muted-foreground mt-1">Find and fund exceptional talent across Africa.</p>
      </div>

      {/* Featured CTA */}
      <Link
        to="/m/builders"
        className="flex items-center justify-between rounded-2xl bg-primary p-5 text-primary-foreground"
      >
        <div>
          <p className="font-bold text-lg">Browse Builders</p>
          <p className="text-sm opacity-80 mt-0.5">See approved founders you can back today</p>
        </div>
        <ArrowRight className="h-6 w-6" />
      </Link>

      {/* Impact stats */}
      <div>
        <h2 className="font-semibold text-foreground mb-3">Your Impact</h2>
        <div className="grid grid-cols-3 gap-2">
          <StatBox icon={DollarSign} value="$120K" label="Total Funded" />
          <StatBox icon={Users} value="24" label="Builders" />
          <StatBox icon={TrendingUp} value="3" label="Rounds" />
        </div>
      </div>

      {/* Why fund */}
      <div>
        <h2 className="font-semibold text-foreground mb-3">Why Fund on Enoh</h2>
        <div className="space-y-2">
          {[
            { icon: Heart, title: 'Talent-first', desc: 'Back people, not just ideas' },
            { icon: BarChart3, title: 'Full transparency', desc: 'See exactly where funds go' },
            { icon: Zap, title: 'Direct impact', desc: 'Your funding changes lives directly' },
          ].map((item) => (
            <div key={item.title} className="flex gap-3 rounded-xl border border-border bg-card p-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <item.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Become a funder CTA */}
      <Link
        to="/m/apply"
        className="block rounded-2xl border-2 border-dashed border-primary/30 p-5 text-center"
      >
        <p className="font-semibold text-foreground">Become a Funder</p>
        <p className="text-sm text-muted-foreground mt-1">Join 18 funders backing the next generation</p>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary mt-2">
          Apply now <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}

function QuickCard({ icon: Icon, label, desc, to }: { icon: any; label: string; desc: string; to: string }) {
  return (
    <Link to={to} className="rounded-xl border border-border bg-card p-4 space-y-2 block">
      <Icon className="h-5 w-5 text-primary" />
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </Link>
  );
}

function StatBox({ icon: Icon, value, label }: { icon: any; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-center">
      <Icon className="h-4 w-4 text-primary mx-auto mb-1" />
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
