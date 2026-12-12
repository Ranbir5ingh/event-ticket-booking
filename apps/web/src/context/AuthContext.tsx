"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, tokenStore, User, warmUp } from "@/lib/api";

type AuthCtx = {
  user: User | null; ready: boolean;
  login: (e: string, p: string) => Promise<void>;
  register: (e: string, p: string, role?: string) => Promise<void>;
  logout: () => void;
};
const Ctx = createContext<AuthCtx | null>(null);

function decode(token: string): User | null {
  try {
    const p = JSON.parse(atob(token.split(".")[1]));
    return { id: p.sub, email: p.email, role: p.role };
  } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    warmUp();
    const t = tokenStore.get();
    if (t) setUser(decode(t));
    setReady(true);
  }, []);
  const login = async (e: string, p: string) => { const r = await api.login(e, p); tokenStore.set(r.token); setUser(r.user); };
  const register = async (e: string, p: string, role?: string) => { const r = await api.register(e, p, role); tokenStore.set(r.token); setUser(r.user); };
  const logout = () => { tokenStore.clear(); setUser(null); };
  return <Ctx.Provider value={{ user, ready, login, register, logout }}>{children}</Ctx.Provider>;
}
export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
};
