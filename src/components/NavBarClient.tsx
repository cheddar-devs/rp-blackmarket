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
  LockButton,
}: {
  isAuthed: boolean;
  role: "ADMIN" | "EMPLOYEE" | null;
  username?: string;
  avatarUrl?: string | null;
  unlocked: boolean;
  LockButton?: React.ReactNode;
}) {
  const roleLabel = role === "ADMIN" ? "Admin" : role === "EMPLOYEE" ? "Employee" : null;
  const roleClass = role === "ADMIN" ? "badge badge--warn" : role === "EMPLOYEE" ? "badge badge--ok" : "badge";

  return (
    <nav className="nav">
      <div className="nav__inner">
        <Link href="/" className="brand" title="Back to market">
          <span className="brand__logo">☠️</span>
          <span className="brand__text">The Black Ark</span>
        </Link>

        <div className="links">
          <Link href="/" className="link">Home</Link>
          {isAuthed && <Link href="/employee" className="link">Visit Management</Link>}
          {isAuthed && role === "ADMIN" && <Link href="/admin" className="link">Admin</Link>}
        </div>

        <div className="user" style={{ gap: 8 }}>
          {/* unlock status pill */}
          <span className={`badge ${unlocked ? "badge--ok" : ""}`} title="Passcode status">
            {unlocked ? "Access Granted" : "Locked"}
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
                {roleLabel && <span className={roleClass}>{roleLabel}</span>}
              </div>
              <button className="btn btn--ghost" onClick={() => signOut()}>Sign out</button>
            </>
          ) : (
            <button className="btn btn--primary" onClick={() => signIn("discord")}>
              Employee Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
