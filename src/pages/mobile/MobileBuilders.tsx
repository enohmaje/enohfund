import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink } from 'lucide-react';

interface Builder {
  id: string;
  name: string;
  what_building: string;
  country: string;
  linkedin_twitter: string | null;
}

export default function MobileBuilders() {
  const [builders, setBuilders] = useState<Builder[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('builder_applications')
      .select('id, name, what_building, country, linkedin_twitter')
      .eq('status', 'approved')
      .then(({ data }) => {
        setBuilders(data || []);
        setLoading(false);
      });
  }, []);

  const filtered = builders.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.what_building.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-4 py-6 space-y-4">
      <h1 className="text-2xl font-serif text-foreground">Builders</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search builders..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No builders found</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((builder) => (
            <div key={builder.id} className="rounded-xl border border-border bg-card p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-foreground">{builder.name}</p>
                  <p className="text-xs text-muted-foreground">{builder.country}</p>
                </div>
                {builder.linkedin_twitter && (
                  <a href={builder.linkedin_twitter} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                )}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{builder.what_building}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
