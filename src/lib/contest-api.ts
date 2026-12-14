import { restoreAuthSession } from "@/lib/auth-session";

export type ContestStatus = "ALL" | "OPEN" | "SOON" | "LIVE";

export type PrizeDistributionTier = {
  label: string;
  startRank: number;
  endRank: number;
  percent: number;
};

export type WebContest = {
  publicId: string;
  title: string;
  question: string;
  contestType: string;
  status: string;
  mode: "practice";
  instrument: {
    code: string;
    name: string;
    exchange: string | null;
    category: string | null;
  };
  market: {
    currentPrice: number | null;
    changePercent: number | null;
    provider: string | null;
    observedAt: string | null;
  };
  entryFee: { amount: number; currency: "DEMO_USDT" | "DEMO_CREDITS" };
  prizePool: { amount: number; currency: "DEMO_USDT" | "DEMO_CREDITS" };
  participation: { players: number; capacity: number; fillPercent: number };
  schedule: { opensAt: string | null; liveAt: string | null; closesAt: string | null };
  prizeDistribution: PrizeDistributionTier[];
  settlement: { source: string | null; value: number | null };
};

export type ContestPage = {
  contests: WebContest[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  filters: { status: ContestStatus; search: string | null };
};

export class ContestApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number
  ) {
    super(message);
  }
}

