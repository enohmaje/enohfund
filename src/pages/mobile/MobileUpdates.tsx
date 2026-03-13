import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Newspaper } from 'lucide-react';

interface Update {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function MobileUpdates() {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('updates')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setUpdates(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Updates</h1>
        <p className="text-sm text-muted-foreground mt-1">Latest from the Enoh Fund</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : updates.length === 0 ? (
        <div className="text-center py-16 space-y-3 animate-fade-in">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto">
            <Newspaper className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">No updates yet — check back soon</p>
        </div>
      ) : (
        <div className="space-y-4">
          {updates.map((update, i) => (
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
