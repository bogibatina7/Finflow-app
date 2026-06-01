import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type TxnType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TxnType;
  amount: number;
  category: string;
  description: string;
  date: string;
  source?: "card" | "cash";
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  period: "monthly";
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline: string;
  icon: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  currency: string;
}

export interface Notifications {
  email: boolean;
  push: boolean;
  weekly: boolean;
}

export interface ConnectedCard {
  bank: string;
  last4: string;
  holder: string;
  connectedAt: string;
}

interface FinanceState {
  authed: boolean;
  profile: UserProfile;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  notifications: Notifications;
  card: ConnectedCard | null;
}

interface FinanceContextValue extends FinanceState {
  login: (email: string, name?: string) => void;
  logout: () => void;
  addTxn: (t: Omit<Transaction, "id">) => void;
  updateTxn: (id: string, t: Partial<Transaction>) => void;
  deleteTxn: (id: string) => void;
  addBudget: (b: Omit<Budget, "id">) => void;
  updateBudget: (id: string, b: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  addGoal: (g: Omit<Goal, "id">) => void;
  updateGoal: (id: string, g: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  setProfile: (p: Partial<UserProfile>) => void;
  setNotifications: (n: Partial<Notifications>) => void;
  connectCard: (info: { bank: string; last4: string; holder: string }) => void;
  disconnectCard: () => void;
}

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

// Simulirane transakcije sa povezane bankovne kartice
function generateCardTransactions(): Transaction[] {
  const uid = () =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  const samples: Omit<Transaction, "id">[] = [
    { type: "income", amount: 95000, category: "Plata", description: "Mesečna plata", date: daysAgo(2), source: "card" },
    { type: "expense", amount: 45000, category: "Kirija", description: "Kirija za stan", date: daysAgo(3), source: "card" },
    { type: "expense", amount: 9500, category: "Namirnice", description: "Maxi supermarket", date: daysAgo(5), source: "card" },
    { type: "expense", amount: 4200, category: "Prevoz", description: "NIS Petrol – gorivo", date: daysAgo(6), source: "card" },
    { type: "expense", amount: 1800, category: "Zabava", description: "Cineplexx", date: daysAgo(7), source: "card" },
    { type: "expense", amount: 3500, category: "Hrana", description: "Restoran Walter", date: daysAgo(10), source: "card" },
    { type: "expense", amount: 2100, category: "Pretplate", description: "Netflix", date: daysAgo(12), source: "card" },
    { type: "expense", amount: 8800, category: "Kupovina", description: "Zara", date: daysAgo(14), source: "card" },
    { type: "expense", amount: 4800, category: "Računi", description: "EPS – struja", date: daysAgo(18), source: "card" },
    { type: "expense", amount: 1500, category: "Zdravlje", description: "Apoteka Benu", date: daysAgo(20), source: "card" },
    { type: "expense", amount: 6200, category: "Namirnice", description: "Idea market", date: daysAgo(21), source: "card" },
    { type: "expense", amount: 2800, category: "Prevoz", description: "CarGo taksi", date: daysAgo(25), source: "card" },
    { type: "income", amount: 95000, category: "Plata", description: "Mesečna plata", date: daysAgo(33), source: "card" },
    { type: "expense", amount: 45000, category: "Kirija", description: "Kirija za stan", date: daysAgo(34), source: "card" },
  ];
  return samples.map((s) => ({ ...s, id: uid() }));
}

const INITIAL: FinanceState = {
  authed: false,
  profile: { name: "Korisnik", email: "", currency: "RSD" },
  transactions: [],
  budgets: [],
  goals: [],
  notifications: { email: true, push: true, weekly: false },
  card: null,
};

const STORAGE_KEY = "finflow-store-v3-sr";

const FinanceCtx = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FinanceState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, []);

  // Sync auth state with Supabase
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setState((s) => ({
        ...s,
        authed: !!user,
        profile: user
          ? {
              ...s.profile,
              email: user.email ?? s.profile.email,
              name:
                (user.user_metadata?.full_name as string) ||
                (user.user_metadata?.name as string) ||
                s.profile.name ||
                user.email?.split("@")[0] ||
                "Korisnik",
              avatar: (user.user_metadata?.avatar_url as string) || s.profile.avatar,
            }
          : s.profile,
      }));
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user;
      if (user) {
        setState((s) => ({
          ...s,
          authed: true,
          profile: {
            ...s.profile,
            email: user.email ?? s.profile.email,
            name:
              (user.user_metadata?.full_name as string) ||
              (user.user_metadata?.name as string) ||
              s.profile.name ||
              user.email?.split("@")[0] ||
              "Korisnik",
            avatar: (user.user_metadata?.avatar_url as string) || s.profile.avatar,
          },
        }));
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const uid = () =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);

  const value: FinanceContextValue = {
    ...state,
    login: (email, name) =>
      setState((s) => ({ ...s, authed: true, profile: { ...s.profile, email, name: name ?? s.profile.name } })),
    logout: () => {
      void supabase.auth.signOut();
      setState((s) => ({ ...s, authed: false }));
    },
    addTxn: (t) => setState((s) => ({ ...s, transactions: [{ ...t, id: uid() }, ...s.transactions] })),
    updateTxn: (id, t) =>
      setState((s) => ({ ...s, transactions: s.transactions.map((x) => (x.id === id ? { ...x, ...t } : x)) })),
    deleteTxn: (id) => setState((s) => ({ ...s, transactions: s.transactions.filter((x) => x.id !== id) })),
    addBudget: (b) => setState((s) => ({ ...s, budgets: [...s.budgets, { ...b, id: uid() }] })),
    updateBudget: (id, b) =>
      setState((s) => ({ ...s, budgets: s.budgets.map((x) => (x.id === id ? { ...x, ...b } : x)) })),
    deleteBudget: (id) => setState((s) => ({ ...s, budgets: s.budgets.filter((x) => x.id !== id) })),
    addGoal: (g) => setState((s) => ({ ...s, goals: [...s.goals, { ...g, id: uid() }] })),
    updateGoal: (id, g) =>
      setState((s) => ({ ...s, goals: s.goals.map((x) => (x.id === id ? { ...x, ...g } : x)) })),
    deleteGoal: (id) => setState((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== id) })),
    setProfile: (p) => setState((s) => ({ ...s, profile: { ...s.profile, ...p } })),
    setNotifications: (n) => setState((s) => ({ ...s, notifications: { ...s.notifications, ...n } })),
    connectCard: (info) =>
      setState((s) => ({
        ...s,
        card: { ...info, connectedAt: new Date().toISOString() },
        transactions: [...generateCardTransactions(), ...s.transactions],
      })),
    disconnectCard: () =>
      setState((s) => ({
        ...s,
        card: null,
        transactions: s.transactions.filter((t) => t.source !== "card"),
      })),
  };

  return <FinanceCtx.Provider value={value}>{children}</FinanceCtx.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceCtx);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}

export const CATEGORIES = [
  "Plata", "Honorar", "Investicija", "Poklon",
  "Kirija", "Namirnice", "Hrana", "Prevoz", "Računi",
  "Zabava", "Pretplate", "Zdravlje", "Kupovina", "Obrazovanje", "Ostalo",
];

export function fmt(amount: number, currency = "RSD") {
  try {
    return new Intl.NumberFormat("sr-Latn-RS", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${Math.round(amount).toLocaleString("sr-Latn-RS")} ${currency}`;
  }
}
