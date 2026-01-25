import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-secondary/30 border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="font-serif text-xl text-primary">Enoh Fund</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Investing in people, not just ideas. Providing runway so talent can build, execute, and document progress openly.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Home
              </Link>
              <Link to="/fund" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Fund Ground Zero
              </Link>
              <Link to="/talk" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Talk to Enoh
              </Link>
              <Link to="/updates" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Updates
              </Link>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                About & FAQ
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Stay Connected</h4>
            <p className="text-sm text-muted-foreground">
              Get monthly updates on progress, milestones, and lessons.
            </p>
            <Link 
              to="/updates" 
              className="inline-block text-sm text-primary hover:underline"
            >
              Subscribe for updates →
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Enoh Fund. This is a pilot experiment. Contributions are support, not equity.
          </p>
        </div>
      </div>
    </footer>
  );
}
