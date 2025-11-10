"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type Role = "ADMIN" | "USER";
type SessionState = {
  isAuthed: boolean;
  role: Role;
  username: string;
  avatarUrl: string | null;
};

type SessionApi = SessionState & {
  signIn: (opts?: Partial<Pick<SessionState, "username" | "avatarUrl">>) => void;
  signOut: () => void;
  promoteToAdmin: () => void;
  demoteAdmin: () => void;
  setProfile: (u: { username?: string; avatarUrl?: string | null }) => void;
};

const STORAGE_KEYS = {
  access: "bm_access", // "1" means authed (from your gate/hack/password flow)
  role: "bm_role",     // "ADMIN" | "USER"
  username: "bm_user", // display name
  avatar: "bm_avatar", // url
};

const defaultState: SessionState = {
  isAuthed: false,
  role: "USER",
  username: "User",
  avatarUrl: null,
};

const SessionCtx = createContext<SessionApi>({
  ...defaultState,
  signIn: () => {},
  signOut: () => {},
  promoteToAdmin: () => {},
  demoteAdmin: () => {},
  setProfile: () => {},
});

function readStateFromStorage(): SessionState {
  try {
    const isAuthed = localStorage.getItem(STORAGE_KEYS.access) === "1";
    const role = (localStorage.getItem(STORAGE_KEYS.role) as Role) || "USER";
    const username = localStorage.getItem(STORAGE_KEYS.username) || "User";
    const avatarUrl = localStorage.getItem(STORAGE_KEYS.avatar) || null;
    return { isAuthed, role, username, avatarUrl };
  } catch {
    return defaultState;
  }
}

export function SessionProviderClient({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>(defaultState);

  // initial load
  useEffect(() => {
    setState(readStateFromStorage());
  }, []);

  // cross-tab sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (
        e.key === STORAGE_KEYS.access ||
        e.key === STORAGE_KEYS.role ||
        e.key === STORAGE_KEYS.username ||
        e.key === STORAGE_KEYS.avatar
      ) {
        setState(readStateFromStorage());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const api = useMemo<SessionApi>(() => {
    return {
      ...state,
      signIn: (opts) => {
        localStorage.setItem(STORAGE_KEYS.access, "1");
        if (opts?.username) localStorage.setItem(STORAGE_KEYS.username, opts.username);
        if (opts?.avatarUrl !== undefined && opts?.avatarUrl !== null) {
          localStorage.setItem(STORAGE_KEYS.avatar, opts.avatarUrl);
        }
        setState(readStateFromStorage());
      },
      signOut: () => {
        localStorage.removeItem(STORAGE_KEYS.access);
        localStorage.removeItem(STORAGE_KEYS.role);
        // keep username/avatar if you want; or clear them:
        // localStorage.removeItem(STORAGE_KEYS.username);
        // localStorage.removeItem(STORAGE_KEYS.avatar);
        setState(readStateFromStorage());
      },
      promoteToAdmin: () => {
        if (localStorage.getItem(STORAGE_KEYS.access) !== "1") return;
        localStorage.setItem(STORAGE_KEYS.role, "ADMIN");
        setState(readStateFromStorage());
      },
      demoteAdmin: () => {
        localStorage.setItem(STORAGE_KEYS.role, "USER");
        setState(readStateFromStorage());
      },
      setProfile: ({ username, avatarUrl }) => {
        if (username !== undefined) localStorage.setItem(STORAGE_KEYS.username, username);
        if (avatarUrl !== undefined) {
          if (avatarUrl === null) localStorage.removeItem(STORAGE_KEYS.avatar);
          else localStorage.setItem(STORAGE_KEYS.avatar, avatarUrl);
        }
        setState(readStateFromStorage());
      },
    };
  }, [state]);

  return <SessionCtx.Provider value={api}>{children}</SessionCtx.Provider>;
}

export function useClientSession() {
  return useContext(SessionCtx);
}
