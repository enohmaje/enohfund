import { Link, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";

export default function ThankYou() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");

  const isBuilder = type === "builder";
  const isFunder = type === "funder";

  return (
    <Layout>
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-serif text-foreground">
              {isBuilder && "Application received!"}
              {isFunder && "Thank you for your interest!"}
              {!isBuilder && !isFunder && "Thank you!"}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-lg mx-auto">
              {isBuilder && (
                "We review every builder application carefully. Expect to hear from us within a few days."
              )}
              {isFunder && (
                "We're excited to have you interested in backing talent. We'll be in touch soon to discuss next steps."
              )}
              {!isBuilder && !isFunder && (
                "Your submission has been received. We'll be in touch soon."
              )}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link to="/updates">
                  Follow our updates
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/">Back to home</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
