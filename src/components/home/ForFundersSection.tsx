import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

export function ForFundersSection() {
  const benefits = [
    "Curated deal flow of exceptional talent",
    "Transparent progress updates from builders",
    "Low minimum ($1,000) to back promising talent",
    "Direct impact on someone's journey",
    "Be part of a new model for funding humans",
  ];

  return (
    <section className="py-16 md:py-24 bg-card">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-secondary/50 rounded-2xl p-8 shadow-subtle order-2 md:order-1">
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
            <div className="space-y-6 order-1 md:order-2">
              <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                For Funders
              </div>
              <h2 className="text-3xl md:text-4xl font-serif text-foreground">
                Back talent, not pitches
              </h2>
              <p className="text-muted-foreground text-lg">
                Traditional investing is broken. Join a community of funders who back exceptional humans and watch them build in the open.
              </p>
              <Button variant="outline" size="lg" asChild className="text-base">
                <Link to="/apply/funder">
                  Apply as Funder
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
