import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { Shield, FileText, Bell, Heart, Check } from "lucide-react";

export default function Fund() {
  const handlePayment = () => {
    // Will integrate with Paystack when API key is provided
    // For now, navigate to thank you page for demo
    window.location.href = "/thank-you";
  };

  const benefits = [
    { icon: Bell, text: "Monthly progress updates" },
    { icon: FileText, text: "Access to the public build log" },
    { icon: Shield, text: "Transparency on milestones and learnings" },
    { icon: Heart, text: "Optional acknowledgment (if you choose)" },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-secondary/50 via-background to-accent/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif text-foreground">
              Fund Ground Zero — <span className="text-primary">$1,000</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Your contribution provides runway that helps remove survival pressure.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
            {/* What Your Contribution Supports */}
            <div className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-serif text-foreground">What Your $1,000 Supports</h2>
              <div className="prose prose-lg text-muted-foreground">
                <p>Your contribution provides runway that helps remove survival pressure so I can:</p>
                <ul className="space-y-3 list-none pl-0 mt-4">
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>focus fully on building startups and experiments</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>document progress, failures, and learning</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>create proof for a talent-first funding model</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>work toward sustainable income generation</span>
                  </li>
                </ul>
                <p className="mt-6 text-foreground font-medium">
                  This is not charity. This is belief and runway.
                </p>
              </div>
            </div>

            {/* Payment Card */}
            <div>
              <Card className="shadow-card border-primary/10">
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-3xl font-serif text-primary">$1,000</CardTitle>
                  <CardDescription className="text-base">One-time contribution</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Benefits */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">What supporters receive:</h4>
                    <ul className="space-y-3">
                      {benefits.map((benefit, index) => (
                        <li key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                          <benefit.icon className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>{benefit.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Payment Button */}
                  <Button 
                    size="lg" 
                    className="w-full text-base"
                    onClick={handlePayment}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Fund $1,000 Securely
                  </Button>

                  {/* Payment Note */}
                  <p className="text-xs text-center text-muted-foreground">
                    Secure payment via card or bank transfer (powered by Paystack). 
                    Paystack will generate a secure transfer account during checkout.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="text-muted-foreground">
              Questions before contributing?
            </p>
            <Button variant="outline" asChild>
              <Link to="/talk">Talk to Enoh first</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
