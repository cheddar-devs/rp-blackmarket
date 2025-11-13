// src/app/page.tsx
import Image from "next/image";
import { cookies } from "next/headers";
import { getDb } from "../lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/auth";
import DeleteItemButton from "@/components/DeleteItemButton";
import { revalidatePath } from "next/cache";
import Link from "next/link";

type Item = {
  _id: string;
  name: string;
  category: string;
  rarity?: string | null;
  price?: string | null;
  description?: string | null;
  photoUrl?: string | null;
  status: "AVAILABLE" | "RESERVED" | "SOLD";
  createdAt?: string;
  updatedAt?: string;
};

type Role = "USER" | "ADMIN";

export const dynamic = "force-dynamic";

/* ---------- helpers ---------- */
async function getItems(): Promise<Item[]> {
  const db = await getDb();
  const docs = await db
    .collection("items")
    .aggregate([
      { $match: { status: { $in: ["AVAILABLE", "RESERVED"] } } },
      { $addFields: { sortKey: { $cond: [{ $eq: ["$status", "AVAILABLE"] }, 0, 1] } } },
      { $sort: { sortKey: 1, createdAt: -1 } },
      { $project: { sortKey: 0 } },
    ])
    .toArray();

  return docs.map((d: any) => ({
    _id: String(d._id),
    name: d.name,
    category: d.category,
    rarity: d.rarity ?? null,
    price: d.price ?? null,
    description: d.description ?? null,
    photoUrl: d.photoUrl ?? null,
    status: d.status,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  }));
}

async function getRole(): Promise<Role | null> {
  const session = await getServerSession(authOptions);
  return ((session?.user as any)?.role as Role) ?? null;
}

async function isUnlocked() {
  const cookieStore = await cookies();
  const c = cookieStore.get("bm_unlocked")?.value;
  return c === "1";
}

async function isHacked() {
  const cookieStore = await cookies();
  const h = cookieStore.get("bm_hacked")?.value;
  return h === "1";
}

/* ---------- server action ---------- */
export async function unlockSite(formData: FormData) {
  "use server";
  const input = String(formData.get("passcode") ?? "");
  const expected = process.env.BLACKMARKET_BASE_PASSWORD || process.env.SITE_PASSWORD || "";

  if (expected && input === expected) {
    const cookieStore = await cookies();
    cookieStore.set("bm_unlocked", "1", { path: "/", maxAge: 60 * 60 * 8 });
  }
  revalidatePath("/");
}

/* ---------- UI bits ---------- */
function ItemCard({
  item,
  canDelete,
}: {
  item: Item;
  canDelete: boolean;
}) {
  return (
    <li className={`card ${item.status === "RESERVED" ? "card--reserved" : ""}`}>
      {canDelete && <DeleteItemButton itemId={item._id} itemName={item.name} />}

      <div className="thumb">
        {item.photoUrl ? (
          <Image src={item.photoUrl} alt={item.name} fill style={{ objectFit: "cover" }} />
        ) : (
          <div className="thumb-placeholder">no photo</div>
        )}
      </div>

      <div className="meta">
        <div className="titleRow">
          <span className="title">{item.name}</span>
          {item.status === "AVAILABLE" ? (
            <span className="badge badge--ok">Available</span>
          ) : (
            <span className="badge badge--warn">Reserved</span>
          )}
        </div>

        <div className="muted">
          {item.category}
          {item.rarity ? ` • ${item.rarity}` : ""}
          {item.price ? ` • ${item.price}` : ""}
        </div>

        {item.description && <div title={item.description}>{item.description}</div>}
      </div>
    </li>
  );
}

/* ---------- page ---------- */
export default async function Home() {
  const unlocked = await isUnlocked();
  const hacked = await isHacked();

  if (!unlocked && !hacked) {
    // Big, dramatic access panel
    return (
      <div className="access-wrapper">
        <div className="access-panel">
          <div className="access-logo" aria-hidden="true">
            ☠️
          </div>

          <div className="access-content">
            <div className="access-title">
              THE BLACK ARK
            </div>
            <p className="muted access-description">
              Underground marketplace • High-value contraband • Enter passcode to access
            </p>

            <form action={unlockSite} className="access-form">
              <input
                id="passcode"
                name="passcode"
                type="password"
                placeholder="Enter access code"
                className="input access-input"
                autoComplete="off"
                required
              />
              <button className="btn btn--primary access-button" type="submit">
                ENTER
              </button>
            </form>

            <div className="access-footer">
              <div className="muted access-hint">
                Set <code>BLACKMARKET_BASE_PASSWORD</code> in your env
              </div>
              <Link href="/hack" className="muted access-link">
                or try something else...
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Unlocked: show inventory
  const [items, role] = await Promise.all([getItems(), getRole()]);
  const canDelete = role === "ADMIN";
  const available = items.filter((i) => i.status === "AVAILABLE");
  const reserved = items.filter((i) => i.status === "RESERVED");

  return (
    <>
      <header className="inventory-header">
        <div className="inventory-title-row">
          <h1 className="h1 inventory-title">
            Market Inventory
          </h1>
          {hacked && (
            <span className="badge badge--hacked">
              🔓 Hacked Access
            </span>
          )}
        </div>
        <p className="muted inventory-description">
          High-value contraband and specialty items. All sales final. No refunds. No questions asked.
          <br />
          <span className="inventory-warning">⚠️ Descriptions may be intentionally vague. Buyer assumes all risk.</span>
        </p>
      </header>

      <section className="section">
        <div className="sectionHead">
          <h2 className="h2">Available Now ({available.length})</h2>
        </div>
        {available.length === 0 ? (
          <p className="muted empty-state">Market is currently empty. Check back soon.</p>
        ) : (
          <ul className="grid">
            {available.map((i) => (
              <ItemCard key={i._id} item={i} canDelete={canDelete} />
            ))}
          </ul>
        )}
      </section>

      <section className="section--secondary">
        <div className="sectionHead">
          <h2 className="h2">Reserved ({reserved.length})</h2>
        </div>
        {reserved.length === 0 ? (
          <p className="muted empty-state">No items currently reserved.</p>
        ) : (
          <ul className="grid">
            {reserved.map((i) => (
              <ItemCard key={i._id} item={i} canDelete={canDelete} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}