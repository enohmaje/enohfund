export function WhyTalentFirstSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground">Why Talent-First?</h2>
          <div className="prose prose-lg text-muted-foreground space-y-4">
            <p>
              Traditional funding is broken. It rewards polished decks over proven builders. It demands traction before providing the runway needed to get there.
            </p>
            <p>In many parts of the world, especially across Africa, talented builders don't fail because they lack ideas or skill. They fail because:</p>
            <ul className="space-y-2 list-none pl-0">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Survival demands attention before creation</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Instability kills focus and momentum</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>Progress becomes inconsistent when basics aren't covered</span>
              </li>
            </ul>
            <p className="text-foreground font-medium pt-4">
              Talent is evenly distributed. Runway is not. We're here to fix that.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
