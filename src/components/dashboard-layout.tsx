import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  LayoutDashboard, Receipt, PiggyBank, Target, BarChart3, Settings as SettingsIcon,
  Wallet, Search, Bell, LogOut, Menu, X,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { useFinance } from "@/lib/finance-store";
import { Input } from "./ui/input";
import type { ReactNode } from "react";

const nav = [
  { to: "/dashboard", label: "Pregled", icon: LayoutDashboard },
  { to: "/dashboard/expenses", label: "Troškovi", icon: Receipt },
  { to: "/dashboard/budgets", label: "Budžeti", icon: PiggyBank },
  { to: "/dashboard/goals", label: "Ciljevi", icon: Target },
  { to: "/dashboard/analytics", label: "Analitika", icon: BarChart3 },
  { to: "/dashboard/settings", label: "Podešavanja", icon: SettingsIcon },
] as const;

export function DashboardLayout({ children, title }: { children: ReactNode; title: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { profile, logout } = useFinance();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border bg-sidebar transition-transform md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary shadow-glow ring-2 ring-primary/30">
              <Wallet className="h-4 w-4 text-primary-foreground" />
            </div>
            <span>FinFlow</span>
          </Link>
          <button onClick={() => setOpen(false)} className="md:hidden" aria-label="Zatvori">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="space-y-1 p-3">
          {nav.map((item) => {
            const active = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-accent text-foreground shadow-card"
                    : "text-muted-foreground hover:bg-accent/40 hover:text-foreground"
                }`}
              >
                {active && <span className="absolute inset-y-1 left-0 w-0.5 rounded-r bg-gradient-primary" />}
                <item.icon className={`h-4 w-4 transition-colors ${active ? "text-primary" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-sidebar-border p-3">
          <div className="rounded-xl border border-border/60 bg-gradient-card p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-primary text-sm font-semibold text-primary-foreground">
                {profile.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{profile.name}</div>
                <div className="truncate text-xs text-muted-foreground">{profile.email}</div>
              </div>
              <Link to="/" onClick={() => logout()} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent" aria-label="Odjavi se">
                <LogOut className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-foreground/30 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-8">
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Meni">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Pretraga…" className="h-9 w-64 pl-9" />
            </div>
            <button className="relative grid h-9 w-9 place-items-center rounded-full border border-border bg-background/60 hover:bg-accent" aria-label="Obaveštenja">
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-gradient-primary" />
            </button>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
