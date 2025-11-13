// src/app/lib/auth.ts
import type { NextAuthOptions } from "next-auth"
import DiscordProvider from "next-auth/providers/discord"
import { getDb, nowIso } from "./db"

const ADMIN_IDS = (process.env.ADMIN_DISCORD_IDS ?? "")
  .split(",").map(s => s.trim()).filter(Boolean)

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: { params: { scope: "identify" } },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "discord") return false

      const discordId = account.providerAccountId
      const isAdmin = ADMIN_IDS.includes(discordId)

      // Only admins can sign in
      if (!isAdmin) return false

      const username = (profile as any)?.username ?? null
      const avatar = (profile as any)?.avatar
        ? `https://cdn.discordapp.com/avatars/${discordId}/${(profile as any).avatar}.png`
        : null

      const db = await getDb()
      const existing = await db.collection("users").findOne({ discordId })

      if (existing) {
        await db.collection("users").updateOne(
          { discordId },
          {
            $set: {
              username,
              avatarUrl: avatar,
              role: "ADMIN",
              updatedAt: nowIso(),
            },
          }
        )
      } else {
        // Create new admin user
        await db.collection("users").insertOne({
          discordId,
          username,
          avatarUrl: avatar,
          role: "ADMIN",
          createdAt: nowIso(),
          updatedAt: nowIso(),
        })
      }

      return true
    },

    async jwt({ token, account }) {
      const discordId =
        account?.provider === "discord"
          ? account.providerAccountId
          : (token as any).discordId

      if (!discordId) return token

      const isAdmin = ADMIN_IDS.includes(discordId)

      if (!isAdmin) {
        delete (token as any).discordId
        delete (token as any).role
        delete (token as any).userId
        return token
      }

      const db = await getDb()
      const user = await db.collection("users").findOne(
        { discordId: String(discordId) },
        { projection: { _id: 1, discordId: 1, role: 1 } }
      )

      if (user) {
        token.userId = String(user._id)
        ;(token as any).discordId = user.discordId
        ;(token as any).role = "ADMIN"
      } else {
        ;(token as any).discordId = String(discordId)
        ;(token as any).role = "ADMIN"
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        ;(session as any).userId = (token as any).userId ?? null
        ;(session.user as any).discordId = (token as any).discordId ?? null
        ;(session.user as any).role = (token as any).role ?? null
      }
      return session
    },
  },
}