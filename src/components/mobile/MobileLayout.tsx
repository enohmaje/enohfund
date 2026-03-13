import { NavLink, Outlet } from 'react-router-dom';
import { Home, Users, Newspaper, FileEdit, User } from 'lucide-react';
import { useUserRole } from '@/hooks/useUserRole';

const tabs = [
  { to: '/m', icon: Home, label: 'Home' },
  { to: '/m/builders', icon: Users, label: 'Builders' },
  { to: '/m/updates', icon: Newspaper, label: 'Updates' },
  { to: '/m/apply', icon: FileEdit, label: 'Apply' },
  { to: '/m/profile', icon: User, label: 'Profile' },
];

export default function MobileLayout() {
  const { setMode, isBuilder } = useUserRole();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 px-4 pt-2 pb-3">
        <div className="flex items-center justify-between mb-3">
          <span className="font-display text-xl tracking-tight text-foreground">
            enoh<span className="text-primary">.</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            Capital Marketplace
          </span>
        </div>
        {/* Role switcher — pill style */}
        <div className="flex rounded-full bg-muted/70 p-0.5 gap-0.5">
          <button
            onClick={() => setMode('builder')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 press ${
              isBuilder
                ? 'gradient-primary text-primary-foreground shadow-glow'
                : 'text-muted-foreground'
            }`}
          >
            🛠 Building
          </button>
          <button
            onClick={() => setMode('funder')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 press ${
              !isBuilder
                ? 'gradient-primary text-primary-foreground shadow-glow'
                : 'text-muted-foreground'
            }`}
          >
            💰 Funding
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom nav — frosted glass */}
      <nav className="fixed bottom-0 inset-x-0 z-50 glass border-t border-border/40 safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {tabs.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/m'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] font-medium tracking-wide transition-all duration-200 press ${
                  isActive
                    ? 'text-primary scale-105'
                    : 'text-muted-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1.5 rounded-xl transition-colors duration-200 ${isActive ? 'bg-primary/10' : ''}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
