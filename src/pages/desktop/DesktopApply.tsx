import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Rocket, DollarSign, Loader2, CheckCircle2, ArrowRight, ArrowLeft,
  TrendingUp, Zap, ShieldCheck, Check, User, Building2, Layers,
  Heart, BarChart3, Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';

// ── shared field components ───────────────────────────────────

function Field({
  label, name, type = 'text', required = false, placeholder, value, onChange,
}: {
  label: string; name: string; type?: string; required?: boolean;
  placeholder?: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name} className="text-sm font-semibold text-foreground">
        {label}{required && <span className="text-primary ml-0.5">*</span>}
      </Label>
      <Input
        id={name} name={name} type={type} required={required}
        placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 bg-card border-border/60 focus:border-primary/50 transition-colors"
      />
    </div>
  );
}

function TextareaField({
  label, name, required = false, placeholder, value, onChange, rows = 4,
}: {
  label: string; name: string; required?: boolean; placeholder?: string;
  value: string; onChange: (v: string) => void; rows?: number;
}) {
  const chars = value.length;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={name} className="text-sm font-semibold text-foreground">
          {label}{required && <span className="text-primary ml-0.5">*</span>}
        </Label>
        <span className="text-xs text-muted-foreground">{chars} chars</span>
      </div>
      <Textarea
        id={name} name={name} required={required} rows={rows}
        placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-card border-border/60 focus:border-primary/50 resize-none transition-colors"
      />
    </div>
  );
}

function NativeSelect({
  label, name, value, onChange, children, required = false,
}: {
  label: string; name: string; value: string; onChange: (v: string) => void;
  children: React.ReactNode; required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name} className="text-sm font-semibold text-foreground">
        {label}{required && <span className="text-primary ml-0.5">*</span>}
      </Label>
      <select
        id={name} name={name} value={value} required={required}
        onChange={(e) => onChange(e.target.value)}
        className="flex h-11 w-full rounded-xl border border-border/60 bg-card px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary/50 transition-colors"
      >
        {children}
      </select>
    </div>
  );
}

// ── step progress indicator ───────────────────────────────────

