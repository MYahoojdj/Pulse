import { NextResponse } from "next/server";
import { ensureUserProfile } from "@/lib/auth/ensure-profile";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const referredBy =
      typeof body?.referralCode === "string" && body.referralCode.trim()
        ? body.referralCode.trim()
        : null;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    const admin = createAdminClient();
    // Keep direct sign-up pre-confirmed regardless of Supabase's email settings.
    const { data: { user }, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { referred_by_code: referredBy },
    });

    if (error) {
      if (/already|registered|exists/i.test(error.message)) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please log in instead." },
          { status: 409 },
        );
      }
      console.error("[auth/register]", error.message);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (!user) throw new Error("Supabase did not return the new user.");

    try {
      await ensureUserProfile(user);
    } catch (err) {
      // Profile and wallet creation rolls back together. Release the email so
      // the user can retry registration if account setup failed.
      const { error: cleanupError } = await admin.auth.admin.deleteUser(user.id);
      if (cleanupError) console.error("[auth/register] account cleanup failed", cleanupError);
      throw err;
    }

    const { data: { session }, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError || !session) {
      console.error("[auth/register] sign-in failed", signInError);
      return NextResponse.json(
        { error: "Your account was created. Please log in to continue." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth/register]", err);
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
