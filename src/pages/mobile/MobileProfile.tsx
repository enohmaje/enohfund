import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserRole } from '@/hooks/useUserRole';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import { LogOut, User, Shield, ChevronRight, Plus, X, Send, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface BuilderUpdate {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function MobileProfile() {
  const { user, isAdmin, signOut } = useAuth();
  const { setMode, isBuilder } = useUserRole();
  const { toast } = useToast();

  // Builder's linked application
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [myUpdates, setMyUpdates] = useState<BuilderUpdate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!user || !isBuilder) return;
    // Find builder application by email
    supabase
      .from('builder_applications')
      .select('id')
      .eq('email', user.email || '')
      .eq('status', 'approved')
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data) {
          setApplicationId(data.id);
          loadUpdates(data.id);
        }
      });
  }, [user, isBuilder]);

  const loadUpdates = async (appId: string) => {
    const { data } = await supabase
      .from('builder_updates')
      .select('id, title, content, created_at')
      .eq('builder_application_id', appId)
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });
    setMyUpdates(data || []);
  };

  const postUpdate = async () => {
    if (!title.trim() || !content.trim() || !applicationId || !user) return;
    setPosting(true);
    const { error } = await supabase.from('builder_updates').insert({
      builder_application_id: applicationId,
      user_id: user.id,
      title: title.trim(),
      content: content.trim(),
    });
    setPosting(false);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Update posted!' });
      setTitle('');
      setContent('');
      setShowForm(false);
      loadUpdates(applicationId);
    }
  };

  const deleteUpdate = async (id: string) => {
    await supabase.from('builder_updates').delete().eq('id', id);
    if (applicationId) loadUpdates(applicationId);
  };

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

      {/* Builder Updates Section */}
      {user && isBuilder && applicationId && (
        <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-foreground">Your Updates</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shadow-glow press"
            >
              {showForm ? <X className="h-4 w-4 text-primary-foreground" /> : <Plus className="h-4 w-4 text-primary-foreground" />}
            </button>
          </div>

          {showForm && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-3 animate-fade-in">
              <Input
                placeholder="Update title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl h-10 bg-card border-border/60"
              />
              <Textarea
                placeholder="Share your progress, milestones, learnings..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="rounded-xl bg-card border-border/60 min-h-[100px]"
              />
              <Button
                onClick={postUpdate}
                disabled={posting || !title.trim() || !content.trim()}
                className="w-full h-10 rounded-xl font-semibold text-sm gradient-primary shadow-glow press"
              >
                <Send className="h-4 w-4 mr-2" />
                {posting ? 'Posting...' : 'Post Update'}
              </Button>
            </div>
          )}

          {myUpdates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No updates yet — share your progress with funders!
            </p>
          ) : (
            <div className="space-y-2.5">
              {myUpdates.map((u) => (
                <div key={u.id} className="rounded-2xl border border-border bg-card p-4 space-y-1.5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-foreground truncate">{u.title}</h3>
                      <p className="text-[10px] text-muted-foreground">{format(new Date(u.created_at), 'MMM d, yyyy')}</p>
                    </div>
                    <button onClick={() => deleteUpdate(u.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors press">
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{u.content}</p>
                </div>
              ))}
            </div>
          )}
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
