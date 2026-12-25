import { NextResponse } from "next/server";
import { marketIndicesUrl, readHomeMarketResponse, serializeHomeQuotes } from "@/lib/home-market-presentation";

export async function GET() {
    const headers = { "Cache-Control": "no-store" };
    try {
        // Server-only configured origin; no credentials, user URL or auth token
        // are accepted from the browser. Use the existing public market service.
        const url = marketIndicesUrl(process.env.MARKETPE_BACKEND_URL);
        const response = await fetch(url, {
            cache: "no-store", redirect: "error",
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) throw new Error("Market service unavailable.");
        const quotes = readHomeMarketResponse(await response.json(), Date.now());
        return NextResponse.json({ success: true, data: serializeHomeQuotes(quotes) }, { headers });
    } catch {
        return NextResponse.json({ success: false, error: "Market data unavailable." }, { status: 502, headers });
    }
}
