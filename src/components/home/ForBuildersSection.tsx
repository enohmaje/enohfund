import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

export function ForBuildersSection() {
  const benefits = [
    "Runway to focus on building",
    "Visibility to funders and opportunities",
    "Access to curated opportunities (grants, jobs, accelerators)",
    "A public profile showcasing your work",
    "Community of builders in similar journeys",
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                For Builders
              </div>
              <h2 className="text-3xl md:text-4xl font-serif text-foreground">
                Get the runway to build what matters
              </h2>
              <p className="text-muted-foreground text-lg">
                You have the talent. We provide the stability. Apply to get funded and join a cohort of builders executing in the open.
              </p>
              <Button size="lg" asChild className="text-base">
                <Link to="/apply/builder">
                  Apply as Builder
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="bg-card rounded-2xl p-8 shadow-subtle">
              <h3 className="font-medium text-foreground mb-4">What you get:</h3>
              <ul className="space-y-3">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
