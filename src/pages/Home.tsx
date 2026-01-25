import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { ArrowRight, Target, Lightbulb, Eye, Users } from "lucide-react";

export default function Home() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-background to-accent/30" />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-foreground leading-tight">
              Investing in people,{" "}
              <span className="text-primary">not just ideas.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              The Enoh Fund provides runway — stability, tools, and breathing room — so talent can build, execute, and document progress openly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" asChild className="text-base px-8">
                <Link to="/fund">
                  Fund $1,000
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="text-base px-8">
                <Link to="/talk">Talk to Enoh</Link>
              </Button>
              <Button variant="ghost" size="lg" asChild className="text-base">
                <Link to="/updates">Not now — get updates</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* What This Is */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">What This Is</h2>
            <div className="prose prose-lg text-muted-foreground">
              <p>
                The Enoh Fund is a small, experimental, talent-first fund.
              </p>
              <p>
                Instead of funding polished ideas, we fund people — at the stage where survival pressure is often the biggest blocker to consistent execution.
              </p>
              <p className="text-primary font-medium">
                This is a pilot. This is Ground Zero.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">The Problem</h2>
            <div className="prose prose-lg text-muted-foreground">
              <p>
                In many parts of the world, especially across Africa, talented builders don't fail because they lack ideas or skill.
              </p>
              <p>They fail because:</p>
              <ul className="space-y-2 list-none pl-0">
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>survival demands attention</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>instability kills focus</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>progress becomes inconsistent</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>momentum breaks before it compounds</span>
                </li>
              </ul>
              <p className="text-foreground font-medium pt-4">
                Talent is evenly distributed. Runway is not.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">The Solution</h2>
            <div className="prose prose-lg text-muted-foreground">
              <p>
                The Enoh Fund provides direct runway funding to remove survival pressure so talent can focus fully on building by pooling funds.
              </p>
              <p>Funding may support:</p>
              <ul className="space-y-2 list-none pl-0">
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>living expenses</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>tools and infrastructure</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>environment or relocation changes</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>stability that enables execution</span>
                </li>
              </ul>
              <p className="text-foreground font-medium pt-4">
                We do not micromanage spending. We document outcomes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">How It Works</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="flex gap-4 p-6 rounded-xl bg-card shadow-subtle">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Supporters contribute $1,000 to the fund</h3>
                  <p className="text-sm text-muted-foreground">Pooled contributions create meaningful runway for focused execution.</p>
                </div>
              </div>
              <div className="flex gap-4 p-6 rounded-xl bg-card shadow-subtle">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Progress, learning, and attempts are documented openly</h3>
                  <p className="text-sm text-muted-foreground">Starting with 3 months or a 90 days challenge to scale to a certain figure.</p>
                </div>
              </div>
              <div className="flex gap-4 p-6 rounded-xl bg-card shadow-subtle">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Updates are shared monthly</h3>
                  <p className="text-sm text-muted-foreground">Transparent reporting on milestones, learnings, and outcomes.</p>
                </div>
              </div>
              <div className="flex gap-4 p-6 rounded-xl bg-card shadow-subtle">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground mb-2">Surplus may be recycled to support others</h3>
                  <p className="text-sm text-muted-foreground">If and when surplus is generated, it may flow back into the fund.</p>
                </div>
              </div>
            </div>
            <p className="text-center text-muted-foreground mt-8">
              No hype. No guaranteed outcomes. Just execution and proof.
            </p>
          </div>
        </div>
      </section>

      {/* Why Ground Zero Is Me */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">Why Ground Zero Is Me</h2>
            <div className="prose prose-lg text-muted-foreground">
              <p>
                I'm starting with myself as Ground Zero because I'm already living the reality this fund exists to solve.
              </p>
              <p>
                I'm the primary support system for my family, and stability is a real constraint on my ability to execute consistently.
              </p>
              <p>
                This fund removes survival pressure so I can focus fully on building, documenting, and learning — openly and honestly.
              </p>
              <p className="text-primary font-medium">
                If this model works for me, it can work for others.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency & Trust */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">Transparency & Trust</h2>
            <div className="prose prose-lg text-muted-foreground">
              <ul className="space-y-3 list-none pl-0">
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>This is a pilot experiment</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>Contributions are support, not equity</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>No financial returns are promised</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>Progress is documented monthly</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-primary mt-1">•</span>
                  <span>Outcomes may include learning, income, products, or failures</span>
                </li>
              </ul>
              <p className="text-foreground font-medium pt-4">
                This fund values honesty over performance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-primary/5 via-secondary/30 to-accent/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-serif text-foreground">Ready to back runway?</h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild className="text-base px-8">
                <Link to="/fund">
                  Fund $1,000
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="text-base px-8">
                <Link to="/talk">Talk to Enoh</Link>
              </Button>
              <Button variant="ghost" size="lg" asChild className="text-base">
                <Link to="/updates">Not now — get updates</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
