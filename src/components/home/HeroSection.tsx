import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-background to-accent/30" />
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
            Funding OS for Talent
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-foreground leading-tight">
            We fund <span className="text-primary">people</span>,{" "}
            not pitches.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            A talent-first capital marketplace that provides runway to builders across Africa. Apply for funding or back the next generation of talent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button size="lg" asChild className="text-base px-8">
              <Link to="/apply/builder">
                Apply as Builder
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="text-base px-8">
              <Link to="/apply/funder">Apply as Funder</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
