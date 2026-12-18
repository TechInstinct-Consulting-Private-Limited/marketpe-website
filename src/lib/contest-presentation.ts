import type { UnifiedContest, ContestLifecycleStatus, ContestType } from "@/types/contest";
import type { WebContest } from "@/lib/contest-api";

const STATUSES = new Set<ContestLifecycleStatus>(["SOON", "OPEN", "LIVE", "CLOSED", "SETTLED", "CANCELLED", "DRAFT"]);
const TYPES = new Set<ContestType>(["DAY_OPEN", "ONE_HOUR", "MIDDAY", "CLOSING", "NEXT_DAY_CLOSE", "CUSTOM"]);

function instrumentFromCode(code: string) {
  const normalized = code.toUpperCase();
  if (normalized.includes("BANK")) return "bank" as const;
  if (normalized.includes("SENSEX")) return "sensex" as const;
  return "nifty" as const;
}

export function toUnifiedContest(contest: WebContest): UnifiedContest {
  const observedAt = contest.market.observedAt;
  const observedAtMs = observedAt ? Date.parse(observedAt) : Number.NaN;
  return {
    id: contest.publicId,
    title: contest.title,
    question: contest.question,
    type: TYPES.has(contest.contestType as ContestType) ? contest.contestType as ContestType : "CUSTOM",
    status: STATUSES.has(contest.status as ContestLifecycleStatus) ? contest.status as ContestLifecycleStatus : "CANCELLED",
    mode: "practice",
    market: { instrument: instrumentFromCode(contest.instrument.code), name: contest.instrument.name, symbol: contest.instrument.code, currentPrice: contest.market.currentPrice, changePercent: contest.market.changePercent, chartData: [], provider: contest.market.provider, observedAt, stale: Number.isFinite(observedAtMs) ? Date.now() - observedAtMs > 120000 : true },
    entryFee: contest.entryFee.amount,
    prizePool: contest.prizePool.amount,
    participants: contest.participation.players,
    capacity: contest.participation.capacity,
    fillPercent: contest.participation.fillPercent,
    opensAt: contest.schedule.opensAt ?? "",
    startsAt: contest.schedule.liveAt ?? contest.schedule.opensAt ?? "",
    liveAt: contest.schedule.liveAt,
    endsAt: contest.schedule.closesAt ?? "",
    currency: contest.entryFee.currency,
  };
}

export function formatContestCountdown(target: string | null | undefined, now: number) {
  const timestamp = target ? Date.parse(target) : Number.NaN;
  if (!Number.isFinite(timestamp)) return "Schedule unavailable";
  const seconds = Math.max(0, Math.floor((timestamp - now) / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  return [hours, minutes, seconds % 60]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function contestTimeLabel(contest: UnifiedContest, now: number) {
  if (contest.status === "SOON") return `Opens in ${formatContestCountdown(contest.opensAt, now)}`;
  if (contest.status === "OPEN" && contest.liveAt) return `Live in ${formatContestCountdown(contest.liveAt, now)}`;
  if (contest.status === "OPEN" || contest.status === "LIVE") return `Closes in ${formatContestCountdown(contest.endsAt, now)}`;
  return contest.status === "SETTLED" ? "Results declared" : "Contest unavailable";
}

export function isZeroContestAmount(amount: number | string): boolean {
  return typeof amount === "number"
    ? amount === 0
    : /^0(?:\.0+)?$/.test(amount);
}

export function formatContestAmount(amount: number | string): string {
  if (typeof amount === "number") {
    return new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(amount);
  }

  if (!/^\d+(?:\.\d{1,6})?$/.test(amount)) {
    return "Unavailable";
  }

  const [whole, fraction = ""] = amount.split(".");

  const formattedWhole = new Intl.NumberFormat("en-IN").format(
    BigInt(whole)
  );

  const formattedFraction = fraction
    .replace(/0+$/, "")
    .padEnd(2, "0");

  return `${formattedWhole}.${formattedFraction}`;
}

export function formatContestCurrency(
  amount: number | string,
  currency: "DEMO_USDT"
) {
  return `${formatContestAmount(amount)} ${
    currency === "DEMO_USDT"
      ? "Demo USDT"
      : "Currency unavailable"
  }`;
}
