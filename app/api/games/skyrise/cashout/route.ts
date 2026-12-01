import { NextRequest, NextResponse } from "next/server";
import { cashoutSkyRiseBet } from "@/lib/actions/games";

export async function POST(req: NextRequest) {
  try {
    return NextResponse.json(await cashoutSkyRiseBet(await req.json()));
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
