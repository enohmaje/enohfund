import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, MapPin, ExternalLink, Briefcase, Target, DollarSign, Award, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface BuilderProfile {
  id: string;
  name: string;
  what_building: string;
  what_would_build: string;
  why_funding: string;
  country: string;
  linkedin_twitter: string | null;
  proof_of_work: string | null;
  monthly_income: string | null;
  created_at: string;
}

export default function MobileBuilderProfile() {
  const { id } = useParams<{ id: string }>();
  const [builder, setBuilder] = useState<BuilderProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('builder_applications')
      .select('*')
      .eq('id', id)
      .eq('status', 'approved')
      .single()
      .then(({ data }) => {
        setBuilder(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="px-4 py-6 space-y-4">
        <div className="h-8 w-24 rounded-lg bg-muted animate-pulse" />
        <div className="h-20 w-20 rounded-2xl bg-muted animate-pulse mx-auto" />
        <div className="h-6 w-48 rounded-lg bg-muted animate-pulse mx-auto" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!builder) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <p className="text-muted-foreground">Builder not found</p>
        <Link to="/m/builders" className="text-sm font-bold text-primary">← Back to builders</Link>
      </div>
    );
  }

  const initials = builder.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  const joinDate = new Date(builder.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div className="pb-8 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <Link to="/m/builders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {/* Hero */}
      <div className="px-4 py-6 text-center space-y-3">
        <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-glow animate-scale-in">
          <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
        </div>
        <div>
          <h1 className="text-2xl font-display text-foreground">{builder.name}</h1>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1">
            <MapPin className="h-3.5 w-3.5" /> {builder.country} · Joined {joinDate}
          </p>
        </div>
        {builder.linkedin_twitter && (
          <a
            href={builder.linkedin_twitter}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" /> LinkedIn / Twitter
          </a>
        )}
      </div>

      {/* Sections */}
      <div className="px-4 space-y-4">
        <ProfileSection icon={Briefcase} title="What they're building">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.what_building}</p>
        </ProfileSection>

        <ProfileSection icon={Target} title="Future vision">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.what_would_build}</p>
        </ProfileSection>

        <ProfileSection icon={DollarSign} title="Why they need funding">
          <p className="text-sm text-muted-foreground leading-relaxed">{builder.why_funding}</p>
        </ProfileSection>

        {builder.proof_of_work && (
          <ProfileSection icon={Award} title="Proof of work">
            <p className="text-sm text-muted-foreground leading-relaxed">{builder.proof_of_work}</p>
          </ProfileSection>
        )}

        {builder.monthly_income && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Current Monthly Income</p>
            <p className="text-lg font-bold text-foreground">{builder.monthly_income}</p>
          </div>
        )}

        {/* Fund CTA */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-display text-lg text-foreground">Invest in {builder.name.split(' ')[0]}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Back this builder's journey. Choose a funding path that works for both of you.
          </p>
          <div className="space-y-2">
            {[
              { label: 'Path A — Fund & Grow', desc: 'Returns ploughed back when builder hits milestones' },
              { label: 'Path B — Income Share', desc: 'Builder shares a percentage of future income' },
              { label: 'Path C — First Refusal', desc: 'Right of first refusal on next funding round' },
            ].map((path) => (
              <button
                key={path.label}
                className="w-full text-left rounded-xl border border-border bg-card p-3 press lift flex items-center justify-between group"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{path.label}</p>
                  <p className="text-xs text-muted-foreground">{path.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </button>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground text-center pt-1">Funding flow coming soon</p>
        </div>
      </div>
    </div>
  );
}

function ProfileSection({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-2 animate-slide-up">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}
