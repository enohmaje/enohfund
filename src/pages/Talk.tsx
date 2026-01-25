import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Calendar, Send, MessageCircle } from "lucide-react";
import { z } from "zod";

const questionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  message: z.string().trim().min(1, "Message is required").max(2000, "Message must be less than 2000 characters"),
  interested_in_funding: z.enum(["yes", "maybe", "no"]),
});

export default function Talk() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    interested_in_funding: "maybe",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = questionSchema.safeParse(formData);
    if (!result.success) {
      toast({
        title: "Validation Error",
        description: result.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    const { error } = await supabase.from("questions").insert({
      name: result.data.name,
      email: result.data.email,
      message: result.data.message,
      interested_in_funding: result.data.interested_in_funding,
    });

    setIsSubmitting(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to submit your question. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setSubmitted(true);
    toast({
      title: "Message Sent",
      description: "Thank you! I'll get back to you soon.",
    });
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-secondary/50 via-background to-accent/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif text-foreground">Let's Talk</h1>
            <p className="text-lg text-muted-foreground">
              If you'd like to ask questions, understand alignment, or explore this idea further, you can book a short conversation or leave a message.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
            {/* Book a Call */}
            <Card className="shadow-subtle">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="font-serif">Book a Call</CardTitle>
                <CardDescription>
                  Schedule a 15-20 minute conversation to discuss the fund, ask questions, or explore alignment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Calendly Embed Placeholder */}
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-4 p-6">
                    <p className="text-sm text-muted-foreground">
                      Calendly widget will be embedded here
                    </p>
                    <Button variant="outline" asChild>
                      <a 
                        href="https://calendly.com" 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        Book a 15-20 minute call
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ask a Question Form */}
            <Card className="shadow-subtle">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <MessageCircle className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="font-serif">Ask a Question</CardTitle>
                <CardDescription>
                  Send a message and I'll get back to you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <Send className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="font-medium text-foreground">Message Sent!</h3>
                    <p className="text-sm text-muted-foreground">
                      Thank you for reaching out. I'll respond as soon as possible.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Your Question</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="What would you like to know?"
                        rows={4}
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Are you open to supporting the fund?</Label>
                      <RadioGroup
                        value={formData.interested_in_funding}
                        onValueChange={(value) => setFormData({ ...formData, interested_in_funding: value })}
                        className="flex flex-col gap-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="yes" />
                          <Label htmlFor="yes" className="font-normal cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="maybe" id="maybe" />
                          <Label htmlFor="maybe" className="font-normal cursor-pointer">Maybe</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="no" />
                          <Label htmlFor="no" className="font-normal cursor-pointer">Not now</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Sending..." : "Send"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </Layout>
  );
}
