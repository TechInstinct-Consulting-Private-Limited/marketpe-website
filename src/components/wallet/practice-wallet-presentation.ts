// The authenticated Practice wallet has a six-decimal Demo USDT ledger.
// Use exact integer arithmetic, not floating point or legacy INR conversion.
const SCALE = BigInt("1000000");
const MAX_ATOMIC = BigInt("9223372036854775807");
const ZERO = BigInt(0);
export const WALLET_PAGE_SIZE = 20;
export const MAX_WALLET_PAGE = 10000;
export const WALLET_FILTERS = ["ALL", "ENTRIES", "REWARDS", "REFUNDS"] as const;
export type WalletFilter = typeof WALLET_FILTERS[number];

export const TRANSACTION_TYPES = {
    WELCOME: { label: "Starting Balance", category: "WELCOME", tone: "credit" },
    ENTRY_RESERVED: { label: "Entry Reserved", category: "ENTRIES", tone: "debit" },
    ENTRY_SETTLED: { label: "Entry Settled", category: "ENTRIES", tone: "neutral" },
    REWARD_CREDITED: { label: "Reward Credited", category: "REWARDS", tone: "credit" },
    ENTRY_REFUNDED: { label: "Entry Refunded", category: "REFUNDS", tone: "credit" },
} as const;

type TransactionType = keyof typeof TRANSACTION_TYPES;

function record(value: unknown): Record<string, unknown> {
    if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid Practice wallet response.");
    return value as Record<string, unknown>;
}

function nonEmpty(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function atomic(value: unknown, signed = false): bigint {
    if (typeof value !== "string" || !/^-?(0|[1-9]\d{0,12})\.\d{6}$/.test(value) || (!signed && value.startsWith("-"))) {
        throw new Error("Invalid Practice wallet amount.");
    }
    const absolute = value.replace(/^-/, "");
    const [whole, fraction] = absolute.split(".");
    const amount = BigInt(whole) * SCALE + BigInt(fraction);
    if (amount > MAX_ATOMIC) throw new Error("Practice wallet amount exceeds its supported limit.");
    return value.startsWith("-") ? -amount : amount;
}

// Round only the UI text, after doing all ledger arithmetic in atomic units.
// An actual non-zero movement must not masquerade as zero.
export function formatWalletAtomic(value: bigint, delta = false) {
    const absolute = value < ZERO ? -value : value;
    const cents = (absolute + BigInt(5000)) / BigInt(10000);
    const sign = value < ZERO ? "−" : delta && value > ZERO ? "+" : "";
    if (absolute > ZERO && cents === ZERO) return sign + "<0.01";
    const digits = String(cents / BigInt(100));
    const leading = digits.slice(0, -3);
    const whole = (leading ? leading.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," : "") + digits.slice(-3);
    const fraction = String(cents % BigInt(100)).padStart(2, "0");
    return sign + whole + "." + fraction;
}

export function formatWalletDisplayAmount(value: unknown, signed = false): string {
    if (typeof value !== "string" || !/^-?(0|[1-9]\d{0,12})(?:\.\d{1,6})?$/.test(value) || (!signed && value.startsWith("-"))) return "Unavailable";
    const [whole, fraction = ""] = value.split(".");
    try {
        return formatWalletAtomic(atomic(whole + "." + fraction.padEnd(6, "0"), signed));
    } catch {
        return "Unavailable";
    }
}

export function presentPracticeWallet(raw: unknown) {
    const response = record(raw);
    const wallet = record(response.wallet);
    if (response.mode !== "practice" || wallet.currency !== "DEMO_USDT") throw new Error("Invalid Practice wallet currency or mode.");
    const available = atomic(wallet.available);
    const reserved = atomic(wallet.reserved);
    return {
        available: formatWalletAtomic(available),
        reserved: formatWalletAtomic(reserved),
        total: formatWalletAtomic(available + reserved),
    };
}

export type PracticeWalletView = ReturnType<typeof presentPracticeWallet>;

export function walletDate(value: unknown): string | null {
    if (typeof value !== "string" || !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) return null;
    const at = Date.parse(value);
    return Number.isFinite(at) ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
    }).format(at) + " IST" : null;
}

