// Home cards may use static instrument metadata, never static prices or charts.
const MARKET_SYMBOLS = {
    NIFTY50: "^NSEI",
    BANKNIFTY: "^NSEBANK",
    SENSEX: "^BSESN",
    NIFTYMIDCAP100: "NIFTY_MIDCAP_100.NS",
} as const;
type MarketCode = keyof typeof MARKET_SYMBOLS;

export type HomeMarketInstrument = {
    id: string; name: string; symbol: string; shortName: string;
    category: "Index"; currency: "INR"; background: string; color: string;
};

// Only instruments currently supported by the same backend feed as contests.
// Metadata is static; prices, change and charts always come from observations.
export const HOME_MARKET_INSTRUMENTS: HomeMarketInstrument[] = [
    { id: "nifty-50", name: "NIFTY 50", symbol: "NSE", shortName: "N", category: "Index", currency: "INR", background: "#DFF7EE", color: "#00865D" },
    { id: "bank-nifty", name: "BANK NIFTY", symbol: "NSE", shortName: "B", category: "Index", currency: "INR", background: "#E3F0FF", color: "#2563EB" },
    { id: "sensex", name: "SENSEX", symbol: "BSE", shortName: "S", category: "Index", currency: "INR", background: "#F0E8FF", color: "#7C3AED" },
    { id: "nifty-midcap-100", name: "NIFTY MIDCAP 100", symbol: "NSE", shortName: "M", category: "Index", currency: "INR", background: "#FFF2DF", color: "#B45309" },
];
const SYMBOLS = new Set<string>(Object.values(MARKET_SYMBOLS));
const PROVIDERS = new Set(["dhan-live", "dhan", "yahoo-chart"]);
const PRIORITY: Record<string, number> = { "dhan-live": 3, dhan: 2, "yahoo-chart": 1 };
const MAX_AGE = 60_000;
const HISTORY_GAP = 5 * 60_000;

export type HomePoint = { at: number; value: number };
export type HomeQuote = {
    value: number; changePercent: number | null; provider: string;
    marketState: string; observedAt: number; history: HomePoint[];
};
export type HomeQuotes = Record<string, HomeQuote>;
export type HomeMarketSnapshot = ReturnType<typeof presentHomeMarket>;

export function homeMarketCode(market: {name: string; category: string; currency: string}): MarketCode | null {
    if (market.category !== "Index" || market.currency !== "INR") return null;
    const name = market.name.trim().toUpperCase().replace(/[\s_-]+/g, "");
    const key = name === "NIFTYBANK" ? "BANKNIFTY" : name === "MIDCAP100" ? "NIFTYMIDCAP100" : name;
    return Object.prototype.hasOwnProperty.call(MARKET_SYMBOLS, key) ? key as MarketCode : null;
}

