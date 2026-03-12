import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

interface Builder {
  name: string;
  country: string;
  what_building: string;
  what_would_build: string;
  proof_of_work: string | null;
  linkedin_twitter: string | null;
}

export default function Builders() {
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
    <Layout>
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <h1 className="text-4xl sm:text-5xl font-serif font-medium text-foreground mb-4">
            Meet the Builders
          </h1>
          <p className="text-lg text-muted-foreground">
            These are the talented individuals we believe in. See what they're building, 
            explore their work, and consider backing their journey.
          </p>
        </div>
      </section>

      {/* Search & Grid */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-md mx-auto mb-10 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, project, or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-6 animate-pulse h-64" />
              ))}
            </div>
          ) : filtered && filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((builder, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border bg-card p-6 shadow-subtle hover:shadow-card transition-shadow flex flex-col"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-serif font-medium text-foreground">
                      {builder.name}
                    </h3>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0 ml-2">
                      <MapPin className="h-3 w-3" />
                      {builder.country}
                    </span>
                  </div>

                  <div className="space-y-3 flex-1">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                        Building
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">
                        {builder.what_building}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                        With Runway
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">
                        {builder.what_would_build}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                    {builder.proof_of_work && (
                      <a
                        href={builder.proof_of_work.startsWith("http") ? builder.proof_of_work : `https://${builder.proof_of_work}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Proof of Work
                      </a>
                    )}
                    {builder.linkedin_twitter && (
                      <a
                        href={builder.linkedin_twitter.startsWith("http") ? builder.linkedin_twitter : `https://${builder.linkedin_twitter}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Social
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              {search ? "No builders match your search." : "No approved builders to show yet. Check back soon!"}
            </p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-serif font-medium text-foreground mb-4">
            Want to Back a Builder?
          </h2>
          <p className="text-muted-foreground mb-6">
            Your funding gives these builders the runway to focus on what they do best.
          </p>
          <Button asChild size="lg">
            <Link to="/apply/funder">Become a Funder</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
}
