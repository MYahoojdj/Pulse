import { after, NextRequest, NextResponse } from "next/server";
import { SkyRiseBetRejected, observeSkyRiseCrash, settleSkyRiseRound, startSkyRiseRound } from "@/lib/actions/games";

export const maxDuration = 45;

export async function POST(req: NextRequest) {
  const streamResult = req.headers.get("accept")?.includes("application/x-ndjson");

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") throw new SkyRiseBetRejected("Missing wager data.");
    const booked = await startSkyRiseRound(body);
    const serverNow = Date.now();
    if (!streamResult) return NextResponse.json({ ...booked, serverNow });

    const result = observeSkyRiseCrash(booked.roundId);
    // Let the browser settle first. The same round can be recovered if the tab closes.
    after(async () => {
      try {
        await result.catch(() => observeSkyRiseCrash(booked.roundId));
        await new Promise<void>((resolve) => setTimeout(resolve, 2_000));
        await settleSkyRiseRound({ roundId: booked.roundId });
      } catch (error) {
        console.error("[skyrise/recovery]", error);
      }
    });
    const encoder = new TextEncoder();
    let closed = false;
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (message: object) => {
          if (!closed) controller.enqueue(encoder.encode(JSON.stringify(message) + "\n"));
        };

        send({ type: "booked", flightStartedAt: booked.flightStartedAt, serverNow });
        try {
          send({ type: "crashed", ...await result });
        } catch (error) {
          console.error("[skyrise/round]", error);
          send({ type: "retry" });
        } finally {
          if (!closed) controller.close();
        }
      },
      cancel() {
        closed = true;
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson",
        "Cache-Control": "no-store, no-transform",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    if (error instanceof SkyRiseBetRejected || !streamResult) {
      const message = error instanceof Error ? error.message : "Something went wrong";
      return NextResponse.json({ error: message }, { status: streamResult ? 422 : 400 });
    }
    console.error("[skyrise/round]", error);
    return NextResponse.json({ error: "Aviator could not reach the round service." }, { status: 503 });
  }
}
