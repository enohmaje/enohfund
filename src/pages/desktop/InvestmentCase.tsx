import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, Trash2, Save, Calculator, Target, Wallet, TrendingUp, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

type RevenueLine = { id: string; name: string; units: number; price: number; evidence: string };
type BudgetLine = { id: string; category: string; amount: number; outcome: string };
type Milestone = { id: string; name: string; metric: string; due: string };
const uid = () => Math.random().toString(36).slice(2, 10);
const money = (n: number, currency: string) => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);

export default function InvestmentCase() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [caseId, setCaseId] = useState<string | null>(null);
  const [title, setTitle] = useState('My investment case');
  const [company, setCompany] = useState('');
  const [currency, setCurrency] = useState('NGN');
  const [ask, setAsk] = useState(10000000);
  const [target, setTarget] = useState(50000000);
  const [months, setMonths] = useState(12);
  const [revenue, setRevenue] = useState<RevenueLine[]>([{ id: uid(), name: '', units: 0, price: 0, evidence: '' }]);
  const [budget, setBudget] = useState<BudgetLine[]>([
    { id: uid(), category: 'Product and technology', amount: 0, outcome: '' },
    { id: uid(), category: 'Sales and distribution', amount: 0, outcome: '' },
    { id: uid(), category: 'People and operations', amount: 0, outcome: '' },
    { id: uid(), category: 'Working capital', amount: 0, outcome: '' },
  ]);
  const [milestones, setMilestones] = useState<Milestone[]>([{ id: uid(), name: '', metric: '', due: '' }]);
  const [evidence, setEvidence] = useState('');
  const [risks, setRisks] = useState('');
  const [offerType, setOfferType] = useState('equity');
  const [offerDetails, setOfferDetails] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (supabase as any).from('investment_cases').select('*').eq('user_id', user.id).order('updated_at', { ascending: false }).limit(1).maybeSingle().then(({ data, error }: any) => {
      if (!active || error || !data) return;
      setCaseId(data.id); setTitle(data.title || 'My investment case'); setCompany(data.company_name || '');
      setCurrency(data.currency || 'NGN'); setAsk(Number(data.ask_amount) || 0); setTarget(Number(data.target_revenue) || 0); setMonths(data.timeline_months || 12);
      if (Array.isArray(data.revenue_drivers?.lines) && data.revenue_drivers.lines.length) setRevenue(data.revenue_drivers.lines);
      if (Array.isArray(data.use_of_funds) && data.use_of_funds.length) setBudget(data.use_of_funds);
      if (Array.isArray(data.milestones) && data.milestones.length) setMilestones(data.milestones);
      if (Array.isArray(data.evidence)) setEvidence(data.evidence.map((x: any) => typeof x === 'string' ? x : x.note || '').join('\n'));
      setRisks(data.assumptions?.risks || ''); setOfferType(data.investor_offer?.type || 'equity'); setOfferDetails(data.investor_offer?.details || '');
    });
    return () => { active = false; };
  }, [user]);

  const projectedRevenue = useMemo(() => revenue.reduce((sum, row) => sum + Math.max(0, Number(row.units) || 0) * Math.max(0, Number(row.price) || 0), 0), [revenue]);
  const budgetTotal = useMemo(() => budget.reduce((sum, row) => sum + Math.max(0, Number(row.amount) || 0), 0), [budget]);
  const budgetGap = ask - budgetTotal;
  const revenueMultiple = ask > 0 ? projectedRevenue / ask : 0;
  const targetProgress = target > 0 ? Math.min(100, projectedRevenue / target * 100) : 0;

  const save = async () => {
    if (!user) { toast({ title: 'Please sign in to save your case', variant: 'destructive' }); return; }
    if (!title.trim() || ask <= 0 || target < 0) { toast({ title: 'Add a title and a valid funding ask', variant: 'destructive' }); return; }
    setSaving(true);
    const payload = {
      user_id: user.id, title, company_name: company, currency, ask_amount: ask, target_revenue: target,
      timeline_months: months, use_of_funds: budget, revenue_drivers: { lines: revenue },
      milestones, evidence: evidence.split('\n').map(s => s.trim()).filter(Boolean).map(note => ({ note })),
      investor_offer: { type: offerType, details: offerDetails },
      assumptions: { risks, projection_is_founder_estimate: true }, status: 'draft', updated_at: new Date().toISOString(),
    };
    const query = (supabase as any).from('investment_cases');
    const result = caseId ? await query.update(payload).eq('id', caseId).eq('user_id', user.id).select('id').single() : await query.insert(payload).select('id').single();
    setSaving(false);
    if (result.error) { toast({ title: 'Could not save investment case', description: result.error.message, variant: 'destructive' }); return; }
    setCaseId(result.data.id);
    toast({ title: 'Investment case saved' });
  };

  const updateRevenue = (id: string, patch: Partial<RevenueLine>) => setRevenue(rows => rows.map(row => row.id === id ? { ...row, ...patch } : row));
  const updateBudget = (id: string, patch: Partial<BudgetLine>) => setBudget(rows => rows.map(row => row.id === id ? { ...row, ...patch } : row));
  const updateMilestone = (id: string, patch: Partial<Milestone>) => setMilestones(rows => rows.map(row => row.id === id ? { ...row, ...patch } : row));

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/d" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
            <div className="flex items-center gap-3"><div className="rounded-xl bg-primary/10 p-2.5"><Calculator className="h-6 w-6 text-primary" /></div><div><h1 className="text-2xl font-bold tracking-tight">Investment case builder</h1><p className="text-sm text-muted-foreground">Turn a funding ask into a measurable, evidence-backed plan.</p></div></div>
          </div>
          <Button onClick={save} disabled={saving} className="gap-2"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save case'}</Button>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          <strong>Founder estimate, not a promise.</strong> Revenue projections are not investor returns. Label every assumption, attach evidence, and show downside scenarios before sharing this case.
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Funding requested</p><p className="mt-2 text-2xl font-bold">{money(ask, currency)}</p><p className="text-xs text-muted-foreground mt-1">Capital to deploy</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Modelled revenue</p><p className="mt-2 text-2xl font-bold">{money(projectedRevenue, currency)}</p><p className="text-xs text-muted-foreground mt-1">Calculated from your drivers</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Revenue / funding multiple</p><p className="mt-2 text-2xl font-bold">{revenueMultiple.toFixed(2)}×</p><p className="text-xs text-muted-foreground mt-1">Not ROI or investor return</p></CardContent></Card>
          <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Use-of-funds allocation</p><p className="mt-2 text-2xl font-bold">{money(budgetTotal, currency)}</p><p className="text-xs text-muted-foreground mt-1">{budgetGap >= 0 ? money(budgetGap, currency) + ' unallocated' : money(Math.abs(budgetGap), currency) + ' over ask'}</p></CardContent></Card>
        </div>

        <Card><CardHeader><CardTitle>1. The ask and the outcome</CardTitle><CardDescription>State what capital unlocks, over what period, and for which business.</CardDescription></CardHeader><CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2"><Label>Case title</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
          <div className="space-y-2"><Label>Company / project</Label><Input value={company} onChange={e => setCompany(e.target.value)} placeholder="Company name" /></div>
          <div className="space-y-2"><Label>Funding ask ({currency})</Label><Input type="number" min="0" value={ask} onChange={e => setAsk(Number(e.target.value))} /></div>
          <div className="space-y-2"><Label>Target revenue ({currency})</Label><Input type="number" min="0" value={target} onChange={e => setTarget(Number(e.target.value))} /></div>
          <div className="space-y-2"><Label>Timeline (months)</Label><Input type="number" min="1" value={months} onChange={e => setMonths(Math.max(1, Number(e.target.value)))} /></div>
          <div className="space-y-2"><Label>Currency</Label><Select value={currency} onValueChange={setCurrency}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="NGN">NGN — Naira</SelectItem><SelectItem value="USD">USD — US Dollar</SelectItem><SelectItem value="GBP">GBP — Pound</SelectItem><SelectItem value="EUR">EUR — Euro</SelectItem></SelectContent></Select></div>
        </CardContent></Card>

        <Card><CardHeader><div className="flex items-center justify-between gap-2"><div><CardTitle>2. Revenue model</CardTitle><CardDescription>Bottom-up calculation: paying units × realised price. Add evidence for each driver.</CardDescription></div><Badge variant="outline">Calculated live</Badge></div></CardHeader><CardContent className="space-y-4">
          {revenue.map(row => <div key={row.id} className="grid gap-3 rounded-xl border p-3 md:grid-cols-[1.2fr_.7fr_.7fr_1.1fr_auto] md:items-end">
            <div className="space-y-1"><Label>Revenue stream</Label><Input value={row.name} onChange={e => updateRevenue(row.id,{name:e.target.value})} placeholder="e.g. subscriptions" /></div>
            <div className="space-y-1"><Label>Paying units</Label><Input type="number" min="0" value={row.units} onChange={e => updateRevenue(row.id,{units:Number(e.target.value)})} /></div>
            <div className="space-y-1"><Label>Price per unit</Label><Input type="number" min="0" value={row.price} onChange={e => updateRevenue(row.id,{price:Number(e.target.value)})} /></div>
            <div className="space-y-1"><Label>Evidence / basis</Label><Input value={row.evidence} onChange={e => updateRevenue(row.id,{evidence:e.target.value})} placeholder="Pilot, signed LOI, benchmark…" /></div>
            <Button variant="ghost" size="icon" onClick={() => setRevenue(rows => rows.filter(x => x.id !== row.id))} aria-label="Remove revenue stream"><Trash2 className="h-4 w-4" /></Button>
            <p className="text-xs text-muted-foreground md:col-span-5">Projected revenue: <strong>{money(row.units * row.price, currency)}</strong></p>
          </div>)}
          <Button variant="outline" onClick={() => setRevenue(rows => [...rows,{id:uid(),name:'',units:0,price:0,evidence:''}])} className="gap-2"><Plus className="h-4 w-4" /> Add revenue stream</Button>
          <div className="rounded-xl bg-muted/50 p-4 flex flex-wrap justify-between gap-2"><span className="font-medium">Total modelled revenue</span><strong className="text-xl">{money(projectedRevenue,currency)}</strong></div>
          <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary transition-all" style={{width: targetProgress + '%'}} /></div>
          <p className="text-xs text-muted-foreground">{targetProgress.toFixed(1)}% of target modelled. The model only reaches the target when the entered drivers support it.</p>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>3. Use of funds</CardTitle><CardDescription>Every line should connect spending to a deliverable or measurable result.</CardDescription></CardHeader><CardContent className="space-y-3">
          {budget.map(row => <div key={row.id} className="grid gap-3 md:grid-cols-[1fr_.7fr_1.5fr_auto] md:items-end">
            <div className="space-y-1"><Label>Category</Label><Input value={row.category} onChange={e => updateBudget(row.id,{category:e.target.value})} /></div>
            <div className="space-y-1"><Label>Amount ({currency})</Label><Input type="number" min="0" value={row.amount} onChange={e => updateBudget(row.id,{amount:Number(e.target.value)})} /></div>
            <div className="space-y-1"><Label>What this spend unlocks</Label><Input value={row.outcome} onChange={e => updateBudget(row.id,{outcome:e.target.value})} placeholder="Specific deliverable / metric" /></div>
            <Button variant="ghost" size="icon" onClick={() => setBudget(rows => rows.filter(x => x.id !== row.id))} aria-label="Remove budget line"><Trash2 className="h-4 w-4" /></Button>
          </div>)}
          <Button variant="outline" onClick={() => setBudget(rows => [...rows,{id:uid(),category:'',amount:0,outcome:''}])} className="gap-2"><Plus className="h-4 w-4" /> Add budget line</Button>
          <div className="flex flex-wrap justify-between rounded-xl bg-muted/50 p-4"><span>Allocated: <strong>{money(budgetTotal,currency)}</strong></span><span>Funding ask: <strong>{money(ask,currency)}</strong></span><span className={budgetGap === 0 ? 'text-emerald-600' : 'text-amber-600'}>{budgetGap === 0 ? 'Fully allocated' : budgetGap > 0 ? money(budgetGap,currency)+' still to allocate' : money(-budgetGap,currency)+' over budget'}</span></div>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>4. Milestones and proof</CardTitle><CardDescription>What will exist at each stage, and how will an investor verify it?</CardDescription></CardHeader><CardContent className="space-y-4">
          {milestones.map(row => <div key={row.id} className="grid gap-3 md:grid-cols-[1fr_1fr_.7fr_auto] md:items-end">
            <div className="space-y-1"><Label>Milestone</Label><Input value={row.name} onChange={e => updateMilestone(row.id,{name:e.target.value})} placeholder="Launch paid pilot" /></div>
            <div className="space-y-1"><Label>Success metric</Label><Input value={row.metric} onChange={e => updateMilestone(row.id,{metric:e.target.value})} placeholder="e.g. 20 paying customers" /></div>
            <div className="space-y-1"><Label>Due date</Label><Input type="date" value={row.due} onChange={e => updateMilestone(row.id,{due:e.target.value})} /></div>
            <Button variant="ghost" size="icon" onClick={() => setMilestones(rows => rows.filter(x => x.id !== row.id))} aria-label="Remove milestone"><Trash2 className="h-4 w-4" /></Button>
          </div>)}
          <Button variant="outline" onClick={() => setMilestones(rows => [...rows,{id:uid(),name:'',metric:'',due:''}])} className="gap-2"><Plus className="h-4 w-4" /> Add milestone</Button>
          <div className="space-y-2"><Label>Existing evidence (one item per line)</Label><Textarea value={evidence} onChange={e => setEvidence(e.target.value)} rows={4} placeholder="Paid invoices, customer interviews, signed LOIs, pilot results, analytics, historical sales…" /></div>
          <div className="space-y-2"><Label>Key assumptions and risks</Label><Textarea value={risks} onChange={e => setRisks(e.target.value)} rows={3} placeholder="Conversion rate, churn, capacity, pricing, sales cycle, FX, regulatory risks…" /></div>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>5. What does the investor receive?</CardTitle><CardDescription>Separate the company's revenue target from the investor's contractual or equity return.</CardDescription></CardHeader><CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2"><Label>Proposed investment structure</Label><Select value={offerType} onValueChange={setOfferType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="equity">Equity</SelectItem><SelectItem value="convertible">Convertible instrument / SAFE</SelectItem><SelectItem value="revenue_share">Revenue share</SelectItem><SelectItem value="debt">Debt / repayment</SelectItem><SelectItem value="grant">Grant / non-dilutive</SelectItem><SelectItem value="strategic">Strategic partnership</SelectItem><SelectItem value="undecided">Not decided</SelectItem></SelectContent></Select></div>
          <div className="space-y-2"><Label>Proposed terms / return logic</Label><Textarea value={offerDetails} onChange={e => setOfferDetails(e.target.value)} rows={3} placeholder="Equity offered, valuation, repayment schedule, revenue share cap, conversion terms, or why non-dilutive…" /></div>
        </CardContent></Card>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-10"><p className="max-w-2xl text-xs text-muted-foreground">A complete case should reconcile the use-of-funds budget, monthly cash flow, gross margin, operating costs, customer acquisition cost, retention, downside case and investor-specific return. This first version captures the core ask, revenue drivers, milestones and evidence.</p><Button onClick={save} disabled={saving} size="lg" className="gap-2"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save investment case'}</Button></div>
      </div>
    </div>
  );
}
