import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home, Users, Newspaper, FileEdit, User, Trophy, Bot, DollarSign,
  BarChart3, Calculator, Settings, LogOut, ChevronRight,
  PanelLeftClose, PanelLeftOpen, Archive,
} from 'lucide-react';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/hooks/useAuth';
import NotificationBell from '@/components/mobile/NotificationBell';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';

const builderNav = [
  { to: '/d', icon: Home, label: 'Home', end: true },
  { to: '/d/apply', icon: FileEdit, label: 'Apply' },
  { to: '/d/builders', icon: Users, label: 'Builders' },
  { to: '/d/grants', icon: DollarSign, label: 'Grants' },
  { to: '/d/grants/tracker', icon: Archive, label: 'My Grant Tracker' },
  { to: '/d/updates', icon: Newspaper, label: 'Updates' },
  { to: '/d/scoreboard', icon: Trophy, label: 'Scoreboard' },
  { to: '/d/ai', icon: Bot, label: 'AI Assistant' },
  { to: '/d/investment-case', icon: Calculator, label: 'Investment Case' },
  { to: '/d/profile', icon: User, label: 'Profile' },
];

const funderNav = [
  { to: '/d', icon: Home, label: 'Home', end: true },
  { to: '/d/builders', icon: Users, label: 'Builders' },
  { to: '/d/portfolio', icon: BarChart3, label: 'Portfolio' },
  { to: '/d/scoreboard', icon: Trophy, label: 'Scoreboard' },
  { to: '/d/updates', icon: Newspaper, label: 'Updates' },
  { to: '/d/funder-setup', icon: Settings, label: 'Preferences' },
  { to: '/d/profile', icon: User, label: 'Profile' },
];

export default function DesktopLayout() {
  const { isBuilder, setMode } = useUserRole();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const nav = isBuilder ? builderNav : funderNav;
  const [expanded, setExpanded] = useState(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/d/auth');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className={`${expanded ? 'w-64' : 'w-[4.5rem]'} flex-shrink-0 flex flex-col border-r border-border bg-[hsl(var(--sidebar-background))] transition-[width] duration-200 ease-in-out overflow-hidden`}>
        <div className={`h-16 flex items-center ${expanded ? 'justify-between px-5' : 'justify-center px-2'} border-b border-border/50`}>
          <span className="font-display text-2xl tracking-tight text-foreground">
            enoh<span className="text-primary">.</span>
          </span>
          {expanded && <div className="flex items-center gap-1.5"><NotificationBell /></div>}
        </div>

        <div className={`px-3 pt-3 ${expanded ? 'flex justify-end' : 'flex justify-center'}`}>
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-label={expanded ? 'Collapse navigation' : 'Expand navigation'}
            aria-expanded={expanded}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            {expanded ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
        </div>

        <div className={`px-3 pt-2 pb-2 ${expanded ? '' : 'flex justify-center'}`}>
          <button
            onClick={() => setMode(isBuilder ? 'funder' : 'builder')}
            title={expanded ? undefined : (isBuilder ? 'Builder mode' : 'Funder mode')}
            className={`w-full flex items-center ${expanded ? 'justify-between px-3.5' : 'justify-center px-2'} rounded-xl border border-border/50 bg-secondary/50 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors`}
          >
            {expanded ? <><span>{isBuilder ? '🛠 Builder mode' : '💰 Funder mode'}</span><ChevronRight className="h-3.5 w-3.5 opacity-50" /></> : <span>{isBuilder ? '🛠' : '💰'}</span>}
          </button>
        </div>

        <nav className={`flex-1 overflow-y-auto ${expanded ? 'px-3' : 'px-2'} py-2 space-y-0.5`}>
          {nav.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={expanded ? undefined : label}
              aria-label={label}
              className={({ isActive }) =>
                `flex items-center ${expanded ? 'gap-3 px-3 justify-start' : 'justify-center px-2'} rounded-xl py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-primary' : ''}`} />
                  {expanded && <span className="truncate">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <Separator className="mx-4" />

        <div className={`${expanded ? 'p-4' : 'p-2'} space-y-2`}>
          {user ? (
            <>
              {expanded && <div className="rounded-xl bg-accent/50 px-3 py-2.5">
                <p className="text-xs font-medium text-foreground truncate">{user.email}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Signed in</p>
              </div>}
              <Button
                variant="ghost"
                size="sm"
                title={expanded ? undefined : 'Sign out'}
                className={`w-full ${expanded ? 'justify-start gap-2' : 'justify-center'} text-muted-foreground hover:text-destructive`}
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
                {expanded && 'Sign out'}
              </Button>
            </>
          ) : (
            <NavLink to="/d/auth" title={expanded ? undefined : 'Sign in'}>
              <Button variant="outline" size="sm" className="w-full">
                {expanded ? 'Sign in' : <User className="h-4 w-4" />}
              </Button>
            </NavLink>
          )}
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
