import { Users, Rocket, Eye } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      icon: Users,
      step: "01",
      title: "Apply",
      description: "Builders submit applications with proof of work. Funders express interest in backing talent.",
    },
    {
      icon: Rocket,
      step: "02",
      title: "Get Funded",
      description: "Selected builders receive runway funding. Funders get access to a curated deal flow of exceptional talent.",
    },
    {
      icon: Eye,
      step: "03",
      title: "Build Openly",
      description: "Builders document progress publicly. Funders see real updates, not polished reports.",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((item) => (
              <div key={item.step} className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-sm font-medium text-primary">{item.step}</div>
                <h3 className="text-xl font-serif text-foreground">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
