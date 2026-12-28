// The same presentation contract is used by the Mobile and Website Practice
// leaderboard. Never infer ranks from rounded accuracy, and never show names
// that were not already masked by the server.
export const LEADERBOARD_PERIODS = [
    { value: "DAILY", label: "Daily" },
    { value: "WEEKLY", label: "Weekly" },
    { value: "MONTHLY", label: "Monthly" },
    { value: "ALL_TIME", label: "All Time" },
] as const;

export type LeaderboardPeriod = typeof LEADERBOARD_PERIODS[number]["value"];
export type LeaderboardFilters = { period: LeaderboardPeriod; instrument: string };
export type LeaderboardPlayer = {
    position: number; rank: number; name: string; played: number; wins: number; losses: number;
    accuracy: string; winRate: string; totalReward: string; isCurrentUser: boolean;
};
export type LeaderboardData = LeaderboardFilters & {
    mode: "practice"; currency: "DEMO_USDT"; rankingPolicy: "WINS_ACCURACY_V1";
    timezone: "Asia/Kolkata"; startAt: string | null; endAt: string | null; asOf: string;
    totalPlayers: number; limit: 100; instruments: { code: string; name: string }[];
    entries: LeaderboardPlayer[]; currentUser: LeaderboardPlayer | null;
};

const PERIODS: readonly string[] = LEADERBOARD_PERIODS.map(item => item.value);
const CODE = /^[A-Z0-9^][A-Z0-9 ^_.:/-]{0,39}$/i;
const MASKED_NAME = /^\p{L}•••(?: \p{L}•••)?$/u;
const AMOUNT = /^\d+\.\d{6}$/;
const PERCENT = /^\d{1,3}\.\d{2}$/;

