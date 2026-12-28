import { restoreAuthSession } from "@/lib/auth-session";
import { parseGlobalLeaderboardEnvelope, type LeaderboardFilters } from "./global-leaderboard-presentation";

export async function getGlobalLeaderboard(filters: LeaderboardFilters, authenticated: boolean, signal: AbortSignal) {
    const path = authenticated ? "/api/dashboard/leaderboard" : "/api/leaderboard";
    const url = path + "?" + new URLSearchParams(filters).toString();
    const request = () => fetch(url, {
        credentials: "same-origin", cache: "no-store", signal, redirect: "error",
        headers: { Accept: "application/json" },
    });
    let response = await request();
    if (authenticated && response.status === 401 && !signal.aborted) {
        const restored = await restoreAuthSession();
        if (restored && !signal.aborted) response = await request();
    }
    if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
    if (!response.ok) throw new Error("Could not load rankings. Please try again.");
    return parseGlobalLeaderboardEnvelope(await response.json(), filters, !authenticated);
}
