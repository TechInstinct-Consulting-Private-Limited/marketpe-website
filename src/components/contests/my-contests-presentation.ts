// Presentation for authenticated Practice records only. All amounts originate
// from the server; no local balance or reward estimation is performed.
export const MY_CONTEST_FILTERS = ["ALL", "ACTIVE", "WON", "LOST", "CANCELLED"] as const;
export type MyContestFilter = typeof MY_CONTEST_FILTERS[number];
type EntryStatus = Exclude<MyContestFilter, "ALL"> | "UNKNOWN";

function object(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown> : {};
}

function text(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function count(value: unknown): number | null {
    if (typeof value === "string" && !/^\d+$/.test(value)) return null;
    if (typeof value !== "number" && typeof value !== "string") return null;
    const n = Number(value);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

function decimal(value: unknown, positive = false): string | null {
    // Decimal strings preserve precision without Number conversion.
    if (typeof value !== "string" || !/^\d{1,18}(?:\.\d{1,6})?$/.test(value)) return null;
    if (positive && !/[1-9]/.test(value)) return null;
    const [whole, fraction = ""] = value.split(".");
    const digits = whole.replace(/^0+(?=\d)/, "");
    const leading = digits.slice(0, -3);
    return (leading ? leading.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," : "")
        + digits.slice(-3) + "." + fraction.replace(/0+$/, "").padEnd(2, "0");
}

function money(value: unknown, currencyValid: boolean): string {
    const formatted = currencyValid ? decimal(value) : null;
    return formatted === null ? "Unavailable" : formatted + " Demo USDT";
}

function validCurrency(value: unknown): boolean {
    // The Practice endpoint is Demo USDT only; reject explicit mismatches.
    return value == null || value === "DEMO_USDT";
}

export function formatMyContestDate(value: unknown): string | null {
    if (typeof value !== "string" || !value.trim()) return null;
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return null;
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
    }).format(date) + " IST";
}

function normalizeStatus(value: unknown): EntryStatus {
    return value === "ACTIVE" || value === "WON" || value === "LOST" || value === "CANCELLED"
        ? value : "UNKNOWN";
}

export function presentMyContest(raw: unknown) {
    const entry = object(raw);
    const id = text(entry.id) ?? (typeof entry.id === "number" && Number.isSafeInteger(entry.id) && entry.id > 0
        ? String(entry.id) : null);
    if (!id) throw new Error("A Practice entry has no valid identifier.");
    const candidate = text(entry.publicId);
    const publicId = candidate && /^[a-z0-9][a-z0-9-]{2,79}$/i.test(candidate) ? candidate : null;
    const instrument = object(entry.instrument);
    const settlement = object(entry.settlement);
    const status = normalizeStatus(entry.entryStatus);
    const completed = status === "WON" || status === "LOST";
    const currencyValid = validCurrency(entry.currency);
    const eligible = entry.winnerEligible === true ? "Qualified" : entry.winnerEligible === false ? "Not Qualified" : null;
    const rank = completed ? count(entry.rank) : null;
    const instrumentName = text(instrument.name) ?? text(instrument.code);
    const title = text(entry.title) ?? instrumentName ?? "Practice contest";
    const metadata = [text(instrument.exchange), text(entry.contestType)?.replaceAll("_", " ")].filter(Boolean).join(" · ");
    const reward = completed ? money(entry.reward, currencyValid) : null;
    return {
        id, publicId, title, instrumentName, metadata, status,
        prediction: decimal(entry.predictionValue, true) ?? "Unavailable",
        entryFee: money(entry.entryFee, currencyValid),
        actual: completed ? decimal(settlement.value, true) ?? "Unavailable" : null,
        reward,
        rank: rank && rank > 0 ? rank : null,
        eligibility: completed ? eligible : null,
        predictionError: completed ? decimal(entry.predictionError) : null,
        settlementSource: completed ? text(settlement.source) : null,
        cancellationReason: status === "CANCELLED"
            ? settlement.cancelledReason === "INSUFFICIENT_PARTICIPANTS"
                ? "Minimum participation requirement was not met."
                : "This contest was cancelled."
            : null,
        joinedAt: formatMyContestDate(entry.joinedAt),
        settledAt: completed || status === "CANCELLED" ? formatMyContestDate(entry.settledAt) : null,
        action: status === "ACTIVE" ? "View Prediction" : completed ? "View Results" : "View Details",
    };
}

export type MyContestCardData = ReturnType<typeof presentMyContest>;

export function presentMyContests(raw: unknown): MyContestCardData[] {
    if (!Array.isArray(raw)) throw new Error("Practice entries could not be confirmed.");
    const seen = new Set<string>();
    return raw.map((entry) => {
        const item = presentMyContest(entry);
        if (seen.has(item.id)) throw new Error("Practice entries contain a duplicate identifier.");
        seen.add(item.id);
        return item;
    });
}

export function myContestCounts(entries: MyContestCardData[]) {
    const counts: Record<MyContestFilter, number> = { ALL: entries.length, ACTIVE: 0, WON: 0, LOST: 0, CANCELLED: 0 };
    for (const entry of entries) if (entry.status !== "UNKNOWN") counts[entry.status]++;
    return counts;
}

export function filterMyContests(entries: MyContestCardData[], filter: MyContestFilter) {
    return filter === "ALL" ? entries : entries.filter((entry) => entry.status === filter);
}

export function presentMyContestWallet(raw: unknown) {
    const wallet = object(object(raw).wallet);
    const currencyValid = validCurrency(wallet.currency);
    return {
        available: money(wallet.available, currencyValid),
        reserved: money(wallet.reserved, currencyValid),
    };
}
