import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink, Users, Trophy, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Builder {
  id: string;
  name: string;
  what_building: string;
  country: string;
  linkedin_twitter: string | null;
}

export default function MobileBuilders() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderCommunityView /> : <FunderBrowseView />;
}

function BuilderCommunityView() {
  const [builders, setBuilders] = useState<Builder[]>([]);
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

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Builder Community</h1>
        <p className="text-sm text-muted-foreground mt-1">Connect with fellow builders in the Enoh network</p>
      </div>

      <div className="flex gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 rounded-2xl bg-accent/50 p-3.5 text-center press">
          <Users className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-xl font-bold text-foreground">{builders.length}</p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Active</p>
        </div>
        <div className="flex-1 rounded-2xl bg-accent/50 p-3.5 text-center press">
          <Trophy className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-xl font-bold text-foreground">3</p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Cohorts</p>
        </div>
      </div>

      {loading ? (
        <Skeletons />
      ) : builders.length === 0 ? (
        <EmptyState message="No builders in the network yet. Be the first!" ctaLabel="Apply Now" ctaTo="/m/apply" />
      ) : (
        <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Your peers</p>
          {builders.map((b, i) => (
            <BuilderCard key={b.id} builder={b} variant="peer" index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function FunderBrowseView() {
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
      b.what_building.toLowerCase().includes(search.toLowerCase()) ||
      b.country.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="px-4 py-6 space-y-5">
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display text-foreground">Discover Builders</h1>
        <p className="text-sm text-muted-foreground mt-1">Find talent to back — invest in people, not just ideas</p>
      </div>

      <div className="relative animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, project, or country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 rounded-xl h-11 bg-card border-border/60"
        />
      </div>

      {!loading && (
        <p className="text-xs font-medium text-muted-foreground">
          {filtered.length} builder{filtered.length !== 1 ? 's' : ''} available
        </p>
      )}

      {loading ? (
        <Skeletons />
      ) : filtered.length === 0 ? (
        <EmptyState message="No builders match your search" />
      ) : (
        <div className="space-y-3">
          {filtered.map((b, i) => (
            <BuilderCard key={b.id} builder={b} variant="invest" index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function BuilderCard({ builder, variant, index }: { builder: Builder; variant: 'peer' | 'invest'; index: number }) {
  return (
    <Link
      to={`/m/builders/${builder.id}`}
      className="block rounded-2xl border border-border bg-card p-4 space-y-2 press lift animate-slide-up"
      style={{ animationDelay: `${0.05 * index}s` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-full gradient-primary flex items-center justify-center shrink-0 shadow-glow">
            <span className="text-sm font-bold text-primary-foreground">{builder.name.charAt(0)}</span>
          </div>
          <div>
            <p className="font-semibold text-foreground">{builder.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {builder.country}
            </p>
          </div>
        </div>
        {builder.linkedin_twitter && (
          <span className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={(e) => { e.preventDefault(); window.open(builder.linkedin_twitter!, '_blank'); }}>
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{builder.what_building}</p>
      <div className="pt-1">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
          View profile <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

function Skeletons() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />
      ))}
    </div>
  );
}

function EmptyState({ message, ctaLabel, ctaTo }: { message: string; ctaLabel?: string; ctaTo?: string }) {
  return (
    <div className="text-center py-16 space-y-3 animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto">
        <Users className="h-7 w-7 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground">{message}</p>
      {ctaLabel && ctaTo && (
        <Link to={ctaTo} className="inline-flex items-center gap-1 text-sm font-bold text-primary press">
          {ctaLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
