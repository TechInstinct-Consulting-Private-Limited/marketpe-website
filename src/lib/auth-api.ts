export interface AuthenticatedUser {
  id: string;
  mobile: string;
}

export interface AuthenticatedSession {
  authenticated: true;
  user: AuthenticatedUser;
}

export interface MobileContinueResponse {
  next: "OTP" | "MPIN";
}

export interface OtpChallenge {
  challengeId: string;
  expiresAt: string;
  resendAfterSeconds: number;
}

export interface OtpVerificationResponse {
  challengeId: string;
  verified: true;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

async function authRequest<T>(
  endpoint: string,
  method: "GET" | "POST" = "POST",
  body?: Record<string, unknown>
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/auth/${endpoint}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",

      headers: {
        Accept: "application/json",
        ...(method === "POST"
          ? { "Content-Type": "application/json" }
          : {}),
      },

      ...(method === "POST"
        ? { body: JSON.stringify(body ?? {}) }
        : {}),

      signal: AbortSignal.timeout(35000),
    });
  } catch {
    throw new AuthApiError(
      "Unable to connect to the authentication service. Please try again.",
      "NETWORK_ERROR",
      0
    );
  }

  let result: ApiResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new AuthApiError(
      "Invalid response from the authentication service.",
      "INVALID_RESPONSE",
      response.status
    );
  }

  if (!response.ok || result?.success !== true) {
    const error =
      result?.success === false
        ? result.error
        : undefined;

    throw new AuthApiError(
      error?.message ?? "Authentication request failed.",
      error?.code ?? "AUTH_REQUEST_FAILED",
      response.status
    );
  }

  return result.data;
}

export const authApi = {
  continueWithMobile(
    mobile: string
  ): Promise<MobileContinueResponse> {
    return authRequest("mobile/continue", "POST", {
      mobile,
    });
  },

  sendOtp(mobile: string): Promise<OtpChallenge> {
    return authRequest("otp/send", "POST", {
      mobile,
    });
  },

  verifyOtp(
    challengeId: string,
    otp: string
  ): Promise<OtpVerificationResponse> {
    return authRequest("otp/verify", "POST", {
      challengeId,
      otp,
    });
  },

  setupMpin(
    challengeId: string,
    mpin: string,
    confirmMpin: string
  ): Promise<AuthenticatedSession> {
    return authRequest("mpin/setup", "POST", {
      challengeId,
      mpin,
      confirmMpin,
    });
  },

  unlockMpin(
    mobile: string,
    mpin: string
  ): Promise<AuthenticatedSession> {
    return authRequest("mpin/unlock", "POST", {
      mobile,
      mpin,
    });
  },

  getSession(): Promise<AuthenticatedSession> {
    return authRequest("session/me", "GET");
  },

  refreshSession(): Promise<AuthenticatedSession> {
    return authRequest("session/refresh");
  },

  logout(): Promise<{ loggedOut: true }> {
    return authRequest("session/logout");
  },
};