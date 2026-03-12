import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Rocket, Target, BarChart3, Users, Zap, Shield, Clock, CheckCircle2 } from "lucide-react";

export function BuilderHome() {
  return (
    <>
      {/* Hero */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-background to-accent/30" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full">
              🛠 Builder Mode
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-foreground leading-tight">
              Get <span className="text-primary">funded</span> to build what matters.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              No equity. No debt. Just runway — so you can focus on building, executing, and shipping.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" asChild className="text-base px-8">
                <Link to="/apply/builder">
                  Apply for Funding
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="text-base px-8">
                <Link to="/builders">See the Community</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">
            How It Works for Builders
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Target, step: "01", title: "Apply", desc: "Tell us what you're building and why you need runway. We review every application." },
              { icon: CheckCircle2, step: "02", title: "Get Approved", desc: "Our team evaluates your talent, proof of work, and potential. Strong builders get noticed fast." },
              { icon: Rocket, step: "03", title: "Get Funded", desc: "Receive non-dilutive funding directly. Build openly, post updates, and grow with the community." },
            ].map((item) => (
              <div key={item.step} className="text-center space-y-4">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{item.step}</span>
                <h3 className="text-xl font-serif font-medium text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Enoh */}
      <section className="py-16 md:py-24 bg-secondary/40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-4">
            Why Builders Choose Enoh
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            We're not a VC. We're a talent-first capital marketplace that backs people, not pitches.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { icon: Shield, title: "No Equity Taken", desc: "Keep 100% of your company" },
              { icon: Zap, title: "Fast Process", desc: "Apply today, hear back within weeks" },
              { icon: Users, title: "Community", desc: "Join a network of funded builders" },
              { icon: BarChart3, title: "Full Transparency", desc: "Open updates, open progress" },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
                <item.icon className="h-6 w-6 text-primary mx-auto" />
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Builder tips */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <h2 className="text-3xl font-serif text-foreground text-center mb-10">
            Tips to Strengthen Your Application
          </h2>
          <div className="space-y-4">
            {[
              { icon: Clock, title: "Show proof of work", desc: "Demos, prototypes, GitHub repos — anything that shows you can execute." },
              { icon: Target, title: "Be specific about your roadmap", desc: "Tell us exactly what you'd build with 3 months of runway." },
              { icon: Users, title: "Stay active in the community", desc: "Post updates, engage with fellow builders, and build funder confidence." },
            ].map((tip) => (
              <div key={tip.title} className="flex gap-4 rounded-xl border border-border bg-card p-5">
                <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                  <tip.icon className="h-5 w-5 text-accent-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{tip.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-primary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">
            Ready to Get Funded?
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Join builders across Africa who are getting runway to focus on what they do best.
          </p>
          <Button size="lg" asChild className="text-base px-10">
            <Link to="/apply/builder">
              Apply Now <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
