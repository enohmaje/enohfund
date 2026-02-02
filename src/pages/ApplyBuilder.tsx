import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { z } from "zod";

const builderSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  country: z.string().trim().min(1, "Country is required").max(100),
  linkedin_twitter: z.string().max(500).optional(),
  what_building: z.string().trim().min(1, "Please tell us what you're building").max(2000),
  proof_of_work: z.string().max(2000).optional(),
  why_funding: z.string().trim().min(1, "Please tell us why you want funding").max(2000),
  monthly_income: z.string().max(100).optional(),
  what_would_build: z.string().trim().min(1, "Please tell us what you would build").max(2000),
});

export default function ApplyBuilder() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    country: "",
    linkedin_twitter: "",
    what_building: "",
    proof_of_work: "",
    why_funding: "",
    monthly_income: "",
    what_would_build: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = builderSchema.safeParse(formData);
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
      const { error } = await supabase.from("builder_applications").insert([{
        name: result.data.name,
        email: result.data.email,
        country: result.data.country,
        linkedin_twitter: result.data.linkedin_twitter || null,
        what_building: result.data.what_building,
        proof_of_work: result.data.proof_of_work || null,
        why_funding: result.data.why_funding,
        monthly_income: result.data.monthly_income || null,
        what_would_build: result.data.what_would_build,
      }]);
      
      if (error) throw error;
      
      toast({
        title: "Application submitted!",
        description: "We'll review your application and get back to you soon.",
      });
      
      navigate("/thank-you?type=builder");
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
                Builder Application
              </div>
              <h1 className="text-3xl md:text-4xl font-serif text-foreground">
                Apply for funding
              </h1>
              <p className="text-muted-foreground text-lg">
                Tell us about yourself and what you're building. We review every application carefully.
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

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="Where are you based?"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin_twitter">LinkedIn / Twitter</Label>
                  <Input
                    id="linkedin_twitter"
                    name="linkedin_twitter"
                    value={formData.linkedin_twitter}
                    onChange={handleChange}
                    placeholder="Profile URL"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="what_building">What are you building? *</Label>
                <Textarea
                  id="what_building"
                  name="what_building"
                  value={formData.what_building}
                  onChange={handleChange}
                  placeholder="Describe your project, product, or work"
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="proof_of_work">Proof of work (links)</Label>
                <Textarea
                  id="proof_of_work"
                  name="proof_of_work"
                  value={formData.proof_of_work}
                  onChange={handleChange}
                  placeholder="Share links to your work: portfolio, GitHub, projects, etc."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="why_funding">Why do you want funding? *</Label>
                <Textarea
                  id="why_funding"
                  name="why_funding"
                  value={formData.why_funding}
                  onChange={handleChange}
                  placeholder="What's blocking you right now? Why do you need runway?"
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="monthly_income">Monthly income (optional)</Label>
                <Input
                  id="monthly_income"
                  name="monthly_income"
                  value={formData.monthly_income}
                  onChange={handleChange}
                  placeholder="Approximate monthly income"
                />
                <p className="text-xs text-muted-foreground">
                  This helps us understand your situation. Completely optional.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="what_would_build">What would you build with runway? *</Label>
                <Textarea
                  id="what_would_build"
                  name="what_would_build"
                  value={formData.what_would_build}
                  onChange={handleChange}
                  placeholder="If you had 3 months of runway, what would you focus on?"
                  rows={4}
                  required
                />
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
