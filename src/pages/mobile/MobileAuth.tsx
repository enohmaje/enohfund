import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MobileAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { setMode } = useUserRole();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<'builder' | 'funder'>('builder');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' });
      } else {
        navigate('/m');
      }
    } else {
      const { error } = await signUp(email, password);
      setLoading(false);
      if (error) {
        toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' });
      } else {
        setMode(selectedRole);
        toast({ title: 'Check your email ✉️', description: 'We sent you a verification link.' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="px-4 pt-6 pb-2">
        <Link to="/m" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 pb-12">
        <div className="space-y-2 mb-8 animate-fade-in">
          <h1 className="text-3xl font-display text-foreground">
            {isLogin ? 'Welcome back' : 'Join Enoh'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isLogin ? 'Sign in to your account' : 'Create your account to get started'}
          </p>
        </div>

        {/* Role selection for signup */}
        {!isLogin && (
          <div className="mb-6 animate-slide-up">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">I want to</p>
            <div className="flex gap-2 rounded-full bg-muted/70 p-0.5">
              <button
                type="button"
                onClick={() => setSelectedRole('builder')}
                className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all duration-300 press ${
                  selectedRole === 'builder'
                    ? 'gradient-primary text-primary-foreground shadow-glow'
                    : 'text-muted-foreground'
                }`}
              >
                🛠 Build & Get Funded
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('funder')}
                className={`flex-1 py-3 rounded-full text-sm font-semibold transition-all duration-300 press ${
                  selectedRole === 'funder'
                    ? 'gradient-primary text-primary-foreground shadow-glow'
                    : 'text-muted-foreground'
                }`}
              >
                💰 Fund Builders
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="rounded-xl h-12 bg-card border-border/60"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Min. 6 characters"
              className="rounded-xl h-12 bg-card border-border/60"
            />
          </div>
          <Button
            type="submit"
            className="w-full h-12 rounded-xl font-semibold text-sm gradient-primary shadow-glow press"
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            {isLogin ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-bold text-primary press"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
