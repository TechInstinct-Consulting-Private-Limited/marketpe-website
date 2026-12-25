import type { ContestDetailsData } from "./contest-details.types";
import type { useWebsiteMarketQuote } from "@/hooks/useLiveMarketFeed";

type SelectedQuote = ReturnType<typeof useWebsiteMarketQuote>;
const ACTIVE = new Set(["SOON", "OPEN", "LIVE"]);
const PROVIDERS = new Set(["yahoo-chart", "dhan", "dhan-live"]);

function positivePrice(value: unknown): number | null {
    if (typeof value !== "number" &&
        (typeof value !== "string" || !/^\d+(?:\.\d+)?$/.test(value))) return null;
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : null;
}

function validTime(value: number, now: number): boolean {
    return Number.isFinite(value) && value > 0 && value <= now + 5000;
}

const priceFormat = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const dateFormat = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
});

// The parent selects exactly one instrument from the validated WebSocket
// store. Resolve that quote and the API baseline once, without modifying
// contest data, wallet data, or settlement. Both children receive this object.
export function resolveContestMarketSnapshot(
    contest: ContestDetailsData,
    live: SelectedQuote,
    now = Date.now(),
) {
    const baseline = Date.parse(contest.market.observedAt);
    const baselineValid = validTime(baseline, now);
    const candidate = live.quote;
    const candidatePrice = positivePrice(candidate?.value);
    const quote = ACTIVE.has(contest.status) && candidate && candidatePrice !== null &&
        PROVIDERS.has(candidate.provider) && validTime(candidate.observedAt, now) &&
        (!baselineValid || candidate.observedAt >= baseline) ? candidate : null;

    const price = quote ? candidatePrice : positivePrice(contest.market.currentPrice);
    // A missing change on the selected quote must not borrow the change
    // from a different timestamp or get presented as a zero percent move.
    const change = quote ? quote.changePercent : contest.market.changePercent;
    const changePercent = price !== null && typeof change === "number" && Number.isFinite(change) ? change : null;
    const observedAt = price === null ? null : quote ? quote.observedAt : baselineValid ? baseline : null;
    const priceLabel = price === null ? "Unavailable" : priceFormat.format(price);
    const ungrouped = priceLabel.replace(/,/g, "");
    const predictionInput = observedAt !== null && /^\d{1,12}(?:\.\d{1,4})?$/.test(ungrouped)
        && /[1-9]/.test(ungrouped) ? ungrouped : null;
    const points = quote ? quote.history.filter((point) =>
        positivePrice(point.value) !== null && validTime(point.at, now) && point.at <= quote.observedAt
    ) : undefined;
    return {
        priceLabel,
        predictionInput,
        changePercent,
        observedAt,
        updatedAt: observedAt === null ? "Unavailable" : dateFormat.format(observedAt) + " IST",
        label: price === null ? "Market data unavailable" : quote
            ? live.label : observedAt !== null && now - observedAt > 60000 ? "Delayed market quote" : "Last market snapshot",
        direction: quote ? live.direction : null,
        history: points ? points.map((point) => point.value) : contest.market.history.filter((value) => positivePrice(value) !== null),
        times: points ? points.map((point) => point.at) : undefined,
    };
}

export type ContestMarketSnapshot = ReturnType<typeof resolveContestMarketSnapshot>;
