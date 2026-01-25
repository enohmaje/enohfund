import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { Heart, ArrowRight } from "lucide-react";

export default function ThankYou() {
  return (
    <Layout>
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Heart className="w-10 h-10 text-primary" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-serif text-foreground">
              Thank You for Backing Runway
            </h1>
            
            <p className="text-lg text-muted-foreground">
              Your support directly removes friction and creates space for focused execution.
            </p>

            <div className="pt-4 space-y-4">
              <p className="text-muted-foreground">
                You'll receive monthly updates on progress, milestones, and learnings.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                <Button asChild>
                  <Link to="/updates">
                    View Build Log
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/">Back to Home</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
