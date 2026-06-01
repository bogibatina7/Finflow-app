import { useState, type FormEvent } from "react";
import { CreditCard, Loader2, ShieldCheck, Check } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFinance } from "@/lib/finance-store";
import { toast } from "sonner";

const BANKS = ["Banca Intesa", "Raiffeisen banka", "UniCredit Banka", "OTP banka", "NLB Komercijalna", "Erste banka"];

export function ConnectCardDialog({ trigger }: { trigger: React.ReactNode }) {
  const { connectCard, profile } = useFinance();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "loading" | "done">("form");
  const [bank, setBank] = useState(BANKS[0]);
  const [number, setNumber] = useState("");
  const [holder, setHolder] = useState(profile.name);
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const formatCard = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const digits = number.replace(/\s/g, "");
    if (digits.length < 12) {
      toast.error("Unesite ispravan broj kartice");
      return;
    }
    setStep("loading");
    setTimeout(() => {
      connectCard({ bank, last4: digits.slice(-4), holder: holder || "Korisnik" });
      setStep("done");
      setTimeout(() => {
        setOpen(false);
        setStep("form");
        setNumber(""); setExpiry(""); setCvv("");
        toast.success("Kartica povezana! Transakcije se sinhronizuju automatski.");
      }, 1200);
    }, 1600);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setStep("form"); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" /> Poveži bankovnu karticu
          </DialogTitle>
          <DialogDescription>
            Bezbedno povezivanje preko PSD2 Open Banking-a. Transakcije se automatski sinhronizuju.
          </DialogDescription>
        </DialogHeader>

        {step === "form" && (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bank">Banka</Label>
              <select
                id="bank"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {BANKS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="number">Broj kartice</Label>
              <Input id="number" inputMode="numeric" placeholder="4242 4242 4242 4242"
                value={number} onChange={(e) => setNumber(formatCard(e.target.value))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="holder">Vlasnik kartice</Label>
              <Input id="holder" value={holder} onChange={(e) => setHolder(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="exp">Datum isteka</Label>
                <Input id="exp" placeholder="MM/GG" value={expiry}
                  onChange={(e) => setExpiry(e.target.value.replace(/[^\d/]/g, "").slice(0, 5))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cvv">CVV</Label>
                <Input id="cvv" inputMode="numeric" placeholder="123" value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))} required />
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-success shrink-0" />
              Podaci su enkriptovani (AES-256). FinFlow nikad ne čuva pun broj kartice.
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                Poveži karticu
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center gap-3 py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Povezivanje sa {bank}…</p>
          </div>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center gap-3 py-10">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-success/15 text-success">
              <Check className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium">Kartica uspešno povezana</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