function record(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function validPrice(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value > 0;
}
function validTime(value: unknown, now: number): value is number {
    return typeof value === "number" && Number.isFinite(value) && value > 0 && now > 0 && value <= now + 5000;
}
function percent(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function marketIndicesUrl(base: string | undefined): URL {
    if (!base) throw new Error("Market service not configured.");
    const url = new URL(base);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("Invalid market service URL.");
    // The existing backend exposes this public endpoint at the origin's /api path.
    return new URL("/api/market/indices", url.origin);
}

export function readHomeMarketResponse(payload: unknown, now: number): HomeQuotes {
    const result = record(payload);
    if (!result || result.success === false || !Array.isArray(result.data)) throw new Error("Invalid market response.");
    const values: HomeQuotes = {};
    for (const item of result.data.slice(0, 100)) {
        const raw = record(item);
        if (!raw || typeof raw.rawSymbol !== "string" || !SYMBOLS.has(raw.rawSymbol) ||
            typeof raw.provider !== "string" || !PROVIDERS.has(raw.provider) || !validPrice(raw.rawValue)) continue;
        const time = raw.exchangeUpdatedAt ?? raw.quoteUpdatedAt;
        if (typeof time !== "string" || !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(time)) continue;
        const at = Date.parse(time);
        if (!validTime(at, now)) continue;
        const quote: HomeQuote = {
            value: raw.rawValue, changePercent: percent(raw.percentChange), provider: raw.provider,
            marketState: typeof raw.marketState === "string" ? raw.marketState.toUpperCase() : "UNKNOWN",
            observedAt: at, history: [{at, value: raw.rawValue}],
        };
        const existing = values[raw.rawSymbol];
        if (!existing || newerQuote(quote, existing)) values[raw.rawSymbol] = quote;
    }
    return values;
}

// Sanitize the public REST payload before the BFF returns it to a browser.
export function serializeHomeQuotes(quotes: HomeQuotes) {
    return Object.entries(quotes).map(([rawSymbol, quote]) => ({
        rawSymbol, rawValue: quote.value, percentChange: quote.changePercent,
        provider: quote.provider, marketState: quote.marketState,
        quoteUpdatedAt: new Date(quote.observedAt).toISOString(),
    }));
}
function newerQuote(candidate: HomeQuote, previous: HomeQuote) {
    return candidate.observedAt > previous.observedAt ||
        (candidate.observedAt === previous.observedAt && PRIORITY[candidate.provider] > PRIORITY[previous.provider]);
}
export function mergeHomeQuotes(previous: HomeQuotes, incoming: HomeQuotes): HomeQuotes {
    const next = {...previous};
    for (const [symbol, quote] of Object.entries(incoming)) {
        const old = previous[symbol];
        if (old && !newerQuote(quote, old)) continue;
        // History contains observed samples only. Do not combine providers,
        // fill missing intervals, invent timestamps or duplicate observations.
        const history = old && old.provider === quote.provider &&
            quote.observedAt - old.observedAt <= HISTORY_GAP ? old.history.filter(p => p.at < quote.observedAt) : [];
        next[symbol] = {...quote, history: [...history, {at: quote.observedAt, value: quote.value}].slice(-120)};
    }
    return next;
}
export function restQuoteFor(quotes: HomeQuotes, code: MarketCode | null) {
    return code ? quotes[MARKET_SYMBOLS[code]] ?? null : null;
}
function verified(quote: HomeQuote | null | undefined, now: number): quote is HomeQuote {
    return !!quote && validPrice(quote.value) && PROVIDERS.has(quote.provider) && validTime(quote.observedAt, now);
}
export function homeHistory(quote: HomeQuote, now: number): HomePoint[] {
    const samples = new Map<number, number>();
    for (const point of quote.history) {
        if (validTime(point.at, now) && point.at <= quote.observedAt && validPrice(point.value)) samples.set(point.at, point.value);
    }
    samples.set(quote.observedAt, quote.value);
    return [...samples].sort(([a], [b]) => a - b).slice(-120).map(([at, value]) => ({at, value}));
}

const priceFormat = new Intl.NumberFormat("en-IN", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const dateFormat = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
});

export function presentHomeMarket(
    code: MarketCode | null,
    stream: {quote: HomeQuote | null; recent: boolean},
    rest: HomeQuote | null,
    now: number,
) {
    const live = code && verified(stream.quote, now) ? stream.quote : null;
    const baseline = code && verified(rest, now) ? rest : null;
    const selected = live && (!baseline || !newerQuote(baseline, live)) ? live : baseline;
    if (!selected) return {
        priceLabel: "Unavailable", changePercent: null, updatedAt: null, history: [] as HomePoint[],
        label: code ? "Market data unavailable" : "Market data not supported", live: false,
    };
    const delayed = now - selected.observedAt > MAX_AGE;
    const closed = selected.marketState.toUpperCase() === "CLOSED";
    const isLive = selected === live && stream.recent && !delayed && !closed &&
        selected.marketState.toUpperCase() === "REGULAR" && selected.provider === "dhan-live";
    return {
        priceLabel: priceFormat.format(selected.value),
        changePercent: percent(selected.changePercent),
        updatedAt: dateFormat.format(selected.observedAt) + " IST",
        label: closed ? "Market closed" : isLive ? "Live market update" : "Last available quote",
        history: homeHistory(selected, now),
        live: isLive,
    };
}
