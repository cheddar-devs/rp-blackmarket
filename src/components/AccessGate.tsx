"use client";

import { useState } from "react";

export default function AccessGate() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/access/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await r.json();
      if (data?.granted) {
        location.reload();
      } else {
        setErr("Incorrect passphrase.");
      }
    } catch {
      setErr("Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gate">
      <div className="gate__card">
        <div className="gate__logo">☣</div>
        <h1 className="h1" style={{ margin: 0 }}>Black Market Access</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          Enter the shared passphrase to proceed.
        </p>

        <form onSubmit={unlock} style={{ marginTop: 16, display: "grid", gap: 10 }}>
          <input
            type="password"
            className="input"
            placeholder="Passphrase"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <button className="btn btn--primary" disabled={busy || !password}>
            {busy ? "Checking…" : "Unlock"}
          </button>
          {err && <div className="error">{err}</div>}
        </form>

        <p className="muted" style={{ marginTop: 12, fontSize: 12 }}>
          For staff: you can still use Admin Login once inside.
        </p>
      </div>
      <style jsx>{`
        .gate {
          min-height: 100dvh;
          display: grid;
          place-items: center;
          padding: 24px;
          background:
            radial-gradient(1200px 600px at -10% -20%, rgba(34,197,94,.12), transparent 60%),
            radial-gradient(1000px 500px at 120% 0%, rgba(163,230,53,.14), transparent 55%),
            radial-gradient(800px 600px at 50% 120%, rgba(34,197,94,.08), transparent 60%),
            var(--bg);
        }
        .gate__card {
          width: 100%;
          max-width: 420px;
          padding: 18px 16px 16px;
          border: 1px solid rgba(255,255,255,.10);
          border-radius: 16px;
          background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.02));
          box-shadow: var(--ring);
          text-align: center;
        }
        .gate__logo {
          width: 48px; height: 48px; margin: 0 auto 8px;
          display: grid; place-items: center;
          border-radius: 12px;
          background: linear-gradient(135deg, var(--brand), var(--brand-2));
          color: #0a0f0a; font-weight: 900; font-size: 24px;
          box-shadow: var(--ring);
        }
        .input {
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.05);
          color: var(--text);
          padding: 10px 12px; border-radius: 10px; outline: none;
        }
        .input:focus { box-shadow: 0 0 0 1px rgba(163,230,53,.3) inset; }
        .error { color: #ffbdbd; font-size: 12px; }
      `}</style>
    </div>
  );
}
