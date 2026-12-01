import { randomBytes } from "crypto";
import type { User } from "@supabase/supabase-js";
import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, wallets } from "@/lib/supabase/schema";

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

function identityFromEmail(email: string | undefined, userId: string) {
  const accountName = email?.split("@", 1)[0].split("+", 1)[0] ?? "";
  const displayName = accountName
    .replace(/[._-]+/g, " ")
    .trim()
    .replace(/(?:^|\s)\S/g, (letter) => letter.toUpperCase())
    .slice(0, 40)
    .trimEnd();
  const usernameStem = accountName
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20)
    .replace(/_+$/g, "");

  return {
    displayName: displayName || "Player",
    username: usernameStem.length >= 3
      ? usernameStem
      : `player_${usernameStem || userId.slice(0, 8)}`,
  };
}

export async function ensureUserProfile(
  { id: userId, email, user_metadata: userMetadata }: Pick<User, "id" | "email" | "user_metadata">,
  referralCode?: string,
) {
  const [existing] = await db
    .select({ id: profiles.id, display_name: profiles.display_name })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  const providerName = firstString(
    userMetadata.full_name,
    userMetadata.name,
    userMetadata.preferred_username,
  )?.slice(0, 40);
  const avatarUrl = firstString(userMetadata.avatar_url, userMetadata.picture);

  if (existing) {
    // Backfill for accounts created before we read the provider identity, and
    // for users who linked Google to an existing email/password account.
    if (!existing.display_name && providerName) {
      await db
        .update(profiles)
        .set({
          display_name: providerName,
          ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
          updated_at: new Date(),
        })
        .where(and(
          eq(profiles.id, userId),
          or(isNull(profiles.display_name), eq(profiles.display_name, "")),
        ));
    }
    return;
  }

  let referredBy: string | undefined;
  // Codes are generated as uppercase hex, so normalise what the user typed —
  // otherwise a lowercase code silently resolves to no referrer.
  const referredByCode = firstString(referralCode, userMetadata.referred_by_code)?.toUpperCase();
  if (referredByCode) {
    const [referrer] = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.referral_code, referredByCode))
      .limit(1);
    referredBy = referrer?.id;
  }

  const identity = identityFromEmail(email, userId);

  await db.transaction(async (tx) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      const username = attempt === 0
        ? identity.username
        : `${identity.username.slice(0, 11).replace(/_+$/, "")}_${randomBytes(4).toString("hex")}`;

      // Let PostgreSQL arbitrate concurrent claims on the same username or referral code.
      const [created] = await tx
        .insert(profiles)
        .values({
          id: userId,
          username,
          display_name: providerName ?? identity.displayName,
          referral_code: randomBytes(4).toString("hex").toUpperCase(),
          avatar_url: avatarUrl,
          referred_by: referredBy,
        })
        .onConflictDoNothing()
        .returning({ id: profiles.id });

      if (created) {
        await tx
          .insert(wallets)
          .values({ user_id: userId, currency: "PKR" })
          .onConflictDoNothing({ target: [wallets.user_id, wallets.currency] });
        return;
      }

      // A concurrent request for this user may have created both rows already.
      const [profile] = await tx
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1);
      if (profile) return;
    }

    throw new Error("Could not allocate a unique player profile.");
  });
}
