import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles } from "@/lib/supabase/schema";

export async function getAuthProfile(userId: string) {
  const [profile] = await db
    .select({ role: profiles.role, is_banned: profiles.is_banned, ban_reason: profiles.ban_reason })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  return profile ?? null;
}
