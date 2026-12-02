import "server-only";

interface BackendSuccessResponse<T> {
  success: true;
  data: T;
}

export class BackendApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "BackendApiError";
  }
}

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

export async function backendGet<T>(
  endpoint: string
): Promise<T> {
  const baseUrl = getBackendUrl();

  let response: Response;

  try {
    response = await fetch(
      `${baseUrl}/api/web/v1/${endpoint}`,
      {
        method: "GET",

        headers: {
          Accept: "application/json",
        },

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

  let result: BackendSuccessResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Invalid response from backend service."
    );
  }

  if (
    !result ||
    result.success !== true ||
    result.data === undefined
  ) {
    throw new BackendApiError(
      502,
      "INVALID_BACKEND_RESPONSE",
      "Unexpected backend response."
    );
  }

  return result.data;
}