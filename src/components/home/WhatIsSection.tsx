export function WhatIsSection() {
  return (
    <section className="py-16 md:py-24 bg-card">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground">What is Enoh Fund?</h2>
          <div className="prose prose-lg text-muted-foreground space-y-4">
            <p>
              Enoh Fund is a talent-first capital marketplace. We connect exceptional builders with funders who believe in backing humans over spreadsheets.
            </p>
            <p>
              We provide runway — stability, tools, and breathing room — so talent can focus on building, executing, and documenting progress openly.
            </p>
            <p className="text-primary font-medium">
              Think of it as YC meets Patreon meets AngelList — for people, not startups.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