export function presentWalletTransaction(raw: unknown) {
    const transaction = record(raw);
    const id = nonEmpty(transaction.id);
    const type = transaction.type;
    if (!id || typeof type !== "string" || !Object.prototype.hasOwnProperty.call(TRANSACTION_TYPES, type)) {
        throw new Error("Invalid Practice wallet transaction.");
    }
    const kind = type as TransactionType;
    const presentation = TRANSACTION_TYPES[kind];
    const amount = atomic(transaction.amount);
    const available = atomic(transaction.availableDelta, true);
    const reserved = atomic(transaction.reservedDelta, true);
    // Each type has an explicit immutable ledger invariant in wallet.service.
    const [expectedAvailable, expectedReserved] = kind === "ENTRY_RESERVED" ? [-amount, amount] :
        kind === "ENTRY_SETTLED" ? [ZERO, -amount] : kind === "ENTRY_REFUNDED" ? [amount, -amount] : [amount, ZERO];
    if (available !== expectedAvailable || reserved !== expectedReserved) {
        throw new Error("Inconsistent Practice wallet transaction.");
    }
    const contest = transaction.contest === null ? null : record(transaction.contest);
    const title = kind === "WELCOME" ? "Practice wallet" : nonEmpty(contest?.title) ?? "Practice contest";
    const date = walletDate(transaction.createdAt);
    if (!date) throw new Error("Invalid Practice wallet transaction date.");
    const settlement = kind === "ENTRY_SETTLED";
    return {
        id,
        type: kind,
        label: presentation.label,
        category: presentation.category,
        tone: settlement || available === ZERO ? "neutral" as const : presentation.tone,
        title,
        date,
        // Settlement consumes the already-reserved amount. Show the actual
        // settled amount, not a second debit or a misleading +0.00 credit.
        amount: formatWalletAtomic(settlement ? amount : available, !settlement),
        detail: settlement ? "From reserved balance" : null,
        reservedChange: reserved === ZERO ? null : formatWalletAtomic(reserved, true),
    };
}

export type WalletTransaction = ReturnType<typeof presentWalletTransaction>;
export type WalletHistory = {
    transactions: WalletTransaction[];
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
};

function count(value: unknown): number {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error("Invalid Practice wallet pagination.");
    return value;
}

export function presentWalletPage(raw: unknown, expectedPage = 1, expectedPageSize = WALLET_PAGE_SIZE): WalletHistory {
    const response = record(raw);
    const pagination = record(response.pagination);
    const page = count(pagination.page);
    const pageSize = count(pagination.pageSize);
    const total = count(pagination.total);
    const totalPages = count(pagination.totalPages);
    if (page !== expectedPage || page < 1 || page > MAX_WALLET_PAGE || pageSize !== expectedPageSize || pageSize < 1 || pageSize > 100 ||
        totalPages !== Math.ceil(total / pageSize) || !Array.isArray(response.transactions) ||
        response.transactions.length !== Math.min(pageSize, Math.max(0, total - (page - 1) * pageSize))) {
        throw new Error("Invalid Practice wallet pagination.");
    }
    const transactions = response.transactions.map(presentWalletTransaction);
    if (new Set(transactions.map((item) => item.id)).size !== transactions.length) throw new Error("Duplicate Practice wallet transaction.");
    return { transactions, page, pageSize, total, totalPages };
}

export function canLoadMore(history: WalletHistory | null): boolean {
    return !!history && history.page < history.totalPages && history.page < MAX_WALLET_PAGE;
}

export function appendWalletPage(history: WalletHistory, next: WalletHistory): WalletHistory {
    if (!canLoadMore(history) || next.page !== history.page + 1 || next.pageSize !== history.pageSize ||
        next.total !== history.total || next.totalPages !== history.totalPages) {
        throw new Error("Wallet activity changed. Refresh to continue.");
    }
    const transactions = [...history.transactions, ...next.transactions];
    if (new Set(transactions.map((item) => item.id)).size !== transactions.length ||
        transactions.length !== Math.min(next.page * next.pageSize, next.total)) {
        throw new Error("Wallet activity changed. Refresh to continue.");
    }
    return { ...next, transactions };
}

// New ledger activity changes offsets, so reset the list to the latest first
// page. An unchanged first page preserves already-loaded older records.
export function refreshWalletHistory(history: WalletHistory | null, first: WalletHistory): WalletHistory {
    if (first.page !== 1) throw new Error("Expected first Practice wallet page.");
    if (history && history.page > 1 && first.total === history.total && first.pageSize === history.pageSize &&
        first.transactions.every((item, index) => history.transactions[index]?.id === item.id)) {
        return { ...history, transactions: [...first.transactions, ...history.transactions.slice(first.transactions.length)] };
    }
    return first;
}

export function filterWalletTransactions(history: WalletHistory | null, filter: WalletFilter) {
    if (history === null) return null;
    return filter === "ALL" ? history.transactions : history.transactions.filter((item) => item.category === filter);
}

// Initialize/check the dedicated wallet before fetching history so a newly
// created welcome transaction isn't missed. Failures are independent.
export async function loadPracticeWalletSnapshot(
    getWallet: () => Promise<unknown>,
    getHistory: (page: number, pageSize: number) => Promise<unknown>,
) {
    const [wallet] = await Promise.allSettled([Promise.resolve().then(getWallet).then(presentPracticeWallet)]);
    const [history] = await Promise.allSettled([
        Promise.resolve().then(() => getHistory(1, WALLET_PAGE_SIZE)).then((raw) => presentWalletPage(raw)),
    ]);
    return { wallet, history };
}
