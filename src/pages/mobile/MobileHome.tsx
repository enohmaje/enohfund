import { useUserRole } from '@/hooks/useUserRole';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, DollarSign } from 'lucide-react';

export default function MobileHome() {
  const { mode, isBuilder } = useUserRole();

  return (
    <div className="px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-serif text-foreground">
          {isBuilder ? 'Welcome, Builder' : 'Welcome, Funder'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {isBuilder
            ? 'Your talent-first funding journey starts here.'
            : 'Discover and back exceptional builders.'}
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Users, label: 'Active Builders', value: '24' },
          { icon: DollarSign, label: 'Total Funded', value: '$120K' },
          { icon: TrendingUp, label: 'This Round', value: '$15K' },
          { icon: Users, label: 'Funders', value: '18' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <stat.icon className="h-5 w-5 text-primary mb-2" />
            <p className="text-xl font-semibold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <Link
        to={isBuilder ? '/m/apply' : '/m/builders'}
        className="flex items-center justify-between rounded-xl bg-primary p-4 text-primary-foreground"
      >
        <div>
          <p className="font-semibold">{isBuilder ? 'Apply for Funding' : 'Browse Builders'}</p>
          <p className="text-sm opacity-80">
            {isBuilder ? 'Submit your application today' : 'See who you can back'}
          </p>
        </div>
        <ArrowRight className="h-5 w-5" />
      </Link>

      {/* Recent updates preview */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground">Recent Updates</h2>
          <Link to="/m/updates" className="text-sm text-primary">
            View all
          </Link>
        </div>
        <div className="space-y-3">
          {['Fund launch announcement', 'New builder cohort open', 'Q1 transparency report'].map(
            (title) => (
              <div key={title} className="rounded-lg border border-border bg-card p-3">
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground mt-1">Just now</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
