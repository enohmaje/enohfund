import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useUserRole } from "@/hooks/useUserRole";

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isBuilder, setMode } = useUserRole();

  const navLinks = isBuilder
    ? [
        { name: "Home", path: "/" },
        { name: "Community", path: "/builders" },
        { name: "Updates", path: "/updates" },
        { name: "About", path: "/about" },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "Discover Builders", path: "/builders" },
        { name: "Updates", path: "/updates" },
        { name: "About", path: "/about" },
      ];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="font-serif text-xl font-medium text-primary">Enoh Fund</span>
          </Link>

          {/* Desktop: Role Switcher */}
          <div className="hidden md:flex items-center rounded-lg bg-muted p-1 gap-1 shrink-0">
            <button
              onClick={() => setMode('builder')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 ${
                isBuilder
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              🛠 Building
            </button>
            <button
              onClick={() => setMode('funder')}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 ${
                !isBuilder
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              💰 Funding
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 text-sm font-medium transition-colors rounded-md ${
                  location.pathname === link.path
                    ? "text-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:block shrink-0">
            <Button asChild>
              <Link to={isBuilder ? "/apply/builder" : "/apply/funder"}>
                {isBuilder ? "Get Funded" : "Back a Builder"}
              </Link>
            </Button>
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-3">
            {/* Mobile role switcher */}
            <div className="flex rounded-lg bg-muted p-1 gap-1">
              <button
                onClick={() => setMode('builder')}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                  isBuilder
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                🛠 I'm Building
              </button>
              <button
                onClick={() => setMode('funder')}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                  !isBuilder
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                💰 I'm Funding
              </button>
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-3 text-base font-medium rounded-md transition-colors ${
                  location.pathname === link.path
                    ? "text-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2 px-4">
              <Button asChild className="w-full">
                <Link to={isBuilder ? "/apply/builder" : "/apply/funder"} onClick={() => setMobileMenuOpen(false)}>
                  {isBuilder ? "Get Funded" : "Back a Builder"}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
