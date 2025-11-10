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


export async function lockSite() {
  "use server";

  const cookieStore = await cookies(); 
  cookieStore.delete("bm_unlocked");

  revalidatePath("/");
}


export default async function NavBar() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any | undefined;
  const unlocked = await isUnlocked();

  return (
    <NavBarClient
      isAuthed={!!session}
      role={user?.role ?? null}
      username={user?.name ?? user?.discordId ?? "User"}
      avatarUrl={(user as any)?.image ?? (user as any)?.avatarUrl ?? null}
      unlocked={unlocked}
      // small server-action form for Lock
      LockButton={
        unlocked ? (
          <form action={lockSite}>
            <button className="btn btn--ghost" type="submit" title="Clear passcode cookie">Lock</button>
          </form>
        ) : null
      }
    />
  );
}
