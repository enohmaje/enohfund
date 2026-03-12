import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, MapPin, Search, Users, Trophy, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useUserRole } from "@/hooks/useUserRole";

interface Builder {
  name: string;
  country: string;
  what_building: string;
  what_would_build: string;
  proof_of_work: string | null;
  linkedin_twitter: string | null;
}

export default function Builders() {
  const { isBuilder } = useUserRole();
  return (
    <Layout>
      {isBuilder ? <BuilderCommunityView /> : <FunderDiscoverView />}
    </Layout>
  );
}

/** Builders see: their community of peers */
function BuilderCommunityView() {
  const { data: builders, isLoading } = useQuery({
    queryKey: ["approved-builders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("builder_applications")
        .select("name, country, what_building, what_would_build, proof_of_work, linkedin_twitter")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Builder[];
    },
  });

  return (
    <>
      <section className="py-16 sm:py-24 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
            🛠 Builder Community
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-foreground mb-4">
            Your Fellow Builders
          </h1>
          <p className="text-lg text-muted-foreground">
            Connect with talented builders in the Enoh network. Learn from each other, collaborate, and grow together.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Stats */}
          <div className="flex justify-center gap-6 mb-12">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-6 py-4">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{builders?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Active Builders</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-6 py-4">
              <Trophy className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">3</p>
                <p className="text-xs text-muted-foreground">Cohorts</p>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-6 animate-pulse h-64" />
              ))}
            </div>
          ) : builders && builders.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {builders.map((builder, i) => (
                <BuilderCard key={i} builder={builder} variant="peer" />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No builders in the network yet. Be the first!</p>
              <Button asChild className="mt-4">
                <Link to="/apply/builder">Apply Now</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Funders see: discoverable builder marketplace */
function FunderDiscoverView() {
  const [search, setSearch] = useState("");

  const { data: builders, isLoading } = useQuery({
    queryKey: ["approved-builders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("builder_applications")
        .select("name, country, what_building, what_would_build, proof_of_work, linkedin_twitter")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Builder[];
    },
  });

  const filtered = builders?.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.what_building.toLowerCase().includes(search.toLowerCase()) ||
      b.country.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <section className="py-16 sm:py-24 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
            💰 Discover Talent
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-foreground mb-4">
            Find Builders to Back
          </h1>
          <p className="text-lg text-muted-foreground">
            Browse vetted, talented builders across Africa. Invest in people, not just ideas.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-md mx-auto mb-8 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, project, or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {!isLoading && filtered && (
            <p className="text-center text-sm text-muted-foreground mb-6">
              {filtered.length} builder{filtered.length !== 1 ? 's' : ''} available for funding
            </p>
          )}

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-6 animate-pulse h-64" />
              ))}
            </div>
          ) : filtered && filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((builder, i) => (
                <BuilderCard key={i} builder={builder} variant="invest" />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              {search ? "No builders match your search." : "No approved builders to show yet. Check back soon!"}
            </p>
          )}
        </div>
      </section>

      <section className="py-16 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-serif font-medium text-foreground mb-4">
            Ready to Back a Builder?
          </h2>
          <p className="text-muted-foreground mb-6">
            Your funding gives these builders the runway to focus on what they do best.
          </p>
          <Button asChild size="lg">
            <Link to="/apply/funder">Become a Funder</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

function BuilderCard({ builder, variant }: { builder: Builder; variant: 'peer' | 'invest' }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-subtle hover:shadow-card transition-shadow flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">{builder.name.charAt(0)}</span>
          </div>
          <div>
            <h3 className="text-lg font-serif font-medium text-foreground">{builder.name}</h3>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> {builder.country}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 flex-1">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Building</p>
          <p className="text-sm text-foreground leading-relaxed">{builder.what_building}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">With Runway</p>
          <p className="text-sm text-foreground leading-relaxed">{builder.what_would_build}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
        <div className="flex gap-2">
          {builder.proof_of_work && (
            <a
              href={builder.proof_of_work.startsWith("http") ? builder.proof_of_work : `https://${builder.proof_of_work}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <ExternalLink className="h-3 w-3" /> Proof of Work
            </a>
          )}
          {builder.linkedin_twitter && (
            <a
              href={builder.linkedin_twitter.startsWith("http") ? builder.linkedin_twitter : `https://${builder.linkedin_twitter}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <ExternalLink className="h-3 w-3" /> Social
            </a>
          )}
        </div>
        {variant === 'invest' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
            Back this builder <ArrowRight className="h-3 w-3" />
          </span>
        )}
      </div>
    </div>
  );
}
