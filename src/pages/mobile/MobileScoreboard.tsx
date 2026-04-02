import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Trophy, Target, Briefcase, Users, ArrowRight, Medal, Flame } from 'lucide-react';

interface ScoredBuilder {
  id: string;
  name: string;
  country: string;
  what_building: string;
  sector: string | null;
  score: number;
  proof_of_work: string | null;
}

export default function MobileScoreboard() {
  const [builders, setBuilders] = useState<ScoredBuilder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('builder_applications')
      .select('id, name, country, what_building, sector, score, proof_of_work')
      .eq('status', 'approved')
      .order('score', { ascending: false })
      .then(({ data }) => {
        setBuilders(data || []);
        setLoading(false);
      });
  }, []);

  const getRankStyle = (index: number) => {
    if (index === 0) return 'border-amber-400/50 bg-amber-500/5';
    if (index === 1) return 'border-gray-400/40 bg-gray-400/5';
    if (index === 2) return 'border-orange-400/40 bg-orange-400/5';
    return 'border-border bg-card';
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return <Medal className="h-5 w-5 text-amber-500" />;
    if (index === 1) return <Medal className="h-5 w-5 text-gray-400" />;
    if (index === 2) return <Medal className="h-5 w-5 text-orange-400" />;
    return <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 70) return 'text-amber-600 dark:text-amber-400';
    return 'text-muted-foreground';
  };

  return (
    <div className="px-4 py-5 space-y-5">
      <div className="animate-fade-in">
        <div className="flex items-center gap-2 mb-1">
          <Trophy className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-display text-foreground">Scoreboard</h1>
        </div>
        <p className="text-sm text-muted-foreground">Builders ranked by proof of work, milestones & engagement</p>
      </div>

      {/* Score criteria */}
      <div className="flex gap-2 overflow-x-auto pb-1 animate-slide-up">
        {[
          { icon: Briefcase, label: 'Proof of Work' },
          { icon: Target, label: 'Milestones' },
          { icon: Users, label: 'Engagement' },
          { icon: Flame, label: 'Momentum' },
        ].map((c) => (
          <div key={c.label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border shrink-0">
            <c.icon className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">{c.label}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : builders.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">No ranked builders yet</div>
      ) : (
        <div className="space-y-3">
          {builders.map((builder, i) => (
            <Link
              key={builder.id}
              to={`/m/builders/${builder.id}`}
              className={`block rounded-2xl border p-4 press lift animate-slide-up ${getRankStyle(i)}`}
              style={{ animationDelay: `${0.04 * i}s` }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 bg-muted/50">
                  {getRankIcon(i)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground text-sm truncate">{builder.name}</p>
                    <span className={`text-lg font-bold tabular-nums ${getScoreColor(builder.score)}`}>
                      {builder.score}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{builder.what_building}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-muted-foreground">{builder.country}</span>
                    {builder.sector && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {builder.sector}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {/* Score bar */}
              <div className="mt-2.5 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full gradient-primary transition-all duration-700"
                  style={{ width: `${builder.score}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
