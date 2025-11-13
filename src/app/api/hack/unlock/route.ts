// src/app/api/hack/unlock/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.set("bm_hacked", "1", { path: "/", maxAge: 60 * 60 * 24 }); // 24 hours
  return NextResponse.json({ success: true });
}