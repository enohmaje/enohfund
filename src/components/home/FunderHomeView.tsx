import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, DollarSign, Users, TrendingUp, Heart, BarChart3, Zap, Eye, Globe } from "lucide-react";

export function FunderHome() {
  return (
    <>
      {/* Hero */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-background to-secondary/50" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full">
              💰 Funder Mode
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-foreground leading-tight">
              Back <span className="text-primary">people</span>, not pitches.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover exceptional builders across Africa and provide the runway they need to ship, grow, and thrive.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" asChild className="text-base px-8">
                <Link to="/builders">
                  Browse Builders
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="text-base px-8">
                <Link to="/apply/funder">Become a Funder</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Impact stats */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">
            The Impact So Far
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: DollarSign, value: "$120K+", label: "Total Funded" },
              { icon: Users, value: "24", label: "Builders Backed" },
              { icon: TrendingUp, value: "3", label: "Funding Rounds" },
              { icon: Globe, value: "8", label: "Countries" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-6 text-center space-y-2">
                <stat.icon className="h-6 w-6 text-primary mx-auto" />
                <p className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why fund on Enoh */}
      <section className="py-16 md:py-24 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-4">
            Why Fund on Enoh
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            A new way to deploy capital — directly to the people who build the future.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Heart, title: "Talent-First", desc: "We vet for ability and drive, not just decks and projections. You're backing proven talent." },
              { icon: Eye, title: "Full Transparency", desc: "See exactly where your funds go. Builders post regular updates so you track real progress." },
              { icon: Zap, title: "Direct Impact", desc: "No middlemen. Your funding goes straight to builders who use it to ship real products." },
              { icon: BarChart3, title: "Curated Deal Flow", desc: "Every builder is reviewed and approved. You browse only the strongest candidates." },
              { icon: Globe, title: "Pan-African Reach", desc: "Access talent across 8+ African countries building for global markets." },
              { icon: DollarSign, title: "Flexible Commitment", desc: "Start from $1,000. Choose who to back and how much to contribute." },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-border bg-card p-6 space-y-3">
                <item.icon className="h-6 w-6 text-primary" />
                <h3 className="font-semibold text-foreground text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works for funders */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">
            How It Works for Funders
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "01", title: "Browse Builders", desc: "Explore approved builders, see their work, and find talent that resonates with your vision." },
              { step: "02", title: "Choose & Commit", desc: "Select builders to back and set your contribution amount. Starting from $1,000." },
              { step: "03", title: "Track Progress", desc: "Follow builder updates, see milestones hit, and watch your impact unfold in real time." },
            ].map((item) => (
              <div key={item.step} className="text-center space-y-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-lg font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="text-xl font-serif font-medium text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-primary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">
            Ready to Back the Next Generation?
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Join 18 funders who are already investing directly in Africa's most talented builders.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-base px-10">
              <Link to="/builders">
                Browse Builders <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-base px-10">
              <Link to="/apply/funder">Apply as Funder</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
