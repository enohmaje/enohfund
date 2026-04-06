import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, Settings2, CheckCircle2 } from 'lucide-react';

const SECTORS = ['Fintech', 'Agritech', 'Healthtech', 'Edtech', 'E-commerce', 'Logistics', 'Clean Energy', 'AI / ML', 'Media & Entertainment', 'SaaS'];
const COUNTRIES = ['Nigeria', 'Kenya', 'South Africa', 'Ghana', 'Rwanda', 'Egypt', 'Tanzania', 'Uganda', 'Senegal', 'Ethiopia'];
const PATHS = [
  { value: 'path_a', label: 'Path A — Return + interest' },
  { value: 'path_b', label: 'Path B — Return only' },
  { value: 'path_c', label: 'Path C — Pay-it-forward' },
];

export default function MobileFunderOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sectors, setSectors] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [fundingPaths, setFundingPaths] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [existing, setExisting] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('funder_preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setSectors(data.sectors || []);
          setCountries(data.countries || []);
          setFundingPaths(data.funding_paths || []);
          setExisting(true);
        }
      });
  }, [user]);

  const toggle = (arr: string[], val: string, setter: (v: string[]) => void) => {
    setter(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);
  };

  const save = async () => {
    if (!user) return;
    setLoading(true);

    const payload = {
      user_id: user.id,
      sectors,
      countries,
      funding_paths: fundingPaths,
    };

    let error;
    if (existing) {
      ({ error } = await supabase.from('funder_preferences').update(payload).eq('user_id', user.id));
    } else {
      ({ error } = await supabase.from('funder_preferences').insert([payload]));
    }

    setLoading(false);
    if (error) {
      toast({ title: 'Error', description: 'Could not save preferences.', variant: 'destructive' });
    } else {
      toast({ title: 'Preferences saved! ✅', description: 'We\'ll match you with relevant builders.' });
      navigate('/m/builders');
    }
  };

  if (!user) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <p className="text-muted-foreground">Sign in to set your funder preferences</p>
        <Link to="/m/auth" className="text-sm font-bold text-primary">Sign in →</Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 space-y-6">
      <Link to="/m" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="rounded-2xl gradient-hero p-5 space-y-2.5 animate-fade-in shadow-card">
        <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
          <Settings2 className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-display text-primary-foreground">Investment Preferences</h1>
        <p className="text-sm text-primary-foreground/70">Tell us what you're looking for and we'll match you with the right builders.</p>
      </div>

      {/* Sectors */}
      <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Sectors you're interested in</p>
        <div className="flex flex-wrap gap-2">
          {SECTORS.map(s => (
            <button
              key={s}
              onClick={() => toggle(sectors, s, setSectors)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all press ${
                sectors.includes(s) ? 'gradient-primary text-primary-foreground border-transparent shadow-glow' : 'border-border text-muted-foreground bg-card'
              }`}
            >
              {sectors.includes(s) && <CheckCircle2 className="h-3 w-3 inline mr-1" />}
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Countries */}
      <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Countries you want to fund in</p>
        <div className="flex flex-wrap gap-2">
          {COUNTRIES.map(c => (
            <button
              key={c}
              onClick={() => toggle(countries, c, setCountries)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all press ${
                countries.includes(c) ? 'gradient-primary text-primary-foreground border-transparent shadow-glow' : 'border-border text-muted-foreground bg-card'
              }`}
            >
              {countries.includes(c) && <CheckCircle2 className="h-3 w-3 inline mr-1" />}
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Funding paths */}
      <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Preferred funding paths</p>
        <div className="space-y-2">
          {PATHS.map(p => (
            <label key={p.value} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 press cursor-pointer">
              <Checkbox
                checked={fundingPaths.includes(p.value)}
                onCheckedChange={() => toggle(fundingPaths, p.value, setFundingPaths)}
              />
              <span className="text-sm font-medium text-foreground">{p.label}</span>
            </label>
          ))}
        </div>
      </div>

      <Button
        onClick={save}
        disabled={loading}
        className="w-full h-12 rounded-xl font-semibold text-sm gradient-primary shadow-glow press animate-slide-up"
        style={{ animationDelay: '0.25s' }}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
        {existing ? 'Update Preferences' : 'Save Preferences'}
      </Button>
    </div>
  );
}
