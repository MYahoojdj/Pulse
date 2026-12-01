import { NextResponse } from "next/server";
import { getAuthProfile } from "@/lib/auth/auth-profile";
import { createClient } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/auth/ensure-profile";
import { isAdminRole } from "@/lib/auth/roles";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    await ensureUserProfile(user);
    const profile = await getAuthProfile(user.id);
    if (!profile) throw new Error("Profile is missing after setup.");

    return NextResponse.json({
      ok: true,
      redirectTo: isAdminRole(profile.role) ? "/admin" : "/",
      isBanned: profile.is_banned,
      banReason: profile.ban_reason,
    });
  } catch (err) {
    console.error("[auth/setup-profile]", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
