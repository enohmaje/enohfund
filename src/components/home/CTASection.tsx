import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-20 md:py-28 bg-gradient-to-br from-primary/5 via-secondary/30 to-accent/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground">
            Ready to join the movement?
          </h2>
          <p className="text-lg text-muted-foreground">
            Whether you're a builder seeking runway or a funder looking to back exceptional talent — there's a place for you here.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" asChild className="text-base px-8">
              <Link to="/apply/builder">
                Apply as Builder
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="text-base px-8">
              <Link to="/apply/funder">Apply as Funder</Link>
            </Button>
            <Button variant="ghost" size="lg" asChild className="text-base">
              <Link to="/updates">Follow our journey</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
