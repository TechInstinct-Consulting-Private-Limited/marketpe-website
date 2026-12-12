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

export async function backendDashboardGet<T>(
  status: DashboardStatus
): Promise<T> {
  if (!DASHBOARD_STATUSES.includes(status)) {
    throw new BackendApiError(
      400,
      "INVALID_CONTEST_FILTER",
      "Invalid contest filter."
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${getBackendUrl()}/api/dashboard?status=${status}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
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

  let result: { success?: boolean } & T;

  try {
    result = await response.json();
  } catch {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Invalid backend response."
    );
  }

  if (!result || result.success !== true) {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Unexpected backend response."
    );
  }

  return result;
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

  let response: Response;

  try {
    response = await fetch(
      `${getBackendUrl()}/api/dashboard/contests/${encodeURIComponent(publicId)}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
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

  let result: { success?: boolean } & T;

  try {
    result = await response.json();
  } catch {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Invalid backend response."
    );
  }

  if (!result || result.success !== true) {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Unexpected backend response."
    );
  }

  return result;
}
