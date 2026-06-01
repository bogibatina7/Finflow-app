import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Plus, Trash2, X } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useFinance, fmt, CATEGORIES } from "@/lib/finance-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/budgets")({ component: BudgetsPage });

function BudgetsPage() {
  const { budgets, transactions, profile, addBudget, deleteBudget } = useFinance();
  const [open, setOpen] = useState(false);

  const spentByCat = useMemo(() => {
    const now = new Date();
    const r = { start: startOfMonth(now), end: endOfMonth(now) };
    const map = new Map<string, number>();
    transactions.filter((t) => t.type === "expense" && isWithinInterval(parseISO(t.date), r))
      .forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return map;
  }, [transactions]);

  return (
    <DashboardLayout title="Budžeti">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Mesečni limiti po kategoriji. Ostanite na pravom putu.</p>
        <Button onClick={() => setOpen(true)} className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
          <Plus className="mr-2 h-4 w-4" /> Novi budžet
        </Button>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {budgets.map((b, i) => {
          const spent = spentByCat.get(b.category) || 0;
          const pct = Math.min(100, (spent / b.limit) * 100);
          const over = spent > b.limit;
          const warn = pct >= 80;
          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border/60 bg-card p-6 shadow-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-semibold">{b.category}</div>
                  <div className="text-xs text-muted-foreground">Mesečni limit</div>
                </div>
                <button onClick={() => { deleteBudget(b.id); toast.success("Uklonjeno"); }} className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-semibold">{fmt(spent, profile.currency)}</span>
                <span className="text-sm text-muted-foreground">/ {fmt(b.limit, profile.currency)}</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${over ? "bg-destructive" : warn ? "bg-warning" : "bg-gradient-primary"}`}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className={over ? "text-destructive" : warn ? "text-warning" : "text-muted-foreground"}>
                  {Math.round(pct)}% iskorišćeno
                </span>
                {(over || warn) && (
                  <span className={`inline-flex items-center gap-1 ${over ? "text-destructive" : "text-warning"}`}>
                    <AlertTriangle className="h-3 w-3" /> {over ? "Prekoračeno" : "Blizu limita"}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {open && <BudgetModal onClose={() => setOpen(false)} onSave={(b) => { addBudget(b); toast.success("Budžet dodat"); setOpen(false); }} />}
    </DashboardLayout>
  );
}

function BudgetModal({ onClose, onSave }: { onClose: () => void; onSave: (b: { category: string; limit: number; period: "monthly" }) => void }) {
  const [category, setCategory] = useState("Namirnice");
  const [limit, setLimit] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); onSave({ category, limit: parseFloat(limit), period: "monthly" }); };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elegant">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Novi budžet</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label>Kategorija</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Mesečni limit</Label>
            <Input type="number" min="0" step="1" value={limit} onChange={(e) => setLimit(e.target.value)} className="h-11" required />
          </div>
          <Button type="submit" className="h-11 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">Napravi budžet</Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
