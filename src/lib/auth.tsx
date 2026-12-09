"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, tokenStore } from "./api/client";
import type { User } from "./api/types";

type AuthState = {
  user: User | null;
  status: "loading" | "authenticated" | "guest";
  login: (email: string, password: string, remember?: boolean) => Promise<User>;
  register: (b: Parameters<typeof api.register>[0]) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (u: User) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthState["status"]>("loading");
  const qc = useQueryClient();

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setStatus("guest");
      return;
    }
    try {
      const u = await api.me();
      setUser(u);
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus("guest");
    }
  }, []);

  useEffect(() => {
    // Initial session restore from the stored Bearer token.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    const onUnauth = () => {
      setUser(null);
      setStatus("guest");
    };
    window.addEventListener("raynuc:unauthenticated", onUnauth);
    return () => window.removeEventListener("raynuc:unauthenticated", onUnauth);
  }, [refresh]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      status,
      refresh,
      setUser: (u) => setUser(u),
      login: async (email, password, remember) => {
        const r = await api.login({ email, password, remember });
        if (r.token) tokenStore.set(r.token);
        setUser(r.user);
        setStatus("authenticated");
        qc.clear();
        return r.user;
      },
      register: async (b) => {
        const r = await api.register(b);
        if (r.token) tokenStore.set(r.token);
        setUser(r.user);
        setStatus("authenticated");
        qc.clear();
        return r.user;
      },
      logout: async () => {
        try {
          await api.logout();
        } catch {
          /* token may already be invalid */
        }
        tokenStore.set(null);
        setUser(null);
        setStatus("guest");
        qc.clear();
      },
    }),
    [user, status, refresh, qc],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
