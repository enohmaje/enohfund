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
import { Loader2 } from 'lucide-react';

export default function MobileApply() {
  const { isBuilder } = useUserRole();

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-serif text-foreground mb-1">
        {isBuilder ? 'Apply as a Builder' : 'Apply as a Funder'}
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        {isBuilder
          ? "Tell us about yourself and what you're building."
          : 'Join a community backing exceptional talent.'}
      </p>
      {isBuilder ? <BuilderForm /> : <FunderForm />}
    </div>
  );
}

function BuilderForm() {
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
    }]);

    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: 'Please try again.', variant: 'destructive' });
    } else {
      navigate('/m?applied=true');
      toast({ title: 'Application submitted!', description: "We'll be in touch soon." });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Full Name" name="name" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="Country" name="country" required />
      <Field label="LinkedIn / Twitter" name="linkedin_twitter" />
      <div className="space-y-1.5">
        <Label htmlFor="what_building">What are you building? *</Label>
        <Textarea id="what_building" name="what_building" rows={3} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="what_would_build">What would you build with funding? *</Label>
        <Textarea id="what_would_build" name="what_would_build" rows={3} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="why_funding">Why do you need funding? *</Label>
        <Textarea id="why_funding" name="why_funding" rows={3} required />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Submit Application
      </Button>
    </form>
  );
}

function FunderForm() {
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
      toast({ title: 'Application submitted!', description: "We'll be in touch soon." });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Full Name" name="name" required />
      <Field label="Email" name="email" type="email" required />
      <Field label="LinkedIn Profile" name="linkedin" />
      <Field label="Amount interested ($)" name="amount_interested" type="number" required />
      <div className="space-y-1.5">
        <Label htmlFor="why_interested">Why are you interested? *</Label>
        <Textarea id="why_interested" name="why_interested" rows={3} required />
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="open_to_call" checked={openToCall} onCheckedChange={(c) => setOpenToCall(!!c)} />
        <Label htmlFor="open_to_call" className="font-normal">Open to a call</Label>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Submit Application
      </Button>
    </form>
  );
}

function Field({ label, name, type = 'text', required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}{required ? ' *' : ''}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}
