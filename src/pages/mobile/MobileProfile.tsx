import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Link } from 'react-router-dom';
import { LogOut, User, Shield } from 'lucide-react';

export default function MobileProfile() {
  const { user, isAdmin, signOut } = useAuth();
  const { mode, setMode, isBuilder } = useUserRole();

  return (
    <div className="px-4 py-6 space-y-6">
      <h1 className="text-2xl font-serif text-foreground">Profile</h1>

      {/* User info */}
      <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          {user ? (
            <>
              <p className="font-medium text-foreground truncate">{user.email}</p>
              <p className="text-xs text-muted-foreground">Signed in</p>
            </>
          ) : (
            <>
              <p className="font-medium text-foreground">Guest</p>
              <Link to="/auth" className="text-xs text-primary">Sign in →</Link>
            </>
          )}
        </div>
      </div>

      {/* Role switch */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        <h2 className="font-semibold text-foreground text-sm">App Mode</h2>
        <div className="flex items-center justify-between">
          <div>
            <Label className="font-medium">
              {isBuilder ? 'Builder Mode' : 'Funder Mode'}
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isBuilder
                ? 'Viewing as someone seeking funding'
                : 'Viewing as someone backing builders'}
            </p>
          </div>
          <Switch
            checked={!isBuilder}
            onCheckedChange={(checked) => setMode(checked ? 'funder' : 'builder')}
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setMode('builder')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              isBuilder
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            Builder
          </button>
          <button
            onClick={() => setMode('funder')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              !isBuilder
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            Funder
          </button>
        </div>
      </div>

      {/* Admin link */}
      {isAdmin && (
        <Link
          to="/admin"
          className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-foreground"
        >
          <Shield className="h-5 w-5 text-primary" />
          <span className="font-medium text-sm">Admin Dashboard</span>
        </Link>
      )}

      {/* Sign out */}
      {user && (
        <Button variant="outline" className="w-full" onClick={signOut}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      )}
    </div>
  );
}
