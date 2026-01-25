import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Mail, Calendar, Target, CheckCircle, Clock, CircleDot } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

interface Update {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

interface Milestone {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

const emailSchema = z.string().trim().email("Please enter a valid email address").max(255);

export default function Updates() {
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [updatesRes, milestonesRes] = await Promise.all([
      supabase.from("updates").select("*").order("created_at", { ascending: false }),
      supabase.from("milestones").select("*").order("created_at", { ascending: true }),
    ]);

    if (updatesRes.data) setUpdates(updatesRes.data);
    if (milestonesRes.data) setMilestones(milestonesRes.data);
    setLoading(false);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      toast({
        title: "Invalid Email",
        description: result.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setIsSubscribing(true);
    
    const { error } = await supabase.from("email_subscribers").insert({ email: result.data });

    setIsSubscribing(false);

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Already Subscribed",
          description: "This email is already on our list!",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to subscribe. Please try again.",
          variant: "destructive",
        });
      }
      return;
    }

    setSubscribed(true);
    setEmail("");
    toast({
      title: "Subscribed!",
      description: "You'll receive monthly updates on progress.",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "done":
        return <CheckCircle className="w-5 h-5 text-primary" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-amber-500" />;
      default:
        return <CircleDot className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "done":
        return <Badge className="bg-primary/10 text-primary hover:bg-primary/20">Done</Badge>;
      case "in_progress":
        return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20">In Progress</Badge>;
      default:
        return <Badge variant="secondary">Planned</Badge>;
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-secondary/50 via-background to-accent/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif text-foreground">The Build Log</h1>
            <p className="text-lg text-muted-foreground">
              This page documents what's being built, learned, and attempted — honestly.
              No performance. No exaggeration.
            </p>
          </div>
        </div>
      </section>

      {/* Email Signup */}
      <section className="py-12 border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto">
            <Card className="shadow-subtle">
              <CardHeader className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="font-serif">Stay Updated</CardTitle>
                <CardDescription>
                  Get monthly updates on progress, milestones, and lessons.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {subscribed ? (
                  <div className="text-center py-4">
                    <p className="text-primary font-medium">You're subscribed! 🎉</p>
                    <p className="text-sm text-muted-foreground mt-2">Check your inbox for updates.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex gap-3">
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="flex-1"
                    />
                    <Button type="submit" disabled={isSubscribing}>
                      {isSubscribing ? "..." : "Get updates"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Target className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-serif text-foreground">Milestones</h2>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : milestones.length > 0 ? (
              <div className="space-y-4">
                {milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border"
                  >
                    {getStatusIcon(milestone.status)}
                    <span className="flex-1 font-medium text-foreground">{milestone.title}</span>
                    {getStatusBadge(milestone.status)}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No milestones yet. Check back soon!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Updates Feed */}
      <section className="py-12 md:py-16 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Calendar className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-serif text-foreground">Updates</h2>
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1, 2].map((i) => (
                  <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : updates.length > 0 ? (
              <div className="space-y-6">
                {updates.map((update) => (
                  <Card key={update.id} className="shadow-subtle">
                    <CardHeader>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(update.created_at), "MMMM d, yyyy")}
                      </div>
                      <CardTitle className="font-serif text-xl">{update.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground whitespace-pre-wrap">{update.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="shadow-subtle">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    No updates yet. The build log will be populated as progress is made.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
