import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  ArrowDownRight, ArrowUpRight, Wallet, TrendingUp, TrendingDown, PiggyBank, Plus, Sparkles, CreditCard, Banknote,
} from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ConnectCardDialog } from "@/components/connect-card-dialog";
import { Button } from "@/components/ui/button";
import { useFinance, fmt } from "@/lib/finance-store";
import { useMemo } from "react";
import { format, parseISO, startOfMonth, subMonths, isWithinInterval, endOfMonth } from "date-fns";
import { sr } from "date-fns/locale";
import { Counter } from "@/components/counter";

export const Route = createFileRoute("/dashboard/")({ component: DashboardPage });

const CHART_COLORS = ["oklch(0.72 0.2 268)", "oklch(0.72 0.18 158)", "oklch(0.78 0.18 295)", "oklch(0.82 0.16 75)", "oklch(0.7 0.2 25)", "oklch(0.65 0.15 200)"];

function DashboardPage() {
  const { transactions, profile, goals, card } = useFinance();

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = { start: startOfMonth(now), end: endOfMonth(now) };
    const lastMonth = { start: startOfMonth(subMonths(now, 1)), end: endOfMonth(subMonths(now, 1)) };
    const inRange = (d: string, r: { start: Date; end: Date }) =>
      isWithinInterval(parseISO(d), r);
    const sum = (filter: (t: typeof transactions[number]) => boolean) =>
      transactions.filter(filter).reduce((s, t) => s + t.amount, 0);

    const incomeNow = sum((t) => t.type === "income" && inRange(t.date, thisMonth));
    const expenseNow = sum((t) => t.type === "expense" && inRange(t.date, thisMonth));
    const incomePrev = sum((t) => t.type === "income" && inRange(t.date, lastMonth));
    const expensePrev = sum((t) => t.type === "expense" && inRange(t.date, lastMonth));
    const totalIncome = sum((t) => t.type === "income");
    const totalExpense = sum((t) => t.type === "expense");
    const balance = totalIncome - totalExpense;
    const savings = incomeNow - expenseNow;
    const savingsPrev = incomePrev - expensePrev;
    const pct = (a: number, b: number) => (b === 0 ? 0 : ((a - b) / Math.abs(b)) * 100);

    return {
      balance,
      incomeNow, expenseNow, savings,
      incomeChange: pct(incomeNow, incomePrev),
      expenseChange: pct(expenseNow, expensePrev),
      savingsChange: pct(savings, savingsPrev),
      balanceChange: pct(balance, balance - savings + savingsPrev),
    };
  }, [transactions]);

  const cashflow = useMemo(() => {
    const months: { name: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      const r = { start: startOfMonth(d), end: endOfMonth(d) };
      const inc = transactions.filter((t) => t.type === "income" && isWithinInterval(parseISO(t.date), r)).reduce((s, t) => s + t.amount, 0);
      const exp = transactions.filter((t) => t.type === "expense" && isWithinInterval(parseISO(t.date), r)).reduce((s, t) => s + t.amount, 0);
      months.push({ name: format(d, "LLL", { locale: sr }), income: inc, expense: exp });
    }
    return months;
  }, [transactions]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions.filter((t) => t.type === "expense").forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [transactions]);

  const recent = transactions.slice(0, 5);

  if (transactions.length === 0) {
    return (
      <DashboardLayout title="Pregled">
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-card p-8 shadow-card md:p-12"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -left-10 bottom-0 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/60 glass px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" /> Dobrodošli u FinFlow
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              Počnite tako što ćete <span className="text-gradient">povezati karticu</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground md:text-base">
              Poveži bankovnu karticu i FinFlow će automatski pratiti gde i na šta trošiš novac.
              Plaćanja gotovinom možeš unositi ručno.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ConnectCardDialog
                trigger={
                  <Button size="lg" className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                    <CreditCard className="mr-2 h-4 w-4" /> Poveži bankovnu karticu
                  </Button>
                }
              />
              <Button size="lg" variant="outline" asChild>
                <Link to="/dashboard/expenses">
                  <Banknote className="mr-2 h-4 w-4" /> Dodaj ručno (keš)
                </Link>
              </Button>
            </div>
            <div className="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
              {[
                { icon: CreditCard, title: "Auto sinhronizacija", desc: "Sve transakcije sa kartice u realnom vremenu." },
                { icon: Banknote, title: "Keš ručno", desc: "Brzo dodavanje gotovinskih plaćanja." },
                { icon: Sparkles, title: "AI uvidi", desc: "Pametne preporuke na osnovu navika." },
              ].map((f) => (
                <div key={f.title} className="rounded-xl border border-border/60 bg-card/60 p-4">
                  <f.icon className="h-5 w-5 text-primary" />
                  <div className="mt-2 text-sm font-semibold">{f.title}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Pregled">
      {/* Connected card badge */}
      {card && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-card/60 px-4 py-2.5 text-sm"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary">
              <CreditCard className="h-4 w-4" />
            </span>
            <div>
              <div className="font-medium">{card.bank} •••• {card.last4}</div>
              <div className="text-xs text-muted-foreground">Automatska sinhronizacija aktivna</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Povezano
          </span>
        </motion.div>
      )}

      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-card p-6 shadow-card md:p-8"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Drago nam je</div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
              Zdravo {profile.name.split(" ")[0]} 👋 <span className="text-gradient">tvoje finansije izgledaju zdravo.</span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {stats.savings >= 0 ? "Štediš " : "Trošiš "}
              <span className={stats.savings >= 0 ? "text-success" : "text-destructive"}>
                {fmt(Math.abs(stats.savings), profile.currency)}
              </span>{" "}
              ovog meseca.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!card && (
              <ConnectCardDialog
                trigger={
                  <Button variant="outline">
                    <CreditCard className="mr-2 h-4 w-4" /> Poveži karticu
                  </Button>
                }
              />
            )}
            <Link to="/dashboard/expenses" className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-glow hover:opacity-90">
              <Plus className="h-4 w-4" /> Dodaj transakciju
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Ukupno stanje" value={stats.balance} change={stats.balanceChange} icon={Wallet} accent="primary" currency={profile.currency} />
        <StatCard label="Mesečni prihodi" value={stats.incomeNow} change={stats.incomeChange} icon={TrendingUp} accent="success" currency={profile.currency} />
        <StatCard label="Mesečni troškovi" value={stats.expenseNow} change={stats.expenseChange} icon={TrendingDown} accent="destructive" invertChange currency={profile.currency} />
        <StatCard label="Ušteda ovog meseca" value={stats.savings} change={stats.savingsChange} icon={PiggyBank} accent="warning" currency={profile.currency} />
      </div>

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-border/60 bg-card p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Tok novca</div>
              <div className="text-xs text-muted-foreground">Prihodi i troškovi · poslednjih 6 meseci</div>
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflow} margin={{ left: -20, right: 0, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="ig" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.72 0.18 158)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.72 0.18 158)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="eg" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.72 0.2 268)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.72 0.2 268)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip currency={profile.currency} />} />
                <Area type="monotone" dataKey="income" name="Prihodi" stroke="oklch(0.72 0.18 158)" strokeWidth={2} fill="url(#ig)" />
                <Area type="monotone" dataKey="expense" name="Troškovi" stroke="oklch(0.72 0.2 268)" strokeWidth={2} fill="url(#eg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-border/60 bg-card p-6 shadow-card">
          <div className="text-sm font-semibold">Potrošnja po kategoriji</div>
          <div className="text-xs text-muted-foreground">Top 6 kategorija</div>
          <div className="mt-2 h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3} stroke="none">
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip currency={profile.currency} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 space-y-1.5">
            {byCategory.slice(0, 4).map((c, i) => (
              <li key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: CHART_COLORS[i] }} />
                  {c.name}
                </span>
                <span className="font-medium">{fmt(c.value, profile.currency)}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Recent + Goals */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-card lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Nedavna aktivnost</div>
            <Link to="/dashboard/expenses" className="text-xs text-muted-foreground hover:text-foreground">Vidi sve →</Link>
          </div>
          <ul className="mt-4 divide-y divide-border/60">
            {recent.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <div className={`grid h-9 w-9 place-items-center rounded-full ${t.type === "income" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                  {t.type === "income" ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{t.description}</div>
                  <div className="text-xs text-muted-foreground">{t.category} · {format(parseISO(t.date), "d. MMM", { locale: sr })}</div>
                </div>
                <div className={`text-sm font-semibold ${t.type === "income" ? "text-success" : "text-foreground"}`}>
                  {t.type === "income" ? "+" : "-"}{fmt(t.amount, profile.currency)}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Glavni ciljevi</div>
            <Link to="/dashboard/goals" className="text-xs text-muted-foreground hover:text-foreground">Svi →</Link>
          </div>
          <ul className="mt-4 space-y-4">
            {goals.slice(0, 3).map((g) => {
              const pct = Math.min(100, (g.saved / g.target) * 100);
              return (
                <li key={g.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{g.name}</span>
                    <span className="text-xs text-muted-foreground">{Math.round(pct)}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-primary"
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                    <span>{fmt(g.saved, profile.currency)}</span>
                    <span>{fmt(g.target, profile.currency)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Weekly bar */}
      <div className="mt-6 rounded-2xl border border-border/60 bg-card p-6 shadow-card">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <div className="text-sm font-semibold">Obrazac potrošnje · poslednjih 6 meseci</div>
        </div>
        <div className="mt-4 h-56">
          <ResponsiveContainer>
            <BarChart data={cashflow} margin={{ left: -20, right: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip currency={profile.currency} />} />
              <Bar dataKey="expense" name="Troškovi" fill="oklch(0.72 0.2 268)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="income" name="Prihodi" fill="oklch(0.72 0.18 158)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({
  label, value, change, icon: Icon, accent, invertChange = false, currency,
}: {
  label: string; value: number; change: number;
  icon: React.ComponentType<{ className?: string }>;
  accent: "primary" | "success" | "destructive" | "warning";
  invertChange?: boolean;
  currency: string;
}) {
  const positive = invertChange ? change < 0 : change >= 0;
  const accentBg = {
    primary: "bg-primary/15 text-primary",
    success: "bg-success/15 text-success",
    destructive: "bg-destructive/15 text-destructive",
    warning: "bg-warning/15 text-warning",
  }[accent];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.4 }}
      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-card transition-shadow hover:shadow-elegant"
    >
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className={`grid h-9 w-9 place-items-center rounded-xl ${accentBg}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
        <Counter to={Math.max(0, Math.round(value))} /> <span className="text-base text-muted-foreground">{currency}</span>
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs">
        <span className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium ${positive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-muted-foreground">u odnosu na prošli mesec</span>
      </div>
    </motion.div>
  );
}

function ChartTooltip({ active, payload, label, currency = "RSD" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover/95 p-3 shadow-elegant backdrop-blur">
      {label && <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
            <span>{p.name}</span>
          </span>
          <span className="font-semibold">{fmt(Math.round(p.value), currency)}</span>
        </div>
      ))}
    </div>
  );
}
