import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { getOrCreateWallet } from "@/lib/actions/wallet";
import { WITHDRAW_MIN_TOTAL_DEPOSIT } from "@/lib/finance-limits";
import { withdrawals } from "@/lib/supabase/schema";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub as string | undefined;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const wallet = await getOrCreateWallet(userId);
    const balance = Number(wallet.balance);
    const totalDeposited = Number(wallet.total_deposited);

    // Only the zero-balance withdrawal state needs to know whether history exists.
    let hasWithdrawalHistory: boolean | undefined;
    if (balance <= 0 && request.nextUrl.searchParams.has("includeWithdrawalHistory")) {
      const [withdrawal] = await db
        .select({ id: withdrawals.id })
        .from(withdrawals)
        .where(eq(withdrawals.user_id, userId))
        .limit(1);
      hasWithdrawalHistory = Boolean(withdrawal);
    }

    return NextResponse.json({
      balance,
      currency: wallet.currency,
      isLocked: wallet.is_locked,
      hasWithdrawalHistory,
      // Withdrawals stay locked until lifetime deposits clear the threshold.
      totalDeposited,
      withdrawUnlockAt:      WITHDRAW_MIN_TOTAL_DEPOSIT,
      canWithdraw:           totalDeposited >= WITHDRAW_MIN_TOTAL_DEPOSIT,
      depositsNeededToUnlock: Math.max(0, WITHDRAW_MIN_TOTAL_DEPOSIT - totalDeposited),
    });
  } catch (err: unknown) {
    console.error("[wallet/summary]", err);
    return NextResponse.json({ error: "Failed to load wallet" }, { status: 500 });
  }
}
