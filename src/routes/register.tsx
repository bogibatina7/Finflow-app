import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell, SocialButtons } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/register")({ component: RegisterPage });

function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: name },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message.includes("already registered") ? "Korisnik već postoji. Prijavite se." : error.message);
      return;
    }
    if (data.session) {
      toast.success("Nalog napravljen. Dobrodošli u FinFlow!");
      navigate({ to: "/dashboard" });
    } else {
      toast.success("Proverite email i potvrdite nalog.");
    }
  };

  return (
    <AuthShell
      title="Napravite nalog"
      subtitle="Besplatno zauvek. Bez kreditne kartice."
      footer={<>Već imate nalog? <Link to="/login" className="font-medium text-foreground hover:underline">Prijavite se</Link></>}
    >
      <SocialButtons />
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> ILI <div className="h-px flex-1 bg-border" />
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Ime i prezime</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="pl-9 h-11" placeholder="Marko Petrović" required />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9 h-11" placeholder="vi@kompanija.com" required />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Lozinka</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 h-11" placeholder="••••••••" required minLength={6} />
          </div>
          <p className="text-xs text-muted-foreground">Najmanje 6 karaktera.</p>
        </div>
        <Button type="submit" disabled={loading} className="h-11 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Napravi nalog <ArrowRight className="ml-2 h-4 w-4" /></>}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Registracijom prihvatate naše <a href="#" className="underline">Uslove</a> i <a href="#" className="underline">Politiku privatnosti</a>.
        </p>
      </form>
    </AuthShell>
  );
}
