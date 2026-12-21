import { NavLink, Outlet } from 'react-router-dom';
import { Home, Users, Newspaper, FileEdit, User, ClipboardList } from 'lucide-react';
import { useUserRole } from '@/hooks/useUserRole';
import NotificationBell from './NotificationBell';

const tabs = [
  { to: '/m', icon: Home, label: 'Home' },
  { to: '/m/builders', icon: Users, label: 'Builders' },
  { to: '/m/updates', icon: Newspaper, label: 'Updates' },
  { to: '/m/applications', icon: ClipboardList, label: 'My Grants' },
  { to: '/m/profile', icon: User, label: 'Profile' },
];

export default function MobileLayout() {
  const { setMode, isBuilder } = useUserRole();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-xl tracking-tight text-foreground">
            enoh<span className="text-primary">.</span>
          </span>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              onClick={() => setMode(isBuilder ? 'funder' : 'builder')}
              className="text-[11px] text-muted-foreground/70 font-medium tracking-wide px-2.5 py-1 rounded-full border border-border/40 hover:border-border transition-colors"
            >
              {isBuilder ? '🛠 Builder' : '💰 Funder'}
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-50 glass border-t border-border/40 safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {tabs.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/m'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] font-medium tracking-wide transition-all duration-200 press ${
                  isActive ? 'text-primary scale-105' : 'text-muted-foreground'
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