type ApiFailure = { success: false; error?: { code?: unknown; message?: unknown } };
type ApiSuccess = { success: true; data: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function nullableString(value: unknown) {
  return value === null || isString(value) ? value : null;
}

function nullableNumber(value: unknown) {
  return value === null || isFiniteNumber(value) ? value : null;
}

function invalidResponse(): never {
  throw new ContestApiError("Invalid contest service response.", "INVALID_RESPONSE", 502);
}

function parsePrizeDistribution(value: unknown): PrizeDistributionTier[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((tier) => {
    if (!isRecord(tier) || !isString(tier.label) || !isFiniteNumber(tier.startRank) || !isFiniteNumber(tier.endRank) || !isFiniteNumber(tier.percent)) {
      return [];
    }

    if (!Number.isInteger(tier.startRank) || !Number.isInteger(tier.endRank) || tier.startRank < 1 || tier.endRank < tier.startRank || tier.percent <= 0) {
      return [];
    }

    return [{
      label: tier.label,
      startRank: tier.startRank,
      endRank: tier.endRank,
      percent: tier.percent,
    }];
  });
}

function parseContest(value: unknown): WebContest {
  if (!isRecord(value) || !isString(value.publicId) || !isString(value.title) || !isString(value.question) || !isString(value.contestType) || !isString(value.status) || value.mode !== "practice" || !isRecord(value.instrument) || !isRecord(value.market) || !isRecord(value.entryFee) || !isRecord(value.prizePool) || !isRecord(value.participation) || !isRecord(value.schedule) || !isRecord(value.settlement)) {
    return invalidResponse();
  }

  if (!isString(value.instrument.code) || !isString(value.instrument.name) || !isFiniteNumber(value.entryFee.amount) || !isFiniteNumber(value.prizePool.amount) || !["DEMO_USDT", "DEMO_CREDITS"].includes(String(value.entryFee.currency)) || value.entryFee.currency !== value.prizePool.currency || !isFiniteNumber(value.participation.players) || !isFiniteNumber(value.participation.capacity) || !isFiniteNumber(value.participation.fillPercent)) {
    return invalidResponse();
  }

  const marketPrice = nullableNumber(value.market.currentPrice);
  const marketChange = nullableNumber(value.market.changePercent);

  if (marketPrice === null && value.market.currentPrice !== null || marketChange === null && value.market.changePercent !== null) {
    return invalidResponse();
  }

  return {
    publicId: value.publicId,
    title: value.title,
    question: value.question,
    contestType: value.contestType,
    status: value.status,
    mode: "practice",
    instrument: {
      code: value.instrument.code,
      name: value.instrument.name,
      exchange: nullableString(value.instrument.exchange),
      category: nullableString(value.instrument.category),
    },
    market: {
      currentPrice: marketPrice,
      changePercent: marketChange,
      provider: nullableString(value.market.provider),
      observedAt: nullableString(value.market.observedAt),
    },
    entryFee: { amount: value.entryFee.amount, currency: value.entryFee.currency as "DEMO_USDT" | "DEMO_CREDITS" },
    prizePool: { amount: value.prizePool.amount, currency: value.prizePool.currency as "DEMO_USDT" | "DEMO_CREDITS" },
    participation: { players: value.participation.players, capacity: value.participation.capacity, fillPercent: value.participation.fillPercent },
    schedule: { opensAt: nullableString(value.schedule.opensAt), liveAt: nullableString(value.schedule.liveAt), closesAt: nullableString(value.schedule.closesAt) },
    prizeDistribution: parsePrizeDistribution(value.prizeDistribution),
    settlement: { source: nullableString(value.settlement.source), value: nullableNumber(value.settlement.value) },
  };
}

function parsePage(value: unknown): ContestPage {
  if (!isRecord(value) || !Array.isArray(value.contests) || !isRecord(value.pagination) || !isRecord(value.filters) || !isFiniteNumber(value.pagination.page) || !isFiniteNumber(value.pagination.pageSize) || !isFiniteNumber(value.pagination.total) || !isFiniteNumber(value.pagination.totalPages) || !isString(value.filters.status) || !["ALL", "OPEN", "SOON", "LIVE"].includes(value.filters.status)) {
    return invalidResponse();
  }

  return {
    contests: value.contests.map(parseContest),
    pagination: { page: value.pagination.page, pageSize: value.pagination.pageSize, total: value.pagination.total, totalPages: value.pagination.totalPages },
    filters: { status: value.filters.status as ContestStatus, search: nullableString(value.filters.search) },
  };
}

async function request(
  path: string,
  retry = true,
  signal?: AbortSignal
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(path, { method: "GET", credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }, signal: signal ?? AbortSignal.timeout(30000) });
  } catch {
    throw new ContestApiError("Unable to connect to the contest service.", "NETWORK_ERROR", 0);
  }

  if (response.status === 401 && retry) {
    const user = await restoreAuthSession();
    if (user) return request(path, false, signal);
  }

  let result: ApiSuccess | ApiFailure;
  try {
    result = await response.json() as ApiSuccess | ApiFailure;
  } catch {
    throw new ContestApiError("Invalid contest service response.", "INVALID_RESPONSE", response.status);
  }

  if (!response.ok || result.success !== true) {
    const error = result.success === false ? result.error : undefined;
    throw new ContestApiError(
      isString(error?.message) ? error.message : "Unable to load contests.",
      isString(error?.code) ? error.code : "CONTEST_REQUEST_FAILED",
      response.status
    );
  }

  return result.data;
}

function listQuery(params: { status: ContestStatus; q: string; page: number; pageSize: number }) {
  const query = new URLSearchParams({ status: params.status, page: String(params.page), pageSize: String(params.pageSize) });
  if (params.q.trim()) query.set("q", params.q.trim());
  return query.toString();
}

export const contestApi = {
  async list(params: { status: ContestStatus; q: string; page: number; pageSize: number; signal?: AbortSignal }) {
    return parsePage(await request(`/api/dashboard/contests?${listQuery(params)}`, true, params.signal));
  },
  async get(publicId: string, signal?: AbortSignal) {
    if (!/^[a-z0-9][a-z0-9-]{2,79}$/i.test(publicId)) {
      throw new ContestApiError("Invalid contest identifier.", "VALIDATION_ERROR", 400);
    }
    const data = await request(`/api/dashboard/contests/${encodeURIComponent(publicId)}`, true, signal);
    if (!isRecord(data)) return invalidResponse();
    return parseContest(data.contest);
  },
};
