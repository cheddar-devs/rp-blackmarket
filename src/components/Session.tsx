// src/components/Session.tsx
"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type Role = "ADMIN" | "EMPLOYEE" | null;

type SessionState = {
  isAuthed: boolean;
  role: Role;
  username?: string | null;
  avatarUrl?: string | null;
  login: (opts?: { role?: Role; username?: string; avatarUrl?: string }) => void;
  setAdmin: (on?: boolean) => void;
  logout: () => void;
};

const SessionCtx = createContext<SessionState | null>(null);

const ACCESS_KEY = "bm_access";
const ROLE_KEY = "bm_role";
const NAME_KEY = "bm_name";
const AVATAR_KEY = "bm_avatar";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isAuthed, setIsAuthed] = useState(false);
  const [role, setRole] = useState<Role>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // load from localStorage on mount
  useEffect(() => {
    try {
      const a = localStorage.getItem(ACCESS_KEY);
      const r = (localStorage.getItem(ROLE_KEY) as Role) ?? null;
      const n = localStorage.getItem(NAME_KEY);
      const av = localStorage.getItem(AVATAR_KEY);
      setIsAuthed(a === "1");
      setRole(r ?? null);
      setUsername(n);
      setAvatarUrl(av);
    } catch {
      // ignore
    }
  }, []);

  // keep tabs in sync if needed
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if ([ACCESS_KEY, ROLE_KEY, NAME_KEY, AVATAR_KEY].includes(e.key ?? "")) {
        const a = localStorage.getItem(ACCESS_KEY);
        const r = (localStorage.getItem(ROLE_KEY) as Role) ?? null;
        const n = localStorage.getItem(NAME_KEY);
        const av = localStorage.getItem(AVATAR_KEY);
        setIsAuthed(a === "1");
        setRole(r ?? null);
        setUsername(n);
        setAvatarUrl(av);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = (opts?: { role?: Role; username?: string; avatarUrl?: string }) => {
    localStorage.setItem(ACCESS_KEY, "1");
    if (opts?.role) localStorage.setItem(ROLE_KEY, opts.role);
    if (opts?.username) localStorage.setItem(NAME_KEY, opts.username);
    if (opts?.avatarUrl) localStorage.setItem(AVATAR_KEY, opts.avatarUrl);
    setIsAuthed(true);
    setRole(opts?.role ?? role ?? null);
    setUsername(opts?.username ?? username ?? null);
    setAvatarUrl(opts?.avatarUrl ?? avatarUrl ?? null);
  };

  const setAdmin = (on = true) => {
    const r: Role = on ? "ADMIN" : null;
    if (on) {
      localStorage.setItem(ROLE_KEY, "ADMIN");
    } else {
      localStorage.removeItem(ROLE_KEY);
    }
    setRole(r);
  };

  const logout = () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(NAME_KEY);
    localStorage.removeItem(AVATAR_KEY);
    setIsAuthed(false);
    setRole(null);
    setUsername(null);
    setAvatarUrl(null);
  };

  const value = useMemo<SessionState>(
    () => ({ isAuthed, role, username, avatarUrl, login, setAdmin, logout }),
    [isAuthed, role, username, avatarUrl]
  );

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
