// src/components/NavBar.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "../app/lib/auth";
import NavBarClient from "./NavBarClient";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function isUnlocked() {
  const cookieStore = await cookies();
  return cookieStore.get("bm_unlocked")?.value === "1";
}

async function isHacked() {
  const cookieStore = await cookies();
  return cookieStore.get("bm_hacked")?.value === "1";
}

export async function lockSite() {
  "use server";
  const cookieStore = await cookies(); 
  cookieStore.delete("bm_unlocked");
  cookieStore.delete("bm_hacked");
  revalidatePath("/");
}

export default async function NavBar() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;
  const unlocked = await isUnlocked();
  const hacked = await isHacked();

  return (
    <NavBarClient
      isAuthed={!!session}
      role={user?.role === "ADMIN" ? "ADMIN" : null}
      username={user?.name ?? user?.discordId ?? "User"}
      avatarUrl={(user as any)?.image ?? (user as any)?.avatarUrl ?? null}
      unlocked={unlocked}
      hacked={hacked}
      LockButton={
        (unlocked || hacked) ? (
          <form action={lockSite}>
            <button className="btn btn--ghost" type="submit" title="Clear access">Lock</button>
          </form>
        ) : null
      }
    />
  );
}