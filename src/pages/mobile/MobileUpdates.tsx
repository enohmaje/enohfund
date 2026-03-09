import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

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
    <div className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-serif text-foreground">Updates</h1>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : updates.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No updates yet</p>
      ) : (
        <div className="space-y-4">
          {updates.map((update) => (
            <article key={update.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
              <time className="text-xs text-muted-foreground">
                {format(new Date(update.created_at), 'MMM d, yyyy')}
              </time>
              <h2 className="font-semibold text-foreground">{update.title}</h2>
              <p className="text-sm text-muted-foreground line-clamp-3">{update.content}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
