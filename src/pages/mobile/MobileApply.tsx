import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Rocket, DollarSign, CheckCircle2 } from 'lucide-react';

export default function MobileApply() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderApplyPage /> : <FunderApplyPage />;
}

function BuilderApplyPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    const { error } = await supabase.from('builder_applications').insert([{
      name: fd.get('name') as string,
      email: fd.get('email') as string,
      country: fd.get('country') as string,
      what_building: fd.get('what_building') as string,
      what_would_build: fd.get('what_would_build') as string,
      why_funding: fd.get('why_funding') as string,
      linkedin_twitter: (fd.get('linkedin_twitter') as string) || null,
      sector: (fd.get('sector') as string) || null,
      proof_of_work: (fd.get('proof_of_work') as string) || null,
      monthly_income: (fd.get('monthly_income') as string) || null,
      funding_path: (fd.get('funding_path') as string) || null,
    }]);

    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: 'Please try again.', variant: 'destructive' });
    } else {
      navigate('/m?applied=true');
      toast({ title: 'Application submitted! 🎉', description: "We'll review and get back to you." });
    }
  };

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero */}
      <div className="rounded-2xl gradient-hero p-5 space-y-2.5 animate-fade-in shadow-card">
        <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
          <Rocket className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-display text-primary-foreground">Get Funded</h1>
        <p className="text-sm text-primary-foreground/70 leading-relaxed">
          Apply for talent-first funding. No equity taken, no debt. We back <strong className="text-primary-foreground">you</strong>.
        </p>
      </div>

      {/* What you get */}
      <div className="space-y-2.5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">What you get</p>
        {['Up to $5,000 in non-dilutive funding', 'Mentorship & community access', 'Visibility to our funder network'].map((item) => (
          <div key={item} className="flex items-center gap-2.5 text-sm text-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
            {item}
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Your details</p>
        <Field label="Full Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="Country" name="country" required />
        <Field label="LinkedIn / Twitter" name="linkedin_twitter" placeholder="https://" />
        <div className="space-y-1.5">
          <Label htmlFor="what_building" className="text-sm font-semibold">What are you building? *</Label>
          <Textarea id="what_building" name="what_building" rows={3} required placeholder="Describe your project or product" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="what_would_build" className="text-sm font-semibold">What would you build with funding? *</Label>
          <Textarea id="what_would_build" name="what_would_build" rows={3} required placeholder="Your roadmap if funded" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="why_funding" className="text-sm font-semibold">Why do you need funding? *</Label>
          <Textarea id="why_funding" name="why_funding" rows={3} required placeholder="What's holding you back right now?" className="rounded-xl" />
        </div>

        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest pt-2">Profile details</p>

        <div className="space-y-1.5">
          <Label htmlFor="sector" className="text-sm font-semibold">Sector</Label>
          <select id="sector" name="sector" className="flex h-11 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">Select a sector</option>
            <option value="Fintech">Fintech</option>
            <option value="Healthtech">Healthtech</option>
            <option value="Edtech">Edtech</option>
            <option value="Agritech">Agritech</option>
            <option value="E-commerce">E-commerce</option>
            <option value="Logistics">Logistics</option>
            <option value="Clean Energy">Clean Energy</option>
            <option value="Creative Economy">Creative Economy</option>
            <option value="SaaS">SaaS</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="proof_of_work" className="text-sm font-semibold">Proof of Work</Label>
          <Textarea id="proof_of_work" name="proof_of_work" rows={3} placeholder="Links to your portfolio, projects, GitHub, demos, etc." className="rounded-xl" />
        </div>

        <Field label="Current Monthly Income" name="monthly_income" placeholder="e.g. $500, ₦200,000" />

        <div className="space-y-1.5">
          <Label htmlFor="funding_path" className="text-sm font-semibold">Preferred Funding Path</Label>
          <select id="funding_path" name="funding_path" className="flex h-11 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">Select a path</option>
            <option value="fund_and_grow">Path A — Fund & Grow</option>
            <option value="income_share">Path B — Income Share</option>
            <option value="first_refusal">Path C — First Refusal</option>
          </select>
        </div>

        <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-sm gradient-primary shadow-glow press" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Rocket className="h-4 w-4 mr-2" />}
          Submit Application
        </Button>
      </form>
    </div>
  );
}

function FunderApplyPage() {
  const [loading, setLoading] = useState(false);
  const [openToCall, setOpenToCall] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    const { error } = await supabase.from('funder_applications').insert([{
      name: fd.get('name') as string,
      email: fd.get('email') as string,
      linkedin: (fd.get('linkedin') as string) || null,
      amount_interested: parseInt(fd.get('amount_interested') as string) || 1000,
      why_interested: fd.get('why_interested') as string,
      open_to_call: openToCall,
    }]);

    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: 'Please try again.', variant: 'destructive' });
    } else {
      navigate('/m?applied=true');
      toast({ title: 'Welcome aboard! 🤝', description: "We'll connect you with builders soon." });
    }
  };

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Hero */}
      <div className="rounded-2xl gradient-hero p-5 space-y-2.5 animate-fade-in shadow-card">
        <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
          <DollarSign className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-display text-primary-foreground">Become a Funder</h1>
        <p className="text-sm text-primary-foreground/70 leading-relaxed">
          Join a community backing exceptional builders across Africa.
        </p>
      </div>

      {/* How it works */}
      <div className="space-y-2.5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">How it works</p>
        {[
          { step: '1', text: 'Tell us about yourself and your interest' },
          { step: '2', text: 'We match you with vetted builders' },
          { step: '3', text: 'Fund directly with full transparency' },
        ].map((item) => (
          <div key={item.step} className="flex items-center gap-3 text-sm text-foreground">
            <span className="h-7 w-7 rounded-full gradient-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 shadow-glow">
              {item.step}
            </span>
            {item.text}
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Your details</p>
        <Field label="Full Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="LinkedIn Profile" name="linkedin" placeholder="https://linkedin.com/in/..." />
        <Field label="How much would you like to contribute? ($)" name="amount_interested" type="number" required placeholder="1000" />
        <div className="space-y-1.5">
          <Label htmlFor="why_interested" className="text-sm font-semibold">Why do you want to fund builders? *</Label>
          <Textarea id="why_interested" name="why_interested" rows={3} required placeholder="What drives you to support talent?" className="rounded-xl" />
        </div>
        <div className="flex items-center gap-3">
          <Checkbox id="open_to_call" checked={openToCall} onCheckedChange={(c) => setOpenToCall(!!c)} />
          <Label htmlFor="open_to_call" className="font-normal text-sm">I'm open to a quick intro call</Label>
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-sm gradient-primary shadow-glow press" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <DollarSign className="h-4 w-4 mr-2" />}
          Join as Funder
        </Button>
      </form>
    </div>
  );
}

function Field({ label, name, type = 'text', required = false, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name} className="text-sm font-semibold">{label}{required ? ' *' : ''}</Label>
      <Input id={name} name={name} type={type} required={required} placeholder={placeholder} className="rounded-xl h-11 bg-card border-border/60" />
    </div>
  );
}
