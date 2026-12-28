import { NextResponse } from "next/server";
import { parseGlobalLeaderboardEnvelope, parseLeaderboardFilters, type LeaderboardData } from "@/lib/global-leaderboard-presentation";

const headers = { "Cache-Control": "no-store" };

// All guests share this server-side upstream. Briefly coalesce identical public
// requests so the backend's IP rate limit is not consumed once per visitor.
// No authenticated data is ever cached; expire at the IST period boundary.
const cache = new Map<string, { data: LeaderboardData; expiresAt: number }>();
const pending = new Map<string, Promise<LeaderboardData>>();
const TTL_MS = 30_000;
const MAX_CACHE_KEYS = 128;
class UpstreamUnavailable extends Error {
    readonly status: number;
    constructor(status: number) { super("Leaderboard service unavailable."); this.status = status; }
}
async function loadPublic(url: URL, filters: ReturnType<typeof parseLeaderboardFilters>) {
    const key = url.toString();
    const now = Date.now();
    const cached = cache.get(key);
    if (cached && cached.expiresAt > now) return cached.data;
    cache.delete(key);
    const existing = pending.get(key);
    if (existing) return existing;
    if (pending.size >= 32) throw new UpstreamUnavailable(503);
    const promise = (async () => {
        const response = await fetch(url, {
            cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
            headers: { Accept: "application/json" },
        });
        if (response.status === 429 || response.status === 503) throw new UpstreamUnavailable(response.status);
        if (!response.ok) throw new Error("Leaderboard service unavailable.");
        const data = parseGlobalLeaderboardEnvelope(await response.json(), filters, true);
        const expiresAt = Math.min(Date.now() + TTL_MS, data.endAt === null ? Infinity : Date.parse(data.endAt));
        for (const [entryKey, entry] of cache) if (entry.expiresAt <= Date.now()) cache.delete(entryKey);
        while (cache.size >= MAX_CACHE_KEYS) {
            const first = cache.keys().next();
            if (first.done) break;
            cache.delete(first.value);
        }
        cache.set(key, { data, expiresAt });
        return data;
    })();
    pending.set(key, promise);
    try { return await promise; }
    finally { pending.delete(key); }
}


export async function GET(request: Request) {
    let filters;
    try {
        filters = parseLeaderboardFilters(new URL(request.url).searchParams);
    } catch {
        return NextResponse.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid leaderboard filters." } }, { status: 400, headers });
    }
    try {
        const base = process.env.MARKETPE_BACKEND_URL;
        if (!base) throw new Error("Leaderboard service not configured.");
        const configured = new URL(base);
        if (!["http:", "https:"].includes(configured.protocol) || configured.username || configured.password) {
            throw new Error("Invalid leaderboard service URL.");
        }
        // Fixed public API path, not a user-supplied upstream. Never forward
        // browser cookies, bearer tokens or client-selected identity.
        const url = new URL("/api/leaders/practice/public", configured.origin);
        url.search = new URLSearchParams(filters).toString();
        const data = await loadPublic(url, filters);
        return NextResponse.json({ success: true, data }, { headers });
    } catch (error) {
        const status = error instanceof UpstreamUnavailable ? error.status : 502;
        return NextResponse.json({ success: false, error: { code: "LEADERBOARD_UNAVAILABLE", message: "Could not load rankings. Please try again." } }, { status, headers });
    }
}
