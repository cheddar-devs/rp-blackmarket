// src/components/NavBarClient.tsx
"use client";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import Image from "next/image";

export default function NavBarClient({
  isAuthed,
  role,
  username,
  avatarUrl,
  unlocked,
  hacked,
  LockButton,
}: {
  isAuthed: boolean;
  role: "ADMIN" | null;
  username?: string;
  avatarUrl?: string | null;
  unlocked: boolean;
  hacked: boolean;
  LockButton?: React.ReactNode;
}) {
  const accessBadge = hacked 
    ? { text: "Hacked", class: "badge--hacked" }
    : unlocked 
    ? { text: "Authorized", class: "badge--ok" } 
    : { text: "Locked", class: "badge--warn" };
    
  return (
    <nav className="nav">
      <div className="nav__inner">
        <Link href="/" className="brand" title="The Black Ark">
          <span className="brand__logo">☠️</span>
          <span className="brand__text">THE BLACK ARK</span>
        </Link>
        <div className="links">
          <Link href="/" className="link">Market</Link>
          {isAuthed && role === "ADMIN" && <Link href="/admin" className="link">Admin</Link>}
        </div>
        <div className="user" style={{ gap: 8 }}>
          <span className={`badge ${accessBadge.class}`} title="Access status">
            {accessBadge.text}
          </span>
          {LockButton}
          {isAuthed ? (
            <>
              {avatarUrl ? (
                <Image src={avatarUrl} alt={username ?? "user"} width={28} height={28} className="avatar" />
              ) : (
                <span className="avatar avatar--placeholder">{(username ?? "U").slice(0, 1)}</span>
              )}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <span style={{ fontWeight: 600 }}>{username ?? "User"}</span>
                {role === "ADMIN" && <span className="badge badge--warn">Admin</span>}
              </div>
              <button className="btn btn--ghost" onClick={() => signOut()}>Sign out</button>
            </>
          ) : (
            <button className="btn btn--primary" onClick={() => signIn("discord")}>
              Admin Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}