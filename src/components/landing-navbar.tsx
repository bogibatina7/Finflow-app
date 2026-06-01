import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Wallet, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#features", label: "Mogućnosti" },
    { href: "#pricing", label: "Cene" },
    { href: "#testimonials", label: "Korisnici" },
    { href: "#faq", label: "Pitanja" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className={`flex items-center justify-between rounded-2xl border border-border/60 px-4 py-2.5 transition-all ${
          scrolled ? "glass-strong shadow-elegant" : "bg-transparent border-transparent"
        }`}>
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary shadow-glow ring-2 ring-primary/30">
              <Wallet className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="tracking-tight">FinFlow</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="hidden md:block">
              <Button variant="ghost" size="sm">Prijavi se</Button>
            </Link>
            <Link to="/register" className="hidden md:block">
              <Button size="sm" className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                Započni
              </Button>
            </Link>
            <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Meni">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-2 rounded-2xl glass-strong p-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {links.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm hover:bg-accent">
                  {l.label}
                </a>
              ))}
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm hover:bg-accent">Prijavi se</Link>
              <Link to="/register" className="rounded-lg px-3 py-2 text-sm bg-gradient-primary text-primary-foreground text-center mt-2">
                Započni
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