function StepIndicator({
  steps, current,
}: {
  steps: { label: string; icon: React.ElementType }[];
  current: number;
}) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => {
        const num = i + 1;
        const done = num < current;
        const active = num === current;
        const Icon = s.icon;
        return (
          <div key={num} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'h-9 w-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-sm',
                  done
                    ? 'bg-primary border-primary text-primary-foreground'
                    : active
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-muted border-border text-muted-foreground',
                )}
              >
                {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <span
                className={cn(
                  'text-[10px] font-semibold tracking-wide whitespace-nowrap',
                  active ? 'text-primary' : done ? 'text-foreground/70' : 'text-muted-foreground',
                )}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 flex-1 mx-2 mb-5 rounded-full transition-all duration-300',
                  done ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── funding path panel card ───────────────────────────────────

const PATHS = [
  {
    key: 'fund_and_grow',
    label: 'Path A — Fund & Grow',
    shortLabel: 'Fund & Grow',
    icon: TrendingUp,
    color: 'border-emerald-200 bg-emerald-500/5',
    activeColor: 'border-emerald-400 ring-2 ring-emerald-200',
    iconColor: 'text-emerald-600 bg-emerald-500/10',
    badgeColor: 'bg-emerald-500/15 text-emerald-700',
    bullets: [
      'Returns ploughed back on milestone hit',
      'No equity taken',
      'Builder retains full ownership',
    ],
  },
  {
    key: 'income_share',
    label: 'Path B — Income Share',
    shortLabel: 'Income Share',
    icon: Zap,
    color: 'border-blue-200 bg-blue-500/5',
    activeColor: 'border-blue-400 ring-2 ring-blue-200',
    iconColor: 'text-blue-600 bg-blue-500/10',
    badgeColor: 'bg-blue-500/15 text-blue-700',
    bullets: [
      '3–5% of future income shared',
      'Capped at 1.5× the funded amount',
      'Time-bounded, then it ends',
    ],
  },
  {
    key: 'first_refusal',
    label: 'Path C — First Refusal',
    shortLabel: 'First Refusal',
    icon: ShieldCheck,
    color: 'border-amber-200 bg-amber-500/5',
    activeColor: 'border-amber-400 ring-2 ring-amber-200',
    iconColor: 'text-amber-600 bg-amber-500/10',
    badgeColor: 'bg-amber-500/15 text-amber-700',
    bullets: [
      'Funder gets first-look rights',
      'No obligation to participate',
      'Maximum upside, no pressure',
    ],
  },
];

function BuilderRightPanel({ selectedPath }: { selectedPath: string }) {
  return (
    <div className="space-y-6">
      {/* Benefits */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="font-display text-lg text-foreground">What you get</h3>
        <div className="space-y-3">
          {[
            { icon: DollarSign, text: 'Up to $5,000 in non-dilutive funding' },
            { icon: Globe, text: 'Visibility to our global funder network' },
            { icon: BarChart3, text: 'Mentorship & milestone tracking' },
            { icon: Heart, text: 'Community of builders across Africa' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-start gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Funding paths */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
          Funding paths
        </p>
        {PATHS.map((path) => {
          const active = selectedPath === path.key;
          const Icon = path.icon;
          return (
            <div
              key={path.key}
              className={cn(
                'rounded-xl border p-4 space-y-2.5 transition-all duration-200',
                active ? path.activeColor : path.color,
              )}
            >
              <div className="flex items-center gap-2.5">
                <div className={cn('h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0', path.iconColor)}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">{path.label}</p>
                {active && (
                  <span className={cn('ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full', path.badgeColor)}>
                    Selected
                  </span>
                )}
              </div>
              <ul className="space-y-1 pl-1">
                {path.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-xs text-foreground/70">
                    <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FunderRightPanel() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="font-display text-lg text-foreground">How it works</h3>
        <div className="space-y-4">
          {[
            { n: '1', title: 'Submit your interest', desc: 'Tell us who you are and what you\'re looking to back.' },
            { n: '2', title: 'Get matched to builders', desc: 'We curate a list of vetted builders aligned with your focus.' },
            { n: '3', title: 'Fund with full transparency', desc: 'Choose a path, set your amount, and track progress directly.' },
          ].map(({ n, title, desc }) => (
            <div key={n} className="flex gap-3">
              <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0 shadow-glow text-xs font-bold text-primary-foreground">
                {n}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h3 className="font-semibold text-foreground">Why fund on Enoh</h3>
        {[
          { icon: Heart, text: 'Back people, not just ideas' },
          { icon: BarChart3, text: 'Full transparency on where funds go' },
          { icon: Globe, text: 'Direct impact across Africa' },
          { icon: ShieldCheck, text: 'Choose your risk level — three paths' },
        ].map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Icon className="h-3.5 w-3.5 text-primary" />
            </div>
            <p className="text-sm text-foreground/80">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── builder form — 3 steps ────────────────────────────────────

const BUILDER_STEPS = [
  { label: 'Basics', icon: User },
  { label: 'Project', icon: Building2 },
  { label: 'Profile', icon: Layers },
];

function BuilderApplyDesktop() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', country: '', linkedin_twitter: '',
    what_building: '', what_would_build: '', why_funding: '',
    sector: '', proof_of_work: '', monthly_income: '', funding_path: '',
  });

  const set = (key: keyof typeof form) => (v: string) => setForm((p) => ({ ...p, [key]: v }));

  const validateStep = () => {
    if (step === 1 && (!form.name || !form.email || !form.country)) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return false;
    }
    if (step === 2 && (!form.what_building || !form.what_would_build || !form.why_funding)) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return false;
    }
    return true;
  };

  const next = () => { if (validateStep()) setStep((s) => s + 1); };
  const back = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    const { error } = await supabase.from('builder_applications').insert([{
      name: form.name,
      email: form.email,
      country: form.country,
      what_building: form.what_building,
      what_would_build: form.what_would_build,
      why_funding: form.why_funding,
      linkedin_twitter: form.linkedin_twitter || null,
      sector: form.sector || null,
      proof_of_work: form.proof_of_work || null,
      monthly_income: form.monthly_income || null,
      funding_path: form.funding_path || null,
    }]);
    setLoading(false);
    if (error) {
      toast({ title: 'Submission failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Application submitted!', description: "We'll review and get back to you." });
      navigate('/d');
    }
  };

  const stepContent: Record<number, React.ReactNode> = {
    1: (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Tell us about yourself</h2>
          <p className="text-sm text-muted-foreground">Basic contact information so we can get in touch.</p>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" name="name" required value={form.name} onChange={set('name')} placeholder="Grace Okeke" />
          <Field label="Email" name="email" type="email" required value={form.email} onChange={set('email')} placeholder="grace@example.com" />
        </div>
        <Field label="Country" name="country" required value={form.country} onChange={set('country')} placeholder="Nigeria" />
        <Field label="LinkedIn / Twitter" name="linkedin_twitter" value={form.linkedin_twitter} onChange={set('linkedin_twitter')} placeholder="https://twitter.com/..." />
      </div>
    ),
    2: (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Your project</h2>
          <p className="text-sm text-muted-foreground">Help us understand what you're building and why funding matters.</p>
        </div>
        <Separator />
        <TextareaField
          label="What are you building?" name="what_building" required rows={4}
          placeholder="Describe your project or product clearly — what it does, who it's for, and what stage it's at."
          value={form.what_building} onChange={set('what_building')}
        />
        <TextareaField
          label="What would you build with funding?" name="what_would_build" required rows={4}
          placeholder="Walk us through your roadmap. What gets unlocked with this capital?"
          value={form.what_would_build} onChange={set('what_would_build')}
        />
        <TextareaField
          label="Why do you need funding?" name="why_funding" required rows={4}
          placeholder="What's the main bottleneck right now? What can't you do without capital?"
          value={form.why_funding} onChange={set('why_funding')}
        />
      </div>
    ),
    3: (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Profile & funding preference</h2>
          <p className="text-sm text-muted-foreground">Optional details that help funders discover and evaluate you.</p>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <NativeSelect label="Sector" name="sector" value={form.sector} onChange={set('sector')}>
            <option value="">Select a sector</option>
            {['Fintech','Healthtech','Edtech','Agritech','E-commerce','Logistics','Clean Energy','Creative Economy','SaaS','Other'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </NativeSelect>
          <Field label="Current Monthly Income" name="monthly_income" value={form.monthly_income} onChange={set('monthly_income')} placeholder="e.g. $500, ₦200,000" />
        </div>
        <TextareaField
          label="Proof of Work" name="proof_of_work" rows={3}
          placeholder="Links to portfolio, GitHub, live demos, press mentions, anything that shows momentum."
          value={form.proof_of_work} onChange={set('proof_of_work')}
        />
        <NativeSelect label="Preferred Funding Path" name="funding_path" value={form.funding_path} onChange={set('funding_path')}>
          <option value="">No preference — show me all</option>
          <option value="fund_and_grow">Path A — Fund & Grow</option>
          <option value="income_share">Path B — Income Share (3–5%, capped 1.5×)</option>
          <option value="first_refusal">Path C — First Right of Refusal</option>
        </NativeSelect>
      </div>
    ),
  };

  return (
    <ApplyShell
      icon={<Rocket className="h-5 w-5 text-primary-foreground" />}
      title="Get Funded"
      subtitle="Talent-first funding. No equity. No debt."
      rightPanel={<BuilderRightPanel selectedPath={form.funding_path} />}
    >
      {/* Step indicator */}
      <StepIndicator steps={BUILDER_STEPS} current={step} />

      {/* Step content */}
      <div className="mt-8">{stepContent[step]}</div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 mt-6 border-t border-border">
        <Button
          variant="ghost"
          onClick={back}
          disabled={step === 1}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <span className="text-xs text-muted-foreground">Step {step} of {BUILDER_STEPS.length}</span>
        {step < BUILDER_STEPS.length ? (
          <Button onClick={next} className="gap-2 gradient-primary shadow-glow">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={loading} className="gap-2 gradient-primary shadow-glow min-w-[160px]">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
            {loading ? 'Submitting…' : 'Submit Application'}
          </Button>
        )}
      </div>
    </ApplyShell>
  );
}

// ── funder form — 2 steps ─────────────────────────────────────

const FUNDER_STEPS = [
  { label: 'About You', icon: User },
  { label: 'Your Interest', icon: Heart },
];

function FunderApplyDesktop() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [openToCall, setOpenToCall] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', linkedin: '', amount_interested: '1000', why_interested: '',
  });

  const set = (key: keyof typeof form) => (v: string) => setForm((p) => ({ ...p, [key]: v }));

  const validateStep = () => {
    if (step === 1 && (!form.name || !form.email || !form.amount_interested)) {
      toast({ title: 'Please fill in all required fields', variant: 'destructive' });
      return false;
    }
    if (step === 2 && !form.why_interested) {
      toast({ title: 'Please tell us why you want to fund builders', variant: 'destructive' });
      return false;
    }
    return true;
  };

  const next = () => { if (validateStep()) setStep((s) => s + 1); };
  const back = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    const { error } = await supabase.from('funder_applications').insert([{
      name: form.name,
      email: form.email,
      linkedin: form.linkedin || null,
      amount_interested: parseInt(form.amount_interested) || 1000,
      why_interested: form.why_interested,
      open_to_call: openToCall,
    }]);
    setLoading(false);
    if (error) {
      toast({ title: 'Submission failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Welcome aboard!', description: "We'll connect you with builders soon." });
      navigate('/d');
    }
  };

  const stepContent: Record<number, React.ReactNode> = {
    1: (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">About you</h2>
          <p className="text-sm text-muted-foreground">Tell us who you are so we can make the right match.</p>
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" name="name" required value={form.name} onChange={set('name')} placeholder="John Ade" />
          <Field label="Email" name="email" type="email" required value={form.email} onChange={set('email')} placeholder="john@example.com" />
        </div>
        <Field label="LinkedIn Profile" name="linkedin" value={form.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/..." />
        <div className="space-y-1.5">
          <Label htmlFor="amount_interested" className="text-sm font-semibold">
            How much would you like to contribute? (USD)<span className="text-primary ml-0.5">*</span>
          </Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">$</span>
            <Input
              id="amount_interested" name="amount_interested" type="number" required
              min={1000} step={500} placeholder="1000"
              value={form.amount_interested} onChange={(e) => set('amount_interested')(e.target.value)}
              className="pl-8 h-11 bg-card border-border/60"
            />
          </div>
          <p className="text-xs text-muted-foreground">Minimum $1,000</p>
        </div>
      </div>
    ),
    2: (
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Your interest</h2>
          <p className="text-sm text-muted-foreground">Help us understand your motivation and how best to work with you.</p>
        </div>
        <Separator />
        <TextareaField
          label="Why do you want to fund builders?" name="why_interested" required rows={5}
          placeholder="What draws you to supporting talent? Any specific sectors, regions, or stage of builder you're most excited about?"
          value={form.why_interested} onChange={set('why_interested')}
        />
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
          <Checkbox
            id="open_to_call" checked={openToCall}
            onCheckedChange={(c) => setOpenToCall(!!c)}
            className="mt-0.5"
          />
          <div>
            <Label htmlFor="open_to_call" className="text-sm font-semibold cursor-pointer">
              I'm open to a quick intro call
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              A 15-minute call helps us match you better with the right builders.
            </p>
          </div>
        </div>
      </div>
    ),
  };

  return (
    <ApplyShell
      icon={<DollarSign className="h-5 w-5 text-primary-foreground" />}
      title="Become a Funder"
      subtitle="Back exceptional builders across Africa."
      rightPanel={<FunderRightPanel />}
    >
      <StepIndicator steps={FUNDER_STEPS} current={step} />

      <div className="mt-8">{stepContent[step]}</div>

      <div className="flex items-center justify-between pt-6 mt-6 border-t border-border">
        <Button variant="ghost" onClick={back} disabled={step === 1} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <span className="text-xs text-muted-foreground">Step {step} of {FUNDER_STEPS.length}</span>
        {step < FUNDER_STEPS.length ? (
          <Button onClick={next} className="gap-2 gradient-primary shadow-glow">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={loading} className="gap-2 gradient-primary shadow-glow min-w-[140px]">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
            {loading ? 'Submitting…' : 'Join as Funder'}
          </Button>
        )}
      </div>
    </ApplyShell>
  );
}

// ── two-column shell ──────────────────────────────────────────

function ApplyShell({
  icon, title, subtitle, rightPanel, children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  rightPanel: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full overflow-hidden">
      {/* Left — scrollable form */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-8 py-8 space-y-8">
          {/* Page header */}
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl gradient-primary flex items-center justify-center shadow-glow flex-shrink-0">
              {icon}
            </div>
            <div>
              <h1 className="text-2xl font-display text-foreground">{title}</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
            </div>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-0">
            {children}
          </div>
        </div>
      </div>

      {/* Right — sticky info panel */}
      <aside className="w-80 flex-shrink-0 border-l border-border overflow-y-auto">
        <div className="p-6 sticky top-0">
          {rightPanel}
        </div>
      </aside>
    </div>
  );
}

// ── entry point ───────────────────────────────────────────────

export default function DesktopApply() {
  const { isBuilder } = useUserRole();
  return isBuilder ? <BuilderApplyDesktop /> : <FunderApplyDesktop />;
}
