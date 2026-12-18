
import "server-only";

import { BackendApiError } from "./backend-api";

export const DASHBOARD_STATUSES = [
  "ALL",
  "SOON",
  "OPEN",
  "LIVE",
] as const;

export type DashboardStatus =
  (typeof DASHBOARD_STATUSES)[number];

export const CONTEST_PUBLIC_ID_PATTERN =
  /^[a-z0-9][a-z0-9-]{2,79}$/i;

const PRACTICE_CURRENCY = "DEMO_USDT";

function getBackendUrl(): string {
  const url = process.env.MARKETPE_BACKEND_URL;

  if (!url) {
    throw new BackendApiError(
      503,
      "BACKEND_NOT_CONFIGURED",
      "Backend service is not configured."
    );
  }

  return url.replace(/\/+$/, "");
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isPracticeContest(value: unknown): boolean {
  return (
    isRecord(value) &&
    value.mode === "practice" &&
    isRecord(value.entryFee) &&
    isRecord(value.prizePool) &&
    value.entryFee.currency === PRACTICE_CURRENCY &&
    value.prizePool.currency === PRACTICE_CURRENCY &&
    typeof value.entryFee.amount === "string" &&
    typeof value.prizePool.amount === "string"
  );
}

function invalidBackendResponse(): never {
  throw new BackendApiError(
    502,
    "INVALID_BACKEND_RESPONSE",
    "Unexpected backend contest response."
  );
}

async function requestDashboard<T>(
  path: string
): Promise<T> {
  const backendUrl = getBackendUrl();

  let response: Response;

  try {
    response = await fetch(
      `${backendUrl}${path}`,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      }
    );
  } catch {
    throw new BackendApiError(
      503,
      "BACKEND_UNAVAILABLE",
      "Backend service is currently unavailable."
    );
  }

  if (!response.ok) {
    throw new BackendApiError(
      response.status,
      "BACKEND_REQUEST_FAILED",
      "Backend request failed."
    );
  }

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    invalidBackendResponse();
  }

  if (
    !isRecord(result) ||
    result.success !== true
  ) {
    invalidBackendResponse();
  }

  return result as T;
}


export async function backendPublicContestsGet<T>(
  status: DashboardStatus
): Promise<T> {
  if (!DASHBOARD_STATUSES.includes(status)) {
    throw new BackendApiError(
      400,
      "INVALID_CONTEST_FILTER",
      "Invalid contest filter."
    );
  }

  const searchParams = new URLSearchParams({
    status,
    page: "1",
    pageSize: "20",
  });

  const result = await requestDashboard<unknown>(
    `/api/web/v1/public/contests?${searchParams.toString()}`
  );

  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    !Array.isArray(result.data.contests) ||
    !result.data.contests.every(isPracticeContest)
  ) {
    invalidBackendResponse();
  }

  return result.data as T;
}


export async function backendDashboardContestGet<T>(
  publicId: string
): Promise<T> {
  if (!CONTEST_PUBLIC_ID_PATTERN.test(publicId)) {
    throw new BackendApiError(
      400,
      "INVALID_CONTEST_ID",
      "Invalid contest identifier."
    );
  }

  const searchParams = new URLSearchParams({
    currency: PRACTICE_CURRENCY,
  });

  const result = await requestDashboard<unknown>(
    `/api/dashboard/contests/${encodeURIComponent(publicId)}?${searchParams.toString()}`
  );

  if (
    !isRecord(result) ||
    result.environment !== "demo" ||
    !isPracticeContest(result.contest)
  ) {
    invalidBackendResponse();
  }

  return result as T;
}
