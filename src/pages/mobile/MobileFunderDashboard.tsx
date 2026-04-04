import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { ArrowLeft, DollarSign, Users, TrendingUp, ChevronRight, MapPin, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface Commitment {
  id: string;
  amount: number;
  funding_path: string;
  status: string;
  created_at: string;
  builder_application_id: string;
}

interface BuilderInfo {
  id: string;
  name: string;
  sector: string | null;
  country: string;
  score: number | null;
  what_building: string;
}

interface BuilderUpdate {
  id: string;
  title: string;
  created_at: string;
  builder_application_id: string;
}

const PATH_LABELS: Record<string, string> = {
  fund_and_grow: 'Path A — Fund & Grow',
  income_share: 'Path B — Income Share',
  first_refusal: 'Path C — First Refusal',
};

export default function MobileFunderDashboard() {
  const { user } = useAuth();
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [builders, setBuilders] = useState<Record<string, BuilderInfo>>({});
  const [recentUpdates, setRecentUpdates] = useState<BuilderUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    loadData();
  }, [user]);

  const loadData = async () => {
    const { data: cmts } = await supabase
      .from('funding_commitments')
      .select('*')
      .eq('funder_user_id', user!.id)
      .order('created_at', { ascending: false });

    const commitmentList = cmts || [];
    setCommitments(commitmentList);

    if (commitmentList.length > 0) {
      const builderIds = [...new Set(commitmentList.map(c => c.builder_application_id))];

      const [{ data: blds }, { data: updates }] = await Promise.all([
        supabase.from('builder_applications').select('id, name, sector, country, score, what_building').in('id', builderIds),
        supabase.from('builder_updates').select('id, title, created_at, builder_application_id').in('builder_application_id', builderIds).order('created_at', { ascending: false }).limit(10),
      ]);

      const builderMap: Record<string, BuilderInfo> = {};
      (blds || []).forEach(b => { builderMap[b.id] = b; });
      setBuilders(builderMap);
      setRecentUpdates(updates || []);
    }
    setLoading(false);
  };

  const totalFunded = commitments.reduce((s, c) => s + c.amount, 0);
  const uniqueBuilders = new Set(commitments.map(c => c.builder_application_id)).size;
  const avgPerBuilder = uniqueBuilders > 0 ? Math.round(totalFunded / uniqueBuilders) : 0;

  if (!user) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <p className="text-muted-foreground">Sign in to view your portfolio</p>
        <Link to="/m/auth" className="text-sm font-bold text-primary">Sign in →</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="px-4 py-16 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="pb-8 animate-fade-in">
      <div className="px-4 pt-4 pb-2">
        <Link to="/m" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </div>

      <div className="px-4 py-4 space-y-5">
        <h1 className="text-2xl font-display text-foreground">Your Portfolio</h1>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: DollarSign, value: `$${totalFunded.toLocaleString()}`, label: 'Total Funded' },
            { icon: Users, value: String(uniqueBuilders), label: 'Builders' },
            { icon: TrendingUp, value: `$${avgPerBuilder.toLocaleString()}`, label: 'Avg / Builder' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-3.5 text-center">
              <s.icon className="h-4 w-4 text-primary mx-auto mb-1.5" />
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Commitments */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Your Commitments</h2>
          {commitments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-2">
              <p className="text-sm text-muted-foreground">No commitments yet</p>
              <Link to="/m/builders" className="text-sm font-bold text-primary">Browse builders →</Link>
            </div>
          ) : (
            commitments.map(c => {
              const b = builders[c.builder_application_id];
              return (
                <Link
                  key={c.id}
                  to={`/m/builders/${c.builder_application_id}`}
                  className="block rounded-2xl border border-border bg-card p-4 press lift"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-glow">
                        <span className="text-xs font-bold text-primary-foreground">
                          {b ? b.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '??'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{b?.name || 'Builder'}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {b?.sector && <span className="text-[10px] text-muted-foreground">{b.sector}</span>}
                          {b && <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{b.country}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-foreground">${c.amount.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">{format(new Date(c.created_at), 'MMM d')}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                      {PATH_LABELS[c.funding_path] || c.funding_path}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      c.status === 'committed' ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      {c.status}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>

        {/* Builder Progress */}
        {recentUpdates.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Builder Progress</h2>
            {recentUpdates.map(u => {
              const b = builders[u.builder_application_id];
              return (
                <Link
                  key={u.id}
                  to={`/m/builders/${u.builder_application_id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 press"
                >
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-primary">
                      {b ? b.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '??'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{u.title}</p>
                    <p className="text-[10px] text-muted-foreground">{b?.name} · {format(new Date(u.created_at), 'MMM d')}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
