import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { z } from "zod";

const funderSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  linkedin: z.string().max(500).optional(),
  how_heard: z.string().max(500).optional(),
  amount_interested: z.number().min(1000, "Minimum contribution is $1,000"),
  why_interested: z.string().trim().min(1, "Please tell us why you're interested").max(2000),
  open_to_call: z.boolean(),
});

export default function ApplyFunder() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    linkedin: "",
    how_heard: "",
    amount_interested: 1000,
    why_interested: "",
    open_to_call: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === "number" ? parseInt(value) || 0 : value 
    });
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData({ ...formData, open_to_call: checked });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = funderSchema.safeParse(formData);
    if (!result.success) {
      toast({
        title: "Validation Error",
        description: result.error.errors[0]?.message || "Please check your inputs",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase.from("funder_applications").insert([{
        name: result.data.name,
        email: result.data.email,
        linkedin: result.data.linkedin || null,
        how_heard: result.data.how_heard || null,
        amount_interested: result.data.amount_interested,
        why_interested: result.data.why_interested,
        open_to_call: result.data.open_to_call,
      }]);
      
      if (error) throw error;
      
      toast({
        title: "Application submitted!",
        description: "We'll be in touch soon to discuss next steps.",
      });
      
      navigate("/thank-you?type=funder");
    } catch (error) {
      console.error("Error submitting application:", error);
      toast({
        title: "Something went wrong",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Link 
              to="/" 
              className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to home
            </Link>
            
            <div className="space-y-4 mb-10">
              <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                Funder Application
              </div>
              <h1 className="text-3xl md:text-4xl font-serif text-foreground">
                Back exceptional talent
              </h1>
              <p className="text-muted-foreground text-lg">
                Join a community of funders who believe in backing humans over pitches. Minimum contribution: $1,000.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn Profile</Label>
                <Input
                  id="linkedin"
                  name="linkedin"
                  value={formData.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="how_heard">How did you hear about us?</Label>
                <Input
                  id="how_heard"
                  name="how_heard"
                  value={formData.how_heard}
                  onChange={handleChange}
                  placeholder="Twitter, friend, newsletter..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount_interested">Amount interested in contributing ($) *</Label>
                <Input
                  id="amount_interested"
                  name="amount_interested"
                  type="number"
                  min={1000}
                  step={500}
                  value={formData.amount_interested}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Minimum contribution is $1,000. This is non-binding.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="why_interested">Why are you interested in Enoh Fund? *</Label>
                <Textarea
                  id="why_interested"
                  name="why_interested"
                  value={formData.why_interested}
                  onChange={handleChange}
                  placeholder="What draws you to talent-first funding?"
                  rows={4}
                  required
                />
              </div>

              <div className="flex items-center space-x-3">
                <Checkbox
                  id="open_to_call"
                  checked={formData.open_to_call}
                  onCheckedChange={handleCheckboxChange}
                />
                <Label htmlFor="open_to_call" className="font-normal cursor-pointer">
                  I'm open to a call to discuss further
                </Label>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}
