import { NextRequest, NextResponse } from "next/server";
import { settleAviatorRound } from "@/lib/actions/aviator";
import { SkyRiseRoundInFlightError, settleSkyRiseRound } from "@/lib/actions/games";
import { AviatorWagerRejected } from "@/lib/games/aviator-settlement";

export const maxDuration = 90;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.roundId !== "string") {
    return NextResponse.json({ error: "Missing round ID." }, { status: 400 });
  }
  if (body.variant === "aviator") {
    try {
      return NextResponse.json(await settleAviatorRound(body));
    } catch (error) {
      if (error instanceof AviatorWagerRejected) {
        return NextResponse.json({ error: error.message }, { status: 422 });
      }
      console.error("[aviator/settle]", error);
      return NextResponse.json({ error: "Could not confirm the wager balance." }, { status: 503 });
    }
  }
  if (Object.hasOwn(body, "bets")) {
    return NextResponse.json({ error: "Place bets through the round endpoint." }, { status: 400 });
  }

  try {
    return NextResponse.json(await settleSkyRiseRound(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    const status = error instanceof SkyRiseRoundInFlightError ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
