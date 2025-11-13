// src/app/api/admin/items/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { getDb, nowIso } from "../../../lib/db";

const ADMIN_IDS = (process.env.ADMIN_DISCORD_IDS ?? "")
  .split(",").map(s => s.trim()).filter(Boolean);

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  const discordId = (session?.user as any)?.discordId;
  const isAdmin = discordId && ADMIN_IDS.includes(discordId);

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, category, rarity, price, description, photoUrl } = body;
  if (!name || !category) {
    return NextResponse.json({ error: "name & category required" }, { status: 400 });
  }

  const db = await getDb();
  await db.collection("items").insertOne({
    name: String(name),
    category: String(category),
    rarity: rarity ? String(rarity) : null,
    price: price ? String(price) : null,
    description: description ? String(description) : null,
    photoUrl: photoUrl ? String(photoUrl) : null,
    status: "AVAILABLE",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });

  return NextResponse.json({ ok: true });
}