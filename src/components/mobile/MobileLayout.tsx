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
  const { mode } = useUserRole();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <span className="font-serif text-lg font-medium text-primary">Enoh Fund</span>
        <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary capitalize">
          {mode} mode
        </span>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-50 bg-background/95 backdrop-blur border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {tabs.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/m'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
