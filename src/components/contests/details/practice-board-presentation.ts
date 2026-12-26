// Validate the server-owned Practice board contract before rendering it.
const providers = new Set(["dhan", "dhan-live", "yahoo-chart", "yahoo-finance"]);
const mask = /^(?:\p{L}\u2022{3})(?: \p{L}\u2022{3})?$/u;
const decimal = (value: unknown): value is string =>
    typeof value === "string" && /^\d{1,18}(?:\.\d{1,8})?$/.test(value);
const positive = (value: unknown): value is string => decimal(value) && /[1-9]/.test(value);
const validDate = (value: unknown): value is string => typeof value === "string" &&
    /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) && Number.isFinite(Date.parse(value));
const ist = (value: string) => new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
}).format(new Date(value)) + " IST";
function invalid(): never { throw new Error("Contest board could not be verified."); }
function record(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return invalid();
    return value as Record<string, unknown>;
}
function exact(value: string) {
    const [whole, fraction = ""] = value.split(".");
    return new Intl.NumberFormat("en-IN").format(BigInt(whole)) + "." + fraction.replace(/0+$/, "").padEnd(2, "0");
}
export type BoardPlayer = {
    id: string; name: string; isCurrentUser: boolean; rank: number | null; prediction: string;
    accuracy: string | null; reward: string | null; status: string; eligibility: boolean | null;
};
export type PracticeBoard = {
    state: "hidden" | "final" | "provisional"; entries: BoardPlayer[]; podium: BoardPlayer[];
    total: number | null; reference: string | null; referenceLabel: string | null;
};
export function presentPracticeBoard(raw: unknown, publicId: string, status: string, now = Date.now()): PracticeBoard {
    const payload = record(raw);
    if (!/^[a-z0-9][a-z0-9-]{2,79}$/i.test(publicId) || payload.publicId !== publicId ||
        payload.mode !== "practice" || payload.currency !== "DEMO_USDT" || payload.status !== status ||
        !Array.isArray(payload.entries)) return invalid();
    const final = status === "SETTLED" && payload.rankingMode === "FINAL";
    const provisional = status === "LIVE" && payload.rankingMode === "PROVISIONAL";
    if (!final && !provisional) {
        if (payload.rankingMode !== "HIDDEN" || payload.entries.length || payload.totalEntries !== null) return invalid();
        return { state: "hidden", entries: [], podium: [], total: null, reference: null, referenceLabel: null };
    }
    const total = payload.totalEntries;
    if (typeof total !== "number" || !Number.isSafeInteger(total) || total < payload.entries.length || payload.entries.length > 101) return invalid();
    const referenceDate = final ? payload.declaredAt : payload.referenceObservedAt;
    const value = payload.referenceValue;
    const reference = positive(value) && validDate(referenceDate) && Date.parse(referenceDate) <= now &&
        (final || (now - Date.parse(referenceDate) <= 20 * 60 * 1000 &&
            typeof payload.referenceProvider === "string" && providers.has(payload.referenceProvider)));
    if (final && !reference) return invalid();
    const seen = new Set<string>();
    let own = 0;
    const entries: BoardPlayer[] = payload.entries.map((rawEntry: unknown) => {
        const row = record(rawEntry);
        const rank = row.rank;
        if (typeof row.id !== "string" || !row.id || seen.has(row.id) ||
            typeof row.name !== "string" || !(row.name === "Player" || mask.test(row.name)) ||
            typeof row.isCurrentUser !== "boolean" || typeof row.status !== "string" ||
            !(final ? ["WON", "LOST"].includes(row.status) : row.status === "ACTIVE") ||
            !positive(row.predictionValue) || (rank !== null &&
                (typeof rank !== "number" || !Number.isSafeInteger(rank) || rank < 1 || rank > total))) return invalid();
        seen.add(row.id);
        if (row.isCurrentUser && ++own > 1) return invalid();
        if (!final && (row.reward !== null || row.predictionError !== null || row.winnerEligible !== null)) return invalid();
        const reward = final && typeof row.reward === "string" && /^(0|[1-9]\d{0,12})\.\d{6}$/.test(row.reward) ? row.reward : null;
        if (final && reward === null) return invalid();
        return {
            id: row.id, name: row.name, isCurrentUser: row.isCurrentUser, status: row.status,
            rank: final || reference ? rank as number | null : null, prediction: exact(row.predictionValue),
            accuracy: reference && decimal(row.accuracy) && Number(row.accuracy) <= 100 ? Number(row.accuracy).toFixed(2) + "%" : null,
            reward, eligibility: final && typeof row.winnerEligible === "boolean" ? row.winnerEligible : null,
        };
    });
    const podium = total === entries.length ? [2, 1, 3].flatMap(rank => {
        const group = entries.filter(entry => entry.rank === rank);
        return group.length === 1 ? group : [];
    }) : [];
    return {
        state: final ? "final" : "provisional", entries, podium, total,
        reference: reference && typeof value === "string" ? exact(value) : null,
        referenceLabel: reference && typeof referenceDate === "string" ?
            (final ? "Declared " : "Market observation ") + ist(referenceDate) : null,
    };
}
