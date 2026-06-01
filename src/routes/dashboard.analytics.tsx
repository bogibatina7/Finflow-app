import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useFinance, fmt } from "@/lib/finance-store";
import { format, parseISO, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths, subWeeks, subYears, isWithinInterval } from "date-fns";
import { sr } from "date-fns/locale";

export const Route = createFileRoute("/dashboard/analytics")({ component: AnalyticsPage });

const COLORS = ["oklch(0.72 0.2 268)", "oklch(0.72 0.18 158)", "oklch(0.78 0.18 295)", "oklch(0.82 0.16 75)", "oklch(0.7 0.2 25)", "oklch(0.65 0.15 200)"];

const RANGE_LABELS = { weekly: "Nedeljno", monthly: "Mesečno", yearly: "Godišnje" } as const;

function AnalyticsPage() {
  const { transactions, profile } = useFinance();
  const [range, setRange] = useState<"weekly" | "monthly" | "yearly">("monthly");

  const series = useMemo(() => {
    const now = new Date();
    const buckets: { name: string; income: number; expense: number }[] = [];
    const count = range === "weekly" ? 8 : range === "monthly" ? 6 : 3;
    for (let i = count - 1; i >= 0; i--) {
      let start: Date, end: Date, label: string;
      if (range === "weekly") {
        const d = subWeeks(now, i);
        start = startOfWeek(d); end = endOfWeek(d); label = `N${format(d, "w")}`;
      } else if (range === "monthly") {
        const d = subMonths(now, i); start = startOfMonth(d); end = endOfMonth(d); label = format(d, "LLL", { locale: sr });
      } else {
        const d = subYears(now, i);
        start = new Date(d.getFullYear(), 0, 1); end = new Date(d.getFullYear(), 11, 31); label = format(d, "yyyy");
      }
      const inc = transactions.filter((t) => t.type === "income" && isWithinInterval(parseISO(t.date), { start, end })).reduce((s, t) => s + t.amount, 0);
      const exp = transactions.filter((t) => t.type === "expense" && isWithinInterval(parseISO(t.date), { start, end })).reduce((s, t) => s + t.amount, 0);
      buckets.push({ name: label, income: inc, expense: exp });
    }
    return buckets;
  }, [transactions, range]);

  const byCat = useMemo(() => {
    const map = new Map<string, number>();
    transactions.filter((t) => t.type === "expense").forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const savingsTrend = series.map((s) => ({ name: s.name, savings: s.income - s.expense }));

  return (
    <DashboardLayout title="Analitika">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Trendovi potrošnje, raspodele i obrasci kroz vreme.</p>
        <div className="flex gap-1 rounded-lg border border-border bg-muted p-1">
          {(["weekly", "monthly", "yearly"] as const).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${range === r ? "bg-background shadow-card" : "text-muted-foreground"}`}>{RANGE_LABELS[r]}</button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Prihodi vs troškovi">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={series} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="a1" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="oklch(0.72 0.18 158)" stopOpacity={0.4} /><stop offset="100%" stopColor="oklch(0.72 0.18 158)" stopOpacity={0} /></linearGradient>
                <linearGradient id="a2" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="oklch(0.72 0.2 268)" stopOpacity={0.4} /><stop offset="100%" stopColor="oklch(0.72 0.2 268)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <Tooltip content={<TT currency={profile.currency} />} />
              <Area type="monotone" dataKey="income" name="Prihodi" stroke="oklch(0.72 0.18 158)" strokeWidth={2} fill="url(#a1)" />
              <Area type="monotone" dataKey="expense" name="Troškovi" stroke="oklch(0.72 0.2 268)" strokeWidth={2} fill="url(#a2)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Potrošnja po kategoriji">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3} stroke="none">
                {byCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<TT currency={profile.currency} />} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Trend uštede">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={savingsTrend} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <Tooltip content={<TT currency={profile.currency} />} />
              <Line type="monotone" dataKey="savings" name="Ušteda" stroke="oklch(0.72 0.2 268)" strokeWidth={3} dot={{ fill: "oklch(0.72 0.2 268)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Najveće kategorije">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCat.slice(0, 6)} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<TT currency={profile.currency} />} />
              <Bar dataKey="value" name="Iznos" radius={[0, 6, 6, 0]}>
                {byCat.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { l: "Prosečni mesečni prihod", v: series.reduce((s, x) => s + x.income, 0) / Math.max(1, series.length) },
          { l: "Prosečni mesečni trošak", v: series.reduce((s, x) => s + x.expense, 0) / Math.max(1, series.length) },
          { l: "Prosečna ušteda", v: savingsTrend.reduce((s, x) => s + x.savings, 0) / Math.max(1, savingsTrend.length) },
          { l: "Praćenih kategorija", v: byCat.length, isCount: true },
        ].map((s) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            <div className="mt-2 text-2xl font-semibold">{s.isCount ? Math.round(s.v) : fmt(Math.round(s.v), profile.currency)}</div>
          </motion.div>
        ))}
      </div>
    </DashboardLayout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border/60 bg-card p-6 shadow-card">
      <div className="mb-4 text-sm font-semibold">{title}</div>
      {children}
    </motion.div>
  );
}

function TT({ active, payload, label, currency = "RSD" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover/95 p-3 shadow-elegant backdrop-blur">
      {label && <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} /><span>{p.name}</span></span>
          <span className="font-semibold">{fmt(Math.round(p.value), currency)}</span>
        </div>
      ))}
    </div>
  );
}
