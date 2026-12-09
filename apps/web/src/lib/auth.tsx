"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Order } from "./orders";

/*
 * Accounts are stored in this browser's local storage (passwords are salted
 * and hashed with PBKDF2). This is a front-end demo: accounts and orders are
 * not shared between devices. Replace with a real backend before launch.
 */
export type Profile = {
  name: string;
  region: string;
  phone: string;
  email: string;
  created: string;
};
type Stored = Profile & { salt: string; hash: string };
export type SignUpData = Omit<Profile, "created"> & { password: string };

const USERS = "zoser-users";
const SESSION = "zoser-session";
const ORDERS = "zoser-orders";
function read<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return v === null ? fallback : (v as T);
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 150000 },
    key,
    256,
  );
  return b64(new Uint8Array(bits));
}
const publicProfile = ({ name, region, phone, email, created }: Stored): Profile => ({
  name,
  region,
  phone,
  email,
  created,
});

type AuthApi = {
  user: Profile | null;
  ready: boolean;
  orders: Order[];
  signUp: (data: SignUpData) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => void;
  saveOrder: (order: Order) => void;
};
const Ctx = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);
  const load = useCallback((email: string | null) => {
    const all = read<Order[]>(ORDERS, []);
    setOrders(
      email
        ? all
            .filter((o) => o.userEmail === email)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    );
  }, []);
  useEffect(() => {
    const email = read<string | null>(SESSION, null);
    const stored = email ? read<Record<string, Stored>>(USERS, {})[email] : null;
    if (stored) {
      setUser(publicProfile(stored));
      load(stored.email);
    }
    setReady(true);
  }, [load]);
  const api = useMemo<AuthApi>(
    () => ({
      user,
      ready,
      orders,
      signUp: async (d) => {
        if (!crypto?.subtle) return "Accounts are not available in this browser.";
        const email = d.email.trim().toLowerCase();
        const users = read<Record<string, Stored>>(USERS, {});
        if (users[email])
          return "An account with this email already exists. Please sign in.";
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const stored: Stored = {
          name: d.name.trim(),
          region: d.region,
          phone: d.phone.trim(),
          email,
          created: new Date().toISOString(),
          salt: b64(salt),
          hash: await hashPassword(d.password, salt),
        };
        write(USERS, { ...users, [email]: stored });
        write(SESSION, email);
        setUser(publicProfile(stored));
        load(email);
        return null;
      },
      signIn: async (emailInput, password) => {
        if (!crypto?.subtle) return "Accounts are not available in this browser.";
        const email = emailInput.trim().toLowerCase();
        const stored = read<Record<string, Stored>>(USERS, {})[email];
        const bad = "Incorrect email or password.";
        if (!stored) return bad;
        const salt = Uint8Array.from(atob(stored.salt), (c) => c.charCodeAt(0));
        if ((await hashPassword(password, salt)) !== stored.hash) return bad;
        write(SESSION, email);
        setUser(publicProfile(stored));
        load(email);
        return null;
      },
      signOut: () => {
        try {
          localStorage.removeItem(SESSION);
        } catch {}
        setUser(null);
        setOrders([]);
      },
      saveOrder: (order) => {
        if (!order.userEmail) return;
        write(ORDERS, [...read<Order[]>(ORDERS, []), order]);
        load(order.userEmail);
      },
    }),
    [user, ready, orders, load],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
