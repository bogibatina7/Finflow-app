import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { User, Bell, Shield, Palette } from "lucide-react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useFinance } from "@/lib/finance-store";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/settings")({ component: SettingsPage });

function SettingsPage() {
  const { profile, setProfile, notifications, setNotifications } = useFinance();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [currency, setCurrency] = useState(profile.currency);

  return (
    <DashboardLayout title="Podešavanja">
      <div className="mx-auto max-w-3xl space-y-6">
        <Section icon={User} title="Profil" desc="Vaše lične informacije.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5"><Label>Ime i prezime</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-11" /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" /></div>
            <div className="space-y-1.5"><Label>Valuta</Label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
                {["RSD", "EUR", "USD", "GBP", "CHF", "JPY"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <Button onClick={() => { setProfile({ name, email, currency }); toast.success("Profil sačuvan"); }} className="mt-4 bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">Sačuvaj izmene</Button>
        </Section>

        <Section icon={Palette} title="Izgled" desc="Izaberite kako FinFlow izgleda.">
          <div className="grid grid-cols-2 gap-3">
            {([
              { k: "light", label: "Svetla tema" },
              { k: "dark", label: "Tamna tema" },
            ] as const).map((t) => (
              <button key={t.k} onClick={() => setTheme(t.k)} className={`rounded-xl border p-4 text-left transition-all ${theme === t.k ? "border-primary bg-accent shadow-glow" : "border-border bg-card hover:bg-accent/40"}`}>
                <div className="text-sm font-medium">{t.label}</div>
                <div className="mt-2 h-12 w-full rounded-md" style={{ background: t.k === "dark" ? "linear-gradient(135deg,#1a1a2e,#16213e)" : "linear-gradient(135deg,#fafbfc,#e8ecf1)" }} />
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Bell} title="Obaveštenja" desc="Ostanite u toku na svoj način.">
          {([
            { k: "email", l: "Email obaveštenja", d: "Sažeci transakcija i važna upozorenja." },
            { k: "push", l: "Push obaveštenja", d: "Aktivnost u realnom vremenu na vašim uređajima." },
            { k: "weekly", l: "Nedeljni izveštaj", d: "Petak rezime vaše finansijske nedelje." },
          ] as const).map((n) => (
            <div key={n.k} className="flex items-center justify-between border-t border-border/60 py-4 first:border-t-0 first:pt-0">
              <div>
                <div className="text-sm font-medium">{n.l}</div>
                <div className="text-xs text-muted-foreground">{n.d}</div>
              </div>
              <Switch checked={notifications[n.k]} onCheckedChange={(v) => setNotifications({ [n.k]: v })} />
            </div>
          ))}
        </Section>

        <Section icon={Shield} title="Sigurnost" desc="Čuvajte svoj nalog.">
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start">Promeni lozinku</Button>
            <Button variant="outline" className="w-full justify-start">Uključi dvofaktorsku autentifikaciju</Button>
            <Button variant="outline" className="w-full justify-start text-destructive hover:bg-destructive/10">Obriši nalog</Button>
          </div>
        </Section>
      </div>
    </DashboardLayout>
  );
}

function Section({ icon: Icon, title, desc, children }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border/60 bg-card p-6 shadow-card">
      <div className="flex items-center gap-3 border-b border-border/60 pb-4">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow"><Icon className="h-4 w-4" /></div>
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
      </div>
      <div className="pt-4">{children}</div>
    </motion.div>
  );
}
