import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight, Check, Sparkles, TrendingUp, PieChart, Target, Shield, Zap, BarChart3,
  Wallet, ChevronDown, AtSign, Globe, MessageCircle,
} from "lucide-react";
import { useState } from "react";
import { LandingNavbar } from "@/components/landing-navbar";
import { FloatingOrbs } from "@/components/floating-orbs";
import { Counter } from "@/components/counter";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Landing,
});

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <LandingNavbar />
      <Hero />
      <Logos />
      <Stats />
      <Features />
      <DashboardPreview />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative pt-40 pb-24 md:pt-48 md:pb-32">
      <FloatingOrbs />
      <div className="absolute inset-0 bg-gradient-mesh opacity-60" />
      <div className="relative mx-auto max-w-6xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link
            to="/dashboard/analytics"
            className="inline-flex items-center gap-2 rounded-full border border-border/60 glass px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hover:border-primary/40"
          >
            <span className="grid h-4 w-4 place-items-center rounded-full bg-gradient-primary">
              <Sparkles className="h-2.5 w-2.5 text-primary-foreground" />
            </span>
            Novo · AI uvidi sada u beta verziji
            <ArrowRight className="h-3 w-3" />
          </Link>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-6 text-balance text-5xl font-semibold tracking-tight md:text-7xl"
        >
          Lične finansije,
          <br />
          <span className="text-gradient animate-gradient">osmišljene za 2026.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground md:text-lg"
        >
          Pratite troškove, planirajte budžete i ostvarujte finansijske ciljeve uz
          dashboard tako brz i lep da ćete zaista želeti da ga otvarate.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link to="/register">
            <Button size="lg" className="group h-12 bg-gradient-primary px-6 text-primary-foreground shadow-glow hover:opacity-90">
              Počni besplatno — bez kartice
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button size="lg" variant="outline" className="h-12 glass px-6">
              Demo uživo
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-4 text-xs text-muted-foreground"
        >
          Veruje nam preko 12.000 osnivača, frilensera i finansijskih zaljubljenika.
        </motion.div>

        {/* Floating product preview */}
        <motion.div
          initial={{ opacity: 0, y: 60, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          className="relative mx-auto mt-16 max-w-5xl"
          style={{ perspective: 1200 }}
        >
          <div className="absolute -inset-2 rounded-3xl bg-gradient-primary opacity-30 blur-2xl animate-pulse-glow" />
          <div className="relative overflow-hidden rounded-3xl border border-border/60 glass-strong shadow-elegant">
            <HeroDashboardMock />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function HeroDashboardMock() {
  return (
    <div className="grid grid-cols-12 gap-3 p-4 md:p-6">
      <div className="col-span-12 md:col-span-3 space-y-3">
        {[
          { label: "Stanje", value: "284.580 RSD", trend: "+12,4%", color: "text-success" },
          { label: "Prihodi", value: "98.420 RSD", trend: "+8,1%", color: "text-success" },
          { label: "Potrošeno", value: "37.180 RSD", trend: "-4,2%", color: "text-destructive" },
        ].map((c) => (
          <div key={c.label} className="rounded-xl border border-border/60 bg-card p-4">
            <div className="text-xs text-muted-foreground">{c.label}</div>
            <div className="mt-1 text-xl font-semibold">{c.value}</div>
            <div className={`mt-1 text-xs font-medium ${c.color}`}>{c.trend} ovog meseca</div>
          </div>
        ))}
      </div>
      <div className="col-span-12 md:col-span-9 rounded-xl border border-border/60 bg-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium">Tok novca</div>
            <div className="text-xs text-muted-foreground">Poslednjih 30 dana</div>
          </div>
          <div className="flex gap-1">
            {["1N", "1M", "3M", "1G"].map((t, i) => (
              <span key={t} className={`rounded-md px-2 py-1 text-xs ${i === 1 ? "bg-accent text-foreground" : "text-muted-foreground"}`}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 600 180" className="mt-4 h-44 w-full">
          <defs>
            <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.72 0.2 268)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="oklch(0.72 0.2 268)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 140 C 60 100, 120 130, 180 90 S 300 60, 360 80 S 480 30, 600 50 L 600 180 L 0 180 Z" fill="url(#g1)" />
          <path d="M0 140 C 60 100, 120 130, 180 90 S 300 60, 360 80 S 480 30, 600 50" fill="none" stroke="oklch(0.72 0.2 268)" strokeWidth="2.5" />
        </svg>
      </div>
    </div>
  );
}

function Logos() {
  const items = ["Stripe", "Linear", "Vercel", "Notion", "Loom", "Figma"];
  return (
    <section className="border-y border-border/60 bg-secondary/30 py-10">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground">Pojavljujemo se u tokovima rada</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-60">
          {items.map((n) => (
            <span key={n} className="text-lg font-semibold tracking-tight">{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    { v: 12000, suffix: "+", l: "Aktivnih korisnika" },
    { v: 48, prefix: "€", suffix: "M", l: "Praćeno godišnje" },
    { v: 99, suffix: "%", l: "SLA dostupnost" },
    { v: 4.9, suffix: "/5", l: "Ocena aplikacije" },
  ];
  return (
    <section className="py-20">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="text-center">
            <div className="text-3xl font-semibold tracking-tight md:text-5xl text-gradient">
              {typeof s.v === "number" && s.v % 1 !== 0 ? `${s.v}${s.suffix ?? ""}` : (
                <Counter to={s.v} prefix={s.prefix} suffix={s.suffix} />
              )}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    { icon: BarChart3, t: "Analitika u realnom vremenu", d: "Lepi grafikoni koji se ažuriraju čim novac promeni mesto. Uočite trendove, ne iznenađenja." },
    { icon: Target, t: "Pametni ciljevi", d: "Postavite ciljeve štednje, ostvarite prekretnice, osvojite bedževe. Bihevioralni podsticaji koji rade." },
    { icon: PieChart, t: "Planer budžeta", d: "Mesečni limiti po kategoriji. Upozorenje pre nego što prekoračite, a ne posle." },
    { icon: Shield, t: "Bankarska sigurnost", d: "256-bitna enkripcija, biometrijska prijava, podaci se ne prodaju. Nikada." },
    { icon: Zap, t: "Munjevita brzina", d: "Interakcije ispod 100 ms. Edge deploy širom sveta. Oseća se kao nativna aplikacija." },
    { icon: Wallet, t: "Više naloga", d: "Povežite banku, kartice, kripto i investicije — jedan izvor istine." },
  ];
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          kicker="Sve što vam treba"
          title="Dashboard kakav vaš novac zaslužuje"
          subtitle="Izgrađen na principima kao Linear, Stripe i Vercel. Ispoliran, brz, sa stavom."
        />
        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((f) => (
            <motion.div
              key={f.t}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-card transition-shadow hover:shadow-elegant"
            >
              <div className="absolute inset-0 -z-10 bg-gradient-primary opacity-0 transition-opacity group-hover:opacity-[0.04]" />
              <div className="inline-grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="absolute inset-0 bg-gradient-mesh opacity-40" />
      <div className="relative mx-auto max-w-6xl px-4">
        <SectionHeading
          kicker="Dashboard"
          title="Radni prostor, a ne tabela"
          subtitle="Svaki piksel dizajniran zbog jasnoće. Svaka interakcija podešena za brzinu."
        />
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative mt-14"
        >
          <div className="absolute -inset-4 rounded-3xl bg-gradient-primary opacity-20 blur-3xl" />
          <div className="relative overflow-hidden rounded-3xl border border-border/60 glass-strong shadow-elegant">
            <HeroDashboardMock />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Pricing() {
  const tiers = [
    {
      name: "Starter",
      price: "Besplatno",
      desc: "Sve da vam novac dođe u red.",
      features: ["Do 100 transakcija mesečno", "Osnovni budžeti", "1 finansijski cilj", "Svetla i tamna tema"],
      cta: "Počni besplatno",
      featured: false,
    },
    {
      name: "Pro",
      price: "990 RSD",
      per: "/mes",
      desc: "Za frilensere i ozbiljne štediše.",
      features: ["Neograničene transakcije", "Neograničeni budžeti i ciljevi", "Napredna analitika", "Sinhronizacija sa bankom", "Prioritetna podrška"],
      cta: "Pokreni Pro probu",
      featured: true,
    },
    {
      name: "Tim",
      price: "2.490 RSD",
      per: "/mes",
      desc: "Zajedničke finansije, spremno za porodicu.",
      features: ["Sve iz Pro plana", "Do 5 članova", "Zajednički budžeti", "Pristup po ulozi", "Izvoz u CSV/PDF"],
      cta: "Pokreni Tim probu",
      featured: false,
    },
  ];
  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          kicker="Cene"
          title="Jednostavno. Pošteno. Otkažite kad god."
          subtitle="Bez dodatne prodaje. Bez mračnih obrazaca. Samo jasna vrednost."
        />
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {tiers.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-2xl border p-8 ${
                t.featured
                  ? "border-primary/40 bg-gradient-card shadow-glow"
                  : "border-border/60 bg-card shadow-card"
              }`}
            >
              {t.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow-glow">
                  Najpopularnije
                </div>
              )}
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">{t.price}</span>
                {t.per && <span className="text-sm text-muted-foreground">{t.per}</span>}
              </div>
              <ul className="mt-6 space-y-3">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/register" className="mt-8 block">
                <Button
                  className={`w-full ${t.featured ? "bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90" : ""}`}
                  variant={t.featured ? "default" : "outline"}
                >
                  {t.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    { q: "Prešao sam sa tabele koju sam koristio 8 godina. Nema nazad.", a: "Sara Jovanović", r: "Indie osnivač" },
    { q: "Konačno finansijska aplikacija koja ne izgleda kao iz 2014. Glatka kao maslac.", a: "Marko Vebb", r: "Senior inženjer @ Stripe" },
    { q: "Upozorenja za budžet su mi spasla mesec. Stvarno prijatno za svakodnevno korišćenje.", a: "Petra Šarmić", r: "Dizajner proizvoda" },
    { q: "Moj partner i ja delimo ciljeve ovde. Najmirniji razgovor o novcu do sada.", a: "Jovan Mitić", r: "Arhitekta" },
    { q: "Grafikoni deluju nativno. Interakcije su opsesivne na najbolji način.", a: "Ana Kostić", r: "Data scientist" },
    { q: "Zamenio sam 3 aplikacije sa FinFlow-om. Vredi svakog dinara.", a: "Tomas Rejić", r: "Freelance developer" },
  ];
  return (
    <section id="testimonials" className="py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          kicker="Vole nas graditelji"
          title="Ljudi osete posvećenost"
          subtitle="Reči koje čuvamo i ponovo čitamo."
        />
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <motion.figure
              key={t.a}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="rounded-2xl border border-border/60 bg-card p-6 shadow-card"
            >
              <blockquote className="text-sm leading-relaxed">"{t.q}"</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-primary text-sm font-semibold text-primary-foreground">
                  {t.a[0]}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.a}</div>
                  <div className="text-xs text-muted-foreground">{t.r}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const items = [
    { q: "Da li su moji podaci sigurni?", a: "Da. Svi podaci su šifrovani u mirovanju i prilikom prenosa. Vaši demo podaci žive isključivo u pretraživaču kroz localStorage." },
    { q: "Mogu li uvesti transakcije iz banke?", a: "Na Pro i Tim planovima možete povezati 12.000+ institucija preko sigurnih veza samo za čitanje." },
    { q: "Da li FinFlow radi na mobilnom?", a: "Web aplikacija je u potpunosti responzivna i može se instalirati kao PWA na iOS i Android." },
    { q: "Mogu li otkazati kad god?", a: "Naravno. Jedan klik, bez pitanja, bez trikova za zadržavanje." },
    { q: "Da li podržavate više valuta?", a: "Da — primarnu birate u Podešavanjima. Više-valutni portfolio je u planu." },
    { q: "Po čemu se FinFlow razlikuje od tabele?", a: "Tabele su prazna platna. FinFlow ima stav: gura vas ka boljim navikama kroz prijatne interakcije." },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-24">
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading kicker="Pitanja" title="Odgovori na česta pitanja" subtitle="Kratko i jasno. Bez filera." />
        <div className="mt-12 divide-y divide-border/60 rounded-2xl border border-border/60 bg-card">
          {items.map((it, i) => (
            <div key={it.q}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-accent/40"
              >
                <span className="font-medium">{it.q}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              <div className={`grid overflow-hidden px-5 transition-all ${open === i ? "grid-rows-[1fr] pb-4" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden text-sm text-muted-foreground">{it.a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-5xl px-4">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-card p-10 text-center shadow-elegant md:p-16">
          <FloatingOrbs />
          <div className="relative">
            <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
              Preuzmite <span className="text-gradient">kontrolu</span> nad svojim novcem.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Besplatno zauvek za ličnu upotrebu. Pro proba uključuje sve, bez kartice.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/register">
                <Button size="lg" className="h-12 bg-gradient-primary px-8 text-primary-foreground shadow-glow hover:opacity-90">
                  Napravi nalog
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="outline" className="h-12 glass px-8">Otvori demo</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary shadow-glow ring-2 ring-primary/30">
                <Wallet className="h-4 w-4 text-primary-foreground" />
              </div>
              <span>FinFlow</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Lične finansije, na nov način. Napravljeno s pažnjom za one kojima je novac važan.
            </p>
            <div className="mt-4 flex gap-3">
              {[AtSign, Globe, MessageCircle].map((Icon, i) => (
                <a key={i} href="#" className="grid h-8 w-8 place-items-center rounded-lg border border-border/60 transition-colors hover:bg-accent">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-medium">Proizvod</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><a href="#features" className="hover:text-foreground">Mogućnosti</a></li>
              <li><a href="#pricing" className="hover:text-foreground">Cene</a></li>
              <li><Link to="/dashboard" className="hover:text-foreground">Demo</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-medium">Kompanija</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground">O nama</a></li>
              <li><a href="#" className="hover:text-foreground">Privatnost</a></li>
              <li><a href="#" className="hover:text-foreground">Uslovi</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground md:flex-row">
          <div>© {new Date().getFullYear()} FinFlow. Sva prava zadržana.</div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> Napravljeno s pažnjom u 2026.
          </div>
        </div>
      </div>
    </footer>
  );
}

function SectionHeading({ kicker, title, subtitle }: { kicker: string; title: string; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mx-auto max-w-2xl text-center"
    >
      <div className="inline-flex rounded-full border border-border/60 glass px-3 py-1 text-xs font-medium text-muted-foreground">
        {kicker}
      </div>
      <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight md:text-5xl">{title}</h2>
      <p className="mt-3 text-balance text-muted-foreground">{subtitle}</p>
    </motion.div>
  );
}
