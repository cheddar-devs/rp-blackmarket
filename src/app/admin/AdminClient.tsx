// src/app/admin/AdminClient.tsx
"use client";
import GuardClient from "@/components/GuardClient";
import { useState } from "react";

const CATEGORIES = [
  "Weapons",
  "Electronics",
  "Documents",
  "Pharmaceuticals",
  "Vehicles",
  "Artifacts",
  "Information",
  "Services",
  "Custom",
] as const;

const RARITIES = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
] as const;

type CategoryChoice = typeof CATEGORIES[number];
type RarityChoice = typeof RARITIES[number] | "";

export default function AdminClient() {
  // Items form state
  const [item, setItem] = useState({
    name: "",
    category: "",
    categoryCustom: "",
    rarity: "",
    price: "",
    description: "",
    photoUrl: "",
  });

  // Dropdown state
  const [categoryChoice, setCategoryChoice] = useState<CategoryChoice | "Custom">("Weapons");
  const [rarityChoice, setRarityChoice] = useState<RarityChoice>("");

  // UI state
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function toast(t: string) {
    setMsg(t);
    window.setTimeout(() => setMsg(null), 2200);
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();

    // Resolve category from dropdown vs custom
    const resolvedCategory =
      categoryChoice === "Custom" ? item.categoryCustom.trim() : categoryChoice;

    if (!item.name.trim() || !resolvedCategory) {
      toast("Item name and category are required.");
      return;
    }

    setSaving(true);
    try {
      const r = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name.trim(),
          category: resolvedCategory,
          rarity: rarityChoice || undefined,
          price: item.price?.trim() || undefined,
          description: item.description?.trim() || undefined,
          photoUrl: item.photoUrl?.trim() || undefined,
        }),
      });
      if (!r.ok) {
        const t = await r.text().catch(() => "");
        toast(t || "Error adding item");
        return;
      }
      toast("Item added to market");

      // Reset form
      setItem({ 
        name: "", 
        category: "", 
        categoryCustom: "",
        rarity: "", 
        price: "", 
        description: "", 
        photoUrl: "" 
      });
      setCategoryChoice("Weapons");
      setRarityChoice("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <GuardClient>
      <main className="container" style={{ display: "grid", gap: 16 }}>
        <header className="sectionHead">
          <h1 className="h1">Black Market Admin</h1>
          {msg && (
            <div className="card" role="status" style={{ padding: "8px 10px" }}>
              <strong style={{ marginRight: 6 }}>✓</strong> {msg}
            </div>
          )}
        </header>

        {/* Items card */}
        <section className="card" style={{ alignItems: "stretch", gap: 12 }}>
          <div className="meta" style={{ display: "grid", gap: 8 }}>
            <div className="titleRow">
              <span className="title">Market Items</span>
              <span className="badge">Add New</span>
            </div>
            <p className="muted">
              Add contraband items to the black market inventory.
            </p>

            <form onSubmit={addItem} className="formGrid">
              <label className="field">
                <span className="muted">Item Name</span>
                <input
                  className="input"
                  placeholder="Modified Assault Rifle"
                  value={item.name}
                  onChange={(e) => setItem((p) => ({ ...p, name: e.target.value }))}
                />
              </label>

              {/* Category */}
              <label className="field">
                <span className="muted">Category</span>
                <select
                  className="input"
                  value={categoryChoice}
                  onChange={(e) => {
                    const choice = e.target.value as CategoryChoice | "Custom";
                    setCategoryChoice(choice);
                    if (choice === "Custom") {
                      setItem((p) => ({ ...p, category: "", categoryCustom: "" }));
                    } else {
                      setItem((p) => ({ ...p, category: choice, categoryCustom: "" }));
                    }
                  }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Custom">Custom…</option>
                </select>
                {categoryChoice === "Custom" && (
                  <input
                    className="input"
                    placeholder="Enter category"
                    value={item.categoryCustom}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItem((p) => ({ ...p, categoryCustom: val, category: val }));
                    }}
                    style={{ marginTop: 8 }}
                  />
                )}
              </label>

              {/* Rarity */}
              <label className="field">
                <span className="muted">Rarity (optional)</span>
                <select
                  className="input"
                  value={rarityChoice}
                  onChange={(e) => {
                    const choice = e.target.value as RarityChoice;
                    setRarityChoice(choice);
                    setItem((p) => ({ ...p, rarity: choice || "" }));
                  }}
                >
                  <option value="">— None —</option>
                  {RARITIES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="muted">Price</span>
                <input
                  className="input"
                  placeholder="$50,000 or 500 BTC"
                  value={item.price}
                  onChange={(e) => setItem((p) => ({ ...p, price: e.target.value }))}
                />
              </label>

              <label className="field field--full">
                <span className="muted">Photo URL</span>
                <input
                  className="input"
                  placeholder="https://…"
                  value={item.photoUrl}
                  onChange={(e) => setItem((p) => ({ ...p, photoUrl: e.target.value }))}
                />
              </label>

              <label className="field field--full">
                <span className="muted">Description</span>
                <textarea
                  className="input"
                  placeholder="Untraceable, high-grade materials, perfect condition..."
                  value={item.description}
                  onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))}
                  rows={4}
                />
              </label>

              <div className="actions">
                <button className="btn btn--primary" disabled={saving}>
                  {saving ? "Adding…" : "Add to Market"}
                </button>
              </div>
            </form>
          </div>
        </section>

        <style jsx>{`
          .formGrid {
            display: grid;
            gap: 12px;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .field { display: grid; gap: 6px; }
          .field--full { grid-column: 1 / -1; }
          .actions {
            grid-column: 1 / -1;
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 4px;
          }

          /* Unified dark theme */
          .input,
          select.input,
          textarea.input {
            padding: 10px 12px;
            border-radius: 12px;
            border: 1px solid rgba(255,255,255,0.10);
            background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.02));
            color: var(--text);
            outline: none;
            transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
          }

          .input:hover,
          select.input:hover,
          textarea.input:hover {
            border-color: rgba(220,38,38,0.25);
            background: rgba(255,255,255,.06);
          }

          .input:focus,
          select.input:focus,
          textarea.input:focus {
            border-color: rgba(239,68,68,0.55);
            box-shadow: 0 0 0 2px rgba(220,38,38,.2), 0 10px 30px rgba(0,0,0,.4);
            background: rgba(255,255,255,.08);
          }

          select.input {
            appearance: none;
            cursor: pointer;
            background-color: var(--card);
            color: var(--text);
          }

          textarea.input {
            resize: vertical;
            min-height: 120px;
          }

          .card {
            background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.02));
            border: 1px solid rgba(255,255,255,.10);
            border-radius: 14px;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 12px;
            transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
          }

          .card:hover {
            transform: translateY(-2px);
            border-color: rgba(220,38,38,.25);
            box-shadow: 0 12px 28px rgba(0,0,0,.45),
                        0 0 0 1px rgba(239,68,68,.18) inset;
          }

          .muted { color: var(--muted); }

          @media (max-width: 640px) {
            .formGrid { grid-template-columns: 1fr; }
          }
        `}</style>
      </main>
    </GuardClient>
  );
}