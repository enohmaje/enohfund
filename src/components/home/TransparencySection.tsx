import { Check } from "lucide-react";

export function TransparencySection() {
  const trackingItems = [
    "Funding rounds: target vs raised",
    "Builders funded per round",
    "Progress updates (monthly)",
    "Repayment status (where applicable)",
    "Learnings and outcomes",
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-10">
            Transparency & Tracking
          </h2>
          <ul className="space-y-4 mb-8">
            {trackingItems.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm text-muted-foreground">
            We document progress openly — including what doesn't work.
          </p>
        </div>
      </div>
    </section>
  );
}
