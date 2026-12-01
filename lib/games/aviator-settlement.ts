import { aviatorRoundFromKey } from "@/lib/skyrise-sequence";
import { MIN_BET, MAX_BET } from "@/lib/finance-limits";

export class AviatorWagerRejected extends Error {}

export type AviatorSettlement = {
  variant: "aviator";
  roundId: string;
  sequenceKey: string;
  bets: Array<{ slot: "A" | "B"; amount: number; autoCashoutAt: number | null }>;
  betOutcomes: Array<{ slot: "A" | "B"; cashedOutAt: number | null }>;
};

export function validateAviatorSettlement(input: AviatorSettlement, now: number, allowPending = false) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.roundId)) throw new AviatorWagerRejected("Invalid round ID");
  if (typeof input.sequenceKey !== "string") throw new AviatorWagerRejected("Invalid sequence key");
  const round = (() => {
    try { return aviatorRoundFromKey(input.sequenceKey); }
    catch { throw new AviatorWagerRejected("Invalid Aviator sequence key"); }
  })();
  if (!allowPending && now < round.crashesAt) throw new AviatorWagerRejected("Round is still flying");
  if (round.crashesAt - now > 60000) throw new AviatorWagerRejected("Round is too far in the future");
  if (now - round.crashesAt > 86400000) throw new AviatorWagerRejected("Round is too old to settle");
  if (!Array.isArray(input.bets) || input.bets.length < 1 || input.bets.length > 2 || !Array.isArray(input.betOutcomes)) throw new AviatorWagerRejected("Invalid bets");
  const slots = new Set<string>();
  const outcomes = input.bets.map((bet) => {
    if (!bet || !["A", "B"].includes(bet.slot) || slots.has(bet.slot)) throw new AviatorWagerRejected("Invalid bet slot");
    slots.add(bet.slot);
    if (!Number.isFinite(bet.amount) || bet.amount < MIN_BET || bet.amount > MAX_BET || Math.abs(bet.amount * 100 - Math.round(bet.amount * 100)) > 0.000001) throw new AviatorWagerRejected("Invalid bet amount");
    if (bet.autoCashoutAt != null && (!Number.isFinite(bet.autoCashoutAt) || bet.autoCashoutAt <= 1 || bet.autoCashoutAt > 100)) throw new AviatorWagerRejected("Invalid auto cashout");
    const claims = input.betOutcomes.filter((outcome) => outcome?.slot === bet.slot);
    if (claims.length !== 1) throw new AviatorWagerRejected("Missing or duplicate bet outcome");
    const claim = claims[0].cashedOutAt;
    if (claim != null && (!Number.isFinite(claim) || claim < 1 || claim >= round.crashAt)) throw new AviatorWagerRejected("Invalid cashout multiplier");
    const automatic = bet.autoCashoutAt != null && bet.autoCashoutAt < round.crashAt ? bet.autoCashoutAt : null;
    const cashout = automatic == null ? claim : claim == null ? automatic : Math.min(claim, automatic);
    const payout = cashout == null ? 0 : Math.round(bet.amount * cashout * 100) / 100;
    return { ...bet, cashedOutAt: cashout, payout, profit: Math.round((payout - bet.amount) * 100) / 100 };
  });
  if (input.betOutcomes.length !== outcomes.length) throw new AviatorWagerRejected("Unexpected bet outcome");
  return { round, outcomes, stake: Math.round(outcomes.reduce((sum, bet) => sum + bet.amount, 0) * 100) / 100, payout: Math.round(outcomes.reduce((sum, bet) => sum + bet.payout, 0) * 100) / 100 };
}

/** Keep one early request open until its exact clock round is eligible. */
export async function waitForAviatorCrash(
  crashesAt: number,
  clock: () => number = Date.now,
  delay: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
) {
  for (;;) {
    const remaining = crashesAt - clock();
    if (remaining <= 0) return;
    if (remaining > 60000) throw new AviatorWagerRejected("Round is too far in the future");
    await delay(remaining + 25);
  }
}
