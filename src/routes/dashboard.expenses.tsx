import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, ArrowUpDown, Pencil, Trash2, ArrowDownRight, ArrowUpRight, X } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useFinance, fmt, CATEGORIES, type Transaction, type TxnType } from "@/lib/finance-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parseISO } from "date-fns";
import { sr } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/expenses")({ component: ExpensesPage });

function ExpensesPage() {
  const { transactions, profile, addTxn, updateTxn, deleteTxn } = useFinance();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Sve");
  const [sortKey, setSortKey] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    let r = transactions.filter((t) => {
      const matchQ = !q || t.description.toLowerCase().includes(q.toLowerCase()) || t.category.toLowerCase().includes(q.toLowerCase());
      const matchC = cat === "Sve" || t.category === cat;
      return matchQ && matchC;
    });
    r.sort((a, b) => {
      const va = sortKey === "date" ? parseISO(a.date).getTime() : a.amount;
      const vb = sortKey === "date" ? parseISO(b.date).getTime() : b.amount;
      return sortDir === "asc" ? va - vb : vb - va;
    });
    return r;
  }, [transactions, q, cat, sortKey, sortDir]);

  const toggleSort = (k: "date" | "amount") => {
    if (sortKey === k) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(k); setSortDir("desc"); }
  };

  return (
    <DashboardLayout title="Troškovi">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Pretraga transakcija…" className="h-10 pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option>Sve</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <Button onClick={() => { setEditing(null); setOpen(true); }} className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
          <Plus className="mr-2 h-4 w-4" /> Dodaj
        </Button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Opis</th>
                <th className="px-4 py-3 text-left">Kategorija</th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => toggleSort("date")} className="inline-flex items-center gap-1 hover:text-foreground">Datum <ArrowUpDown className="h-3 w-3" /></button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button onClick={() => toggleSort("amount")} className="inline-flex items-center gap-1 hover:text-foreground">Iznos <ArrowUpDown className="h-3 w-3" /></button>
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map((t) => (
                  <motion.tr
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="border-t border-border/60 hover:bg-accent/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`grid h-8 w-8 place-items-center rounded-full ${t.type === "income" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                          {t.type === "income" ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                        </div>
                        <span className="font-medium">{t.description}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-xs">{t.category}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{format(parseISO(t.date), "d. MMM yyyy.", { locale: sr })}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${t.type === "income" ? "text-success" : ""}`}>
                      {t.type === "income" ? "+" : "-"}{fmt(t.amount, profile.currency)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button onClick={() => { setEditing(t); setOpen(true); }} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent" aria-label="Izmeni">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => { deleteTxn(t.id); toast.success("Obrisano"); }} className="grid h-8 w-8 place-items-center rounded-md text-destructive hover:bg-destructive/10" aria-label="Obriši">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Nema transakcija koje odgovaraju filterima.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <TxnModal
            initial={editing}
            onClose={() => setOpen(false)}
            onSave={(t) => {
              if (editing) { updateTxn(editing.id, t); toast.success("Ažurirano"); }
              else { addTxn(t); toast.success("Dodato"); }
              setOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}

function TxnModal({ initial, onClose, onSave }: { initial: Transaction | null; onClose: () => void; onSave: (t: Omit<Transaction, "id">) => void }) {
  const [type, setType] = useState<TxnType>(initial?.type ?? "expense");
  const [amount, setAmount] = useState(initial?.amount.toString() ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Namirnice");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(initial ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({ type, amount: parseFloat(amount), category, description, date: new Date(date).toISOString() });
  };

  const typeLabels: Record<TxnType, string> = { expense: "Trošak", income: "Prihod" };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elegant"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{initial ? "Izmeni transakciju" : "Nova transakcija"}</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
            {(["expense", "income"] as TxnType[]).map((t) => (
              <button type="button" key={t} onClick={() => setType(t)} className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${type === t ? "bg-background shadow-card" : "text-muted-foreground"}`}>
                {typeLabels[t]}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label>Iznos</Label>
            <Input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-11" required />
          </div>
          <div className="space-y-1.5">
            <Label>Kategorija</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Opis</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} className="h-11" required />
          </div>
          <div className="space-y-1.5">
            <Label>Datum</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-11" required />
          </div>
          <Button type="submit" className="h-11 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
            {initial ? "Sačuvaj izmene" : "Dodaj transakciju"}
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}
