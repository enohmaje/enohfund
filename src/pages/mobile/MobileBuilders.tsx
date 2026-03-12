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

/** Builders see: community of fellow builders, networking */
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
      <div>
        <h1 className="text-2xl font-serif text-foreground">Builder Community</h1>
        <p className="text-sm text-muted-foreground mt-1">Connect with fellow builders in the Enoh network</p>
      </div>

      {/* Community stats */}
      <div className="flex gap-3">
        <div className="flex-1 rounded-xl bg-accent/50 p-3 text-center">
          <Users className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground">{builders.length}</p>
          <p className="text-[10px] text-muted-foreground">Active Builders</p>
        </div>
        <div className="flex-1 rounded-xl bg-accent/50 p-3 text-center">
          <Trophy className="h-4 w-4 text-accent-foreground mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground">3</p>
          <p className="text-[10px] text-muted-foreground">Cohorts</p>
        </div>
      </div>

      {loading ? (
        <Skeletons />
      ) : builders.length === 0 ? (
        <EmptyState message="No builders in the network yet. Be the first!" ctaLabel="Apply Now" ctaTo="/m/apply" />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your peers</p>
          {builders.map((b) => (
            <BuilderCard key={b.id} builder={b} variant="peer" />
          ))}
        </div>
      )}
    </div>
  );
}

/** Funders see: browse & discover builders to fund */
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
      <div>
        <h1 className="text-2xl font-serif text-foreground">Discover Builders</h1>
        <p className="text-sm text-muted-foreground mt-1">Find talent to back — invest in people, not just ideas</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, project, or country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-xs text-muted-foreground">
          {filtered.length} builder{filtered.length !== 1 ? 's' : ''} available
        </p>
      )}

      {loading ? (
        <Skeletons />
      ) : filtered.length === 0 ? (
        <EmptyState message="No builders match your search" />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <BuilderCard key={b.id} builder={b} variant="invest" />
          ))}
        </div>
      )}
    </div>
  );
}

function BuilderCard({ builder, variant }: { builder: Builder; variant: 'peer' | 'invest' }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-2">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">{builder.name.charAt(0)}</span>
          </div>
          <div>
            <p className="font-semibold text-foreground">{builder.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {builder.country}
            </p>
          </div>
        </div>
        {builder.linkedin_twitter && (
          <a href={builder.linkedin_twitter} target="_blank" rel="noopener noreferrer" className="p-1">
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </a>
        )}
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">{builder.what_building}</p>
      {variant === 'invest' && (
        <div className="pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            View profile <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      )}
    </div>
  );
}

function Skeletons() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
      ))}
    </div>
  );
}

function EmptyState({ message, ctaLabel, ctaTo }: { message: string; ctaLabel?: string; ctaTo?: string }) {
  return (
    <div className="text-center py-12 space-y-3">
      <Users className="h-10 w-10 text-muted-foreground mx-auto" />
      <p className="text-muted-foreground">{message}</p>
      {ctaLabel && ctaTo && (
        <Link to={ctaTo} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
          {ctaLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
