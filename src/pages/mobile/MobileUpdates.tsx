import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Newspaper, User } from 'lucide-react';

interface BuilderUpdate {
  id: string;
  title: string;
  content: string;
  created_at: string;
  builder_application_id: string;
  builder_applications?: { name: string; country: string } | null;
}

interface PlatformUpdate {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function MobileUpdates() {
  const [builderUpdates, setBuilderUpdates] = useState<BuilderUpdate[]>([]);
  const [platformUpdates, setPlatformUpdates] = useState<PlatformUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'builders' | 'platform'>('builders');

  useEffect(() => {
    Promise.all([
      supabase
        .from('builder_updates')
        .select('*, builder_applications(name, country)')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('updates')
        .select('*')
        .order('created_at', { ascending: false }),
    ]).then(([bu, pu]) => {
      setBuilderUpdates((bu.data as any) || []);
      setPlatformUpdates(pu.data || []);
      setLoading(false);
    });

    // Realtime for builder updates
    const channel = supabase
      .channel('builder-updates-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'builder_updates' }, (payload) => {
        // Refetch to get joined data
        supabase
          .from('builder_updates')
          .select('*, builder_applications(name, country)')
          .eq('id', payload.new.id)
          .single()
          .then(({ data }) => {
            if (data) setBuilderUpdates(prev => [data as any, ...prev]);
          });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const allEmpty = builderUpdates.length === 0 && platformUpdates.length === 0;

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Updates</h1>
        <p className="text-sm text-muted-foreground mt-1">Progress from builders & the Enoh Fund</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 rounded-full bg-muted/70 p-0.5 animate-slide-up">
        <button
          onClick={() => setTab('builders')}
          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all press ${
            tab === 'builders' ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
          }`}
        >
          Builder Updates
        </button>
        <button
          onClick={() => setTab('platform')}
          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all press ${
            tab === 'platform' ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
          }`}
        >
          Platform News
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : tab === 'builders' ? (
        builderUpdates.length === 0 ? (
          <EmptyState message="No builder updates yet — builders can post updates from their profile" />
        ) : (
          <div className="space-y-3">
            {builderUpdates.map((u, i) => (
              <article
                key={u.id}
                className="rounded-2xl border border-border bg-card p-4 space-y-2 press lift animate-slide-up"
                style={{ animationDelay: `${0.05 * i}s` }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center shrink-0">
                    <User className="h-3.5 w-3.5 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {(u.builder_applications as any)?.name || 'Builder'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {(u.builder_applications as any)?.country} · {format(new Date(u.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <h2 className="font-display text-base text-foreground leading-snug">{u.title}</h2>
                <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">{u.content}</p>
              </article>
            ))}
          </div>
        )
      ) : platformUpdates.length === 0 ? (
        <EmptyState message="No platform updates yet — check back soon" />
      ) : (
        <div className="space-y-3">
          {platformUpdates.map((update, i) => (
            <article
              key={update.id}
              className="rounded-2xl border border-border bg-card p-5 space-y-2.5 press lift animate-slide-up"
              style={{ animationDelay: `${0.05 * i}s` }}
            >
              <time className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                {format(new Date(update.created_at), 'MMM d, yyyy')}
              </time>
              <h2 className="font-display text-lg text-foreground leading-snug">{update.title}</h2>
              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{update.content}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 space-y-3 animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto">
        <Newspaper className="h-7 w-7 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  );
}
