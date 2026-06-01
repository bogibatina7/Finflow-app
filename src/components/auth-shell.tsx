import { Link } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { FloatingOrbs } from "@/components/floating-orbs";
import { ThemeToggle } from "@/components/theme-toggle";
import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function AuthShell({
  title, subtitle, children, footer,
}: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="relative grid min-h-screen lg:grid-cols-2 bg-background">
      <FloatingOrbs />
      <div className="relative z-10 flex flex-col p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary shadow-glow ring-2 ring-primary/30">
              <Wallet className="h-4 w-4 text-primary-foreground" />
            </div>
            <span>FinFlow</span>
          </Link>
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="m-auto w-full max-w-sm"
        >
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </motion.div>
        <div className="text-center text-xs text-muted-foreground">© {new Date().getFullYear()} FinFlow</div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-gradient-primary opacity-90" />
        <div className="absolute inset-0 bg-gradient-mesh" />
        <div className="absolute inset-0 noise opacity-[0.06]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-primary-foreground">
          <div className="text-sm/6 opacity-80">Lične finansije za 2026.</div>
          <div>
            <div className="text-3xl font-semibold leading-tight md:text-5xl">
              "Najmirnija aplikacija za novac koju sam ikada koristila."
            </div>
            <div className="mt-6 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur">SJ</div>
              <div>
                <div className="font-medium">Sara Jovanović</div>
                <div className="text-sm opacity-80">Indie osnivač</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";

export function SocialButtons() {
  const handleOAuth = async (provider: "google" | "apple") => {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin + "/dashboard",
    });
    if (result.error) {
      toast.error("Greška pri prijavi: " + (result.error.message ?? "pokušajte ponovo"));
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() => handleOAuth("google")}
        className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4-3.3 0-6-2.7-6-6.1S8.7 5.9 12 5.9c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.9 2.4 2.8 6.5 2.8 11.6S6.9 20.8 12 20.8c6.9 0 9.4-4.8 9.4-7.3 0-.5 0-.9-.1-1.3H12z"/></svg>
        <span>Google</span>
      </button>
      <button
        type="button"
        onClick={() => handleOAuth("apple")}
        className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 1.5c0 1.3-.5 2.5-1.4 3.4-1 1-2.2 1.6-3.4 1.5-.1-1.2.5-2.5 1.4-3.4 1-.9 2.3-1.5 3.4-1.5zm4.7 15.2c-.6 1.3-.9 1.9-1.7 3.1-1.1 1.6-2.6 3.7-4.5 3.7-1.7 0-2.1-1.1-4.4-1.1s-2.8 1.1-4.5 1.1c-1.9 0-3.3-1.9-4.4-3.5C-1.4 16.2-2 9.7 2.7 7.4c1.4-.7 2.7-1.1 4-1.1 1.7 0 2.6 1.1 4.4 1.1 1.7 0 2.7-1.1 4.6-1.1 1.2 0 2.5.3 3.7 1-3.3 1.8-2.8 6.5.8 7.4z"/></svg>
        <span>Apple</span>
      </button>
    </div>
  );
}

