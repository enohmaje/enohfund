import { Card, CardContent } from "@/components/ui/card";

export function FundingOptionsSection() {
  const options = [
    {
      title: "12 months · Return + interest",
      description: "Principal returned with agreed interest after 12 months.",
    },
    {
      title: "6 months · Return only",
      description: "Principal returned without interest after 6 months.",
    },
    {
      title: "Pay-it-forward",
      description: "Capital is recycled to fund future builders.",
    },
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground text-center mb-12">
            Funding Options
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {options.map((option) => (
              <Card key={option.title} className="shadow-subtle transition-all duration-300 hover:shadow-card hover:-translate-y-1">
                <CardContent className="p-6 text-center space-y-3">
                  <h3 className="text-lg font-medium text-foreground">
                    {option.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {option.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground mt-8">
            All options are tracked transparently per contribution.
          </p>
        </div>
      </div>
    </section>
  );
}
