// src/app/(public)/page.tsx
import Image from "next/image";
import { cookies } from "next/headers";
import { getDb } from "../lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/auth";
import ScheduleVisitButton from "../../components/ScheduleVisitButton";
import DeletePetButton from "@/components/DeletePetButton";
import { revalidatePath } from "next/cache";

type Pet = {
  _id: string;
  name: string;
  species: string;
  breed?: string | null;
  age?: string | null;
  notes?: string | null;
  photoUrl?: string | null;
  status: "AVAILABLE" | "RESERVED" | "ADOPTED";
  createdAt?: string;
  updatedAt?: string;
};

type Role = "USER" | "EMPLOYEE" | "ADMIN";

export const dynamic = "force-dynamic";

/* ---------- helpers ---------- */
async function getPets(): Promise<Pet[]> {
  const db = await getDb();
  const docs = await db
    .collection("pets")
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
    species: d.species,
    breed: d.breed ?? null,
    age: d.age ?? null,
    notes: d.notes ?? null,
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
function PetCard({
  pet,
  canSchedule,
  canDelete,
}: {
  pet: Pet;
  canSchedule: boolean;
  canDelete: boolean;
}) {
  return (
    <li className={`card ${pet.status === "RESERVED" ? "card--reserved" : ""}`} style={{ position: "relative" }}>
      {canDelete && <DeletePetButton petId={pet._id} petName={pet.name} />}

      <div className="thumb">
        {pet.photoUrl ? (
          <Image src={pet.photoUrl} alt={pet.name} fill style={{ objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "#6b7280" }}>
            no photo
          </div>
        )}
      </div>

      <div className="meta">
        <div className="titleRow">
          <span className="title">{pet.name}</span>
          {pet.status === "AVAILABLE" ? (
            <span className="badge badge--ok">Available</span>
          ) : (
            <span className="badge badge--warn">On Hold</span>
          )}
        </div>

        <div className="muted">
          {pet.species}
          {pet.breed ? ` • ${pet.breed}` : ""}
          {pet.age ? ` • ${pet.age}` : ""}
        </div>

        {pet.notes && <div title={pet.notes}>{pet.notes}</div>}

        {canSchedule && (
          <div style={{ marginTop: 12 }}>
            <ScheduleVisitButton petId={pet._id} petName={pet.name} />
          </div>
        )}
      </div>
    </li>
  );
}

/* ---------- page ---------- */
export default async function Home() {
  const unlocked = await isUnlocked();

  if (!unlocked) {
    // Big, dramatic access panel
    return (
      <div
        style={{
          minHeight: "calc(100dvh - 120px)",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          className="card"
          style={{
            width: "min(820px, 92vw)",
            padding: 28,
            borderRadius: 18,
            background:
              "radial-gradient(600px 300px at 10% -20%, rgba(163,230,53,.18), transparent 60%), radial-gradient(800px 500px at 120% 20%, rgba(34,197,94,.14), transparent 55%), linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.03))",
            boxShadow: "0 40px 120px rgba(0,0,0,.5), inset 0 0 0 1px rgba(163,230,53,.12)",
            display: "grid",
            gridTemplateColumns: "120px 1fr",
            gap: 22,
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 16,
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(135deg, var(--brand), var(--brand-2))",
              color: "#0a0f0a",
              fontSize: 56,
              fontWeight: 900,
              boxShadow: "var(--ring)",
              userSelect: "none",
            }}
            aria-hidden
          >
            ☠️
          </div>

          <div>
            <div
              style={{
                fontSize: 42,
                lineHeight: 1.05,
                fontWeight: 900,
                letterSpacing: ".4px",
                marginBottom: 8,
                textShadow: "0 2px 24px rgba(34,197,94,.25)",
              }}
            >
              ACCESS GATE • BLACK&nbsp;ARK
            </div>
            <p className="muted" style={{ marginTop: 4, marginBottom: 18 }}>
              Enter the shared passcode to unlock the market (RP / for fun).
            </p>

            <form action={unlockSite} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input
                id="passcode"
                name="passcode"
                type="password"
                placeholder="Enter passcode"
                className="input"
                autoComplete="off"
                required
                style={{ flex: 1, height: 44, fontSize: 16 }}
              />
              <button className="btn btn--primary" type="submit" style={{ height: 44, paddingInline: 16, fontSize: 16 }}>
                Enter
              </button>
            </form>

            <div className="muted" style={{ marginTop: 10, fontSize: 12 }}>
              Set <code>BLACKMARKET_BASE_PASSWORD</code> (or <code>SITE_PASSWORD</code>) in your env.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Unlocked: show inventory
  const [pets, role] = await Promise.all([getPets(), getRole()]);
  const canSchedule = role === "EMPLOYEE" || role === "ADMIN";
  const canDelete = role === "ADMIN";
  const available = pets.filter((p) => p.status === "AVAILABLE");
  const reserved = pets.filter((p) => p.status === "RESERVED");

  return (
    <>
      <header>
        <h1 className="h1" style={{ fontSize: 32 }}>
          Inventory
        </h1>
        <p className="muted">
          (RP demo) Items below are totally legitimate. On Hold = pending inspection & vibes.
          <br />
          <br />
          <b>* Visuals may not match reality. Definitely not a trap.</b>
        </p>
      </header>

      <section style={{ marginTop: 18 }}>
        <div className="sectionHead">
          <h2 className="h2">Available ({available.length})</h2>
        </div>
        {available.length === 0 ? (
          <p className="muted">Nothing available right now.</p>
        ) : (
          <ul className="grid">
            {available.map((p) => (
              <PetCard key={p._id} pet={p} canSchedule={canSchedule} canDelete={canDelete} />
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: 28 }}>
        <div className="sectionHead">
          <h2 className="h2">On Hold ({reserved.length})</h2>
        </div>
        {reserved.length === 0 ? (
          <p className="muted">No holds currently.</p>
        ) : (
          <ul className="grid">
            {reserved.map((p) => (
              <PetCard key={p._id} pet={p} canSchedule={false} canDelete={canDelete} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
