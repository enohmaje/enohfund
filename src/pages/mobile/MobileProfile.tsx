import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { LogOut, User, Shield, ChevronRight } from 'lucide-react';
import BuilderApplicationManager from '@/components/mobile/BuilderApplicationManager';

export default function MobileProfile() {
  const { user, isAdmin, signOut } = useAuth();
  const { setMode, isBuilder } = useUserRole();

  return (
    <div className="px-4 py-6 space-y-6">
      <h1 className="text-2xl font-display text-foreground animate-fade-in">Profile</h1>

      {/* User card */}
      <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4 press animate-slide-up">
        <div className="h-14 w-14 rounded-full gradient-primary flex items-center justify-center shadow-glow">
          <User className="h-6 w-6 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          {user ? (
            <>
              <p className="font-semibold text-foreground truncate">{user.email}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Signed in</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-foreground">Guest</p>
              <Link to="/m/auth" className="text-xs font-semibold text-primary">Sign in →</Link>
            </>
          )}
        </div>
      </div>

      {/* Role switch */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div>
          <h2 className="font-semibold text-foreground text-sm">App Mode</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isBuilder ? 'Viewing as someone seeking funding' : 'Viewing as someone backing builders'}
          </p>
        </div>
        <div className="flex gap-2 rounded-full bg-muted/70 p-0.5">
          <button
            onClick={() => setMode('builder')}
            className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 press ${
              isBuilder ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
            }`}
          >
            🛠 Builder
          </button>
          <button
            onClick={() => setMode('funder')}
            className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 press ${
              !isBuilder ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
            }`}
          >
            💰 Funder
          </button>
        </div>
      </div>

      {/* Builder Application & Updates CRUD */}
      {user && isBuilder && (
        <div className="animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <BuilderApplicationManager />
        </div>
      )}

      {/* Admin link */}
      {isAdmin && (
        <Link
          to="/admin"
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-foreground press lift animate-slide-up"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <span className="font-semibold text-sm flex-1">Admin Dashboard</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      )}

      {/* Sign out */}
      {user && (
        <Button
          variant="outline"
          className="w-full h-12 rounded-xl font-semibold press animate-slide-up"
          style={{ animationDelay: '0.25s' }}
          onClick={signOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      )}
    </div>
  );
}