function fail(): never { throw new Error("Invalid Practice leaderboard response."); }
function record(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return fail();
    return value as Record<string, unknown>;
}
function count(value: unknown): number {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return fail();
    return value;
}
function date(value: unknown): string {
    if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return fail();
    return value;
}
function percent(value: unknown): string {
    if (typeof value !== "string" || !PERCENT.test(value) || Number(value) > 100) return fail();
    return value;
}
export function isLeaderboardInstrument(value: unknown): value is string {
    return typeof value === "string" && CODE.test(value) && value === value.trim();
}
export function parseLeaderboardFilters(search: URLSearchParams): LeaderboardFilters {
    for (const key of search.keys()) {
        if (!["period", "instrument"].includes(key) || search.getAll(key).length !== 1) {
            throw new Error("Invalid leaderboard filters.");
        }
    }
    const period = search.get("period") ?? "WEEKLY";
    const instrument = search.get("instrument") ?? "ALL";
    if (!PERIODS.includes(period) || !isLeaderboardInstrument(instrument)) {
        throw new Error("Invalid leaderboard filters.");
    }
    return { period: period as LeaderboardPeriod, instrument };
}
function player(value: unknown): LeaderboardPlayer {
    const raw = record(value);
    const position = count(raw.position), rank = count(raw.rank), played = count(raw.played);
    const wins = count(raw.wins), losses = count(raw.losses);
    if (!position || !rank || rank > position || !played || wins + losses !== played ||
        typeof raw.name !== "string" || !(raw.name === "Player" || MASKED_NAME.test(raw.name)) ||
        typeof raw.totalReward !== "string" || !AMOUNT.test(raw.totalReward) ||
        typeof raw.isCurrentUser !== "boolean") return fail();
    return { position, rank, name: raw.name, played, wins, losses, accuracy: percent(raw.accuracy),
        winRate: percent(raw.winRate), totalReward: raw.totalReward, isCurrentUser: raw.isCurrentUser };
}
export function parseGlobalLeaderboard(value: unknown, filters: LeaderboardFilters, publicOnly = false): LeaderboardData {
    const raw = record(value);
    if (raw.mode !== "practice" || raw.currency !== "DEMO_USDT" ||
        raw.rankingPolicy !== "WINS_ACCURACY_V1" || raw.timezone !== "Asia/Kolkata" ||
        raw.period !== filters.period || raw.instrument !== filters.instrument ||
        raw.limit !== 100 || !Array.isArray(raw.entries) || !Array.isArray(raw.instruments)) return fail();
    const asOf = date(raw.asOf);
    const startAt = filters.period === "ALL_TIME" ? null : date(raw.startAt);
    const endAt = filters.period === "ALL_TIME" ? null : date(raw.endAt);
    if (filters.period === "ALL_TIME" && (raw.startAt !== null || raw.endAt !== null)) return fail();
    if (startAt !== null && endAt !== null &&
        (Date.parse(startAt) > Date.parse(asOf) || Date.parse(asOf) >= Date.parse(endAt))) return fail();

    const totalPlayers = count(raw.totalPlayers);
    if (raw.entries.length !== Math.min(totalPlayers, 100)) return fail();
    const entries = raw.entries.map(player);
    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i], previous = entries[i - 1];
        if (entry.position !== i + 1 ||
            (!previous && entry.rank !== 1) ||
            (previous && (entry.rank < previous.rank || entry.wins > previous.wins ||
                (entry.rank === previous.rank && (entry.wins !== previous.wins || entry.accuracy !== previous.accuracy)) ||
                (entry.rank > previous.rank && entry.rank !== entry.position)))) return fail();
    }
    const instruments = raw.instruments.map(item => {
        const instrument = record(item);
        if (!isLeaderboardInstrument(instrument.code) || instrument.code === "ALL" ||
            typeof instrument.name !== "string" || !instrument.name.trim()) return fail();
        return { code: instrument.code, name: instrument.name };
    });
    if (new Set(instruments.map(item => item.code)).size !== instruments.length) return fail();
    const currentUser = raw.currentUser === null ? null : player(raw.currentUser);
    const marked = entries.filter(entry => entry.isCurrentUser);
    if ((publicOnly && (currentUser !== null || marked.length !== 0)) ||
        marked.length > 1 ||
        (currentUser === null && marked.length !== 0) ||
        (currentUser !== null && (!currentUser.isCurrentUser || currentUser.position > totalPlayers ||
            (currentUser.position <= entries.length
                ? marked.length !== 1 || JSON.stringify(marked[0]) !== JSON.stringify(currentUser)
                : marked.length !== 0)))) return fail();

    // Explicit projection: unrecognized properties, user IDs and raw names
    // cannot accidentally be used by either presentation layer.
    return { mode: "practice", currency: "DEMO_USDT", rankingPolicy: "WINS_ACCURACY_V1",
        timezone: "Asia/Kolkata", ...filters, startAt, endAt, asOf,
        totalPlayers, limit: 100, instruments, entries, currentUser };
}
export function parseGlobalLeaderboardEnvelope(value: unknown, filters: LeaderboardFilters, publicOnly = false) {
    const raw = record(value);
    if (raw.success !== true) return fail();
    return parseGlobalLeaderboard(raw.data, filters, publicOnly);
}

// Never manufacture a distinct medal winner when a podium rank is shared.
// The complete ranked list still shows every shared rank from the backend.
export function leaderboardPodium(entries: LeaderboardPlayer[]): LeaderboardPlayer[] {
    const top = entries.filter(entry => entry.rank <= 3);
    if (top.length > 3 || top.some((item, index) => item.rank !== index + 1)) return [];
    return top.length === 3 ? [top[1], top[0], top[2]] : top;
}
export function formatLeaderboardReward(value: unknown): string {
    if (typeof value !== "string" || !AMOUNT.test(value)) return "Unavailable";
    // Aggregate rewards may exceed the size of a single ledger entry.
    const atomic = BigInt(value.replace(".", ""));
    const cents = (atomic + BigInt(5000)) / BigInt(10000);
    if (atomic > BigInt(0) && cents === BigInt(0)) return "<0.01";
    const digits = String(cents / BigInt(100));
    const leading = digits.slice(0, -3);
    const whole = (leading ? leading.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," : "") + digits.slice(-3);
    return whole + "." + String(cents % BigInt(100)).padStart(2, "0");
}
