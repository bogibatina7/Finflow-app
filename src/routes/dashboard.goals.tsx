import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { Plus, Target, Trophy, Trash2, X, Award } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useFinance, fmt, type Goal } from "@/lib/finance-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parseISO, differenceInDays } from "date-fns";
import { sr } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/goals")({ component: GoalsPage });

function GoalsPage() {
  const { goals, profile, addGoal, deleteGoal, updateGoal } = useFinance();
  const [open, setOpen] = useState(false);

  return (
    <DashboardLayout title="Ciljevi">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Postavite ciljeve. Pratite prekretnice. Osvojite bedževe.</p>
        <Button onClick={() => setOpen(true)} className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
          <Plus className="mr-2 h-4 w-4" /> Novi cilj
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((g, i) => {
          const pct = Math.min(100, (g.saved / g.target) * 100);
          const days = differenceInDays(parseISO(g.deadline), new Date());
          const milestones = [25, 50, 75, 100];
          return (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-card"
            >
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
              <div className="relative flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold">{g.name}</div>
                    <div className="text-xs text-muted-foreground">{days > 0 ? `još ${days} dana` : "Rok prošao"}</div>
                  </div>
                </div>
                <button onClick={() => { deleteGoal(g.id); toast.success("Uklonjeno"); }} className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="relative mt-5 flex items-baseline gap-2">
                <span className="text-2xl font-semibold">{fmt(g.saved, profile.currency)}</span>
                <span className="text-sm text-muted-foreground">/ {fmt(g.target, profile.currency)}</span>
                <span className="ml-auto text-sm font-semibold text-gradient">{Math.round(pct)}%</span>
              </div>

              <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: "easeOut" }} className="h-full rounded-full bg-gradient-primary" />
              </div>

              <div className="relative mt-4 flex justify-between">
                {milestones.map((m) => {
                  const hit = pct >= m;
                  return (
                    <div key={m} className={`flex flex-col items-center gap-1 ${hit ? "text-success" : "text-muted-foreground/50"}`}>
                      <div className={`grid h-7 w-7 place-items-center rounded-full border ${hit ? "border-success bg-success/15" : "border-border"}`}>
                        {m === 100 ? <Trophy className="h-3.5 w-3.5" /> : <Award className="h-3.5 w-3.5" />}
                      </div>
                      <span className="text-[10px] font-medium">{m}%</span>
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-4 flex gap-2">
                <Input
                  type="number" min="0" placeholder="Dodaj uštedu"
                  className="h-9"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const v = parseFloat((e.target as HTMLInputElement).value);
                      if (!isNaN(v)) { updateGoal(g.id, { saved: g.saved + v }); (e.target as HTMLInputElement).value = ""; toast.success("Sačuvano!"); }
                    }
                  }}
                />
                <div className="text-xs text-muted-foreground self-center">do {format(parseISO(g.deadline), "LLLL yyyy.", { locale: sr })}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {open && <GoalModal onClose={() => setOpen(false)} onSave={(g) => { addGoal(g); toast.success("Cilj kreiran"); setOpen(false); }} />}
    </DashboardLayout>
  );
}

function GoalModal({ onClose, onSave }: { onClose: () => void; onSave: (g: Omit<Goal, "id">) => void }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("0");
  const [deadline, setDeadline] = useState("2026-12-31");
  const submit = (e: FormEvent) => { e.preventDefault(); onSave({ name, target: parseFloat(target), saved: parseFloat(saved) || 0, deadline, icon: "target" }); };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elegant">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Novi cilj</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="space-y-1.5"><Label>Naziv</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-11" required placeholder="Rezervni fond" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Cilj</Label><Input type="number" min="1" value={target} onChange={(e) => setTarget(e.target.value)} className="h-11" required /></div>
            <div className="space-y-1.5"><Label>Već ušteđeno</Label><Input type="number" min="0" value={saved} onChange={(e) => setSaved(e.target.value)} className="h-11" /></div>
          </div>
          <div className="space-y-1.5"><Label>Rok</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-11" required /></div>
          <Button type="submit" className="h-11 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">Napravi cilj</Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
