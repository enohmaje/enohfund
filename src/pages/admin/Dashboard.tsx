import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Users, Wallet, Clock, TrendingUp } from "lucide-react";

interface Stats {
  totalBuilders: number;
  totalFunders: number;
  pendingBuilders: number;
  pendingFunders: number;
  totalPotentialFunding: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalBuilders: 0,
    totalFunders: 0,
    pendingBuilders: 0,
    pendingFunders: 0,
    totalPotentialFunding: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [
      { count: totalBuilders },
      { count: totalFunders },
      { count: pendingBuilders },
      { count: pendingFunders },
      { data: funderAmounts },
    ] = await Promise.all([
      supabase.from("builder_applications").select("*", { count: "exact", head: true }),
      supabase.from("funder_applications").select("*", { count: "exact", head: true }),
      supabase.from("builder_applications").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("funder_applications").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("funder_applications").select("amount_interested"),
    ]);

    const totalPotentialFunding = funderAmounts?.reduce((sum, f) => sum + (f.amount_interested || 0), 0) || 0;

    setStats({
      totalBuilders: totalBuilders || 0,
      totalFunders: totalFunders || 0,
      pendingBuilders: pendingBuilders || 0,
      pendingFunders: pendingFunders || 0,
      totalPotentialFunding,
    });
    setLoading(false);
  };

  const statCards = [
    {
      title: "Builder Applications",
      value: stats.totalBuilders,
      subtitle: `${stats.pendingBuilders} pending review`,
      icon: Users,
    },
    {
      title: "Funder Applications",
      value: stats.totalFunders,
      subtitle: `${stats.pendingFunders} pending review`,
      icon: Wallet,
    },
    {
      title: "Potential Funding",
      value: `$${stats.totalPotentialFunding.toLocaleString()}`,
      subtitle: "From interested funders",
      icon: TrendingUp,
    },
    {
      title: "Pending Actions",
      value: stats.pendingBuilders + stats.pendingFunders,
      subtitle: "Applications to review",
      icon: Clock,
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-serif text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of Enoh Fund applications
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {loading ? "..." : stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.subtitle}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
