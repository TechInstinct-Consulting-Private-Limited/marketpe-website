
import { AuthApiError } from "@/lib/auth-api";
import { restoreAuthSession } from "@/lib/auth-session";

import type {
    OnboardingStatus,
    AadhaarKycStatus,
    DigiLockerInitiation,
    DigiLockerVerification,
} from "@/types/kyc";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;



const TRUSTED_DIGILOCKER_HOSTS = new Set([
    "digilocker.meripehchaan.gov.in",
]);



const VALID_KYC_STATUSES = new Set([
    "not_started",
    "consent_pending",
    "verified",
    "failed",
    "expired",
]);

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

type ApiResponse<T> =
    | ApiSuccess<T>
    | ApiFailure;

export class KycApiError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "KycApiError";
    }
}

function assertValidId(id: string): void {
    if (
        typeof id !== "string" ||
        !UUID_PATTERN.test(id)
    ) {
        throw new KycApiError(
            "Invalid verification identifier.",
            "VALIDATION_ERROR",
            400
        );
    }
}



function validateVerificationResponse(
    result: DigiLockerVerification
): DigiLockerVerification {
    assertValidId(result.verificationId);

    if (
        !VALID_KYC_STATUSES.has(result.status) ||
        result.status === "not_started" ||
        typeof result.completed !== "boolean" ||
        result.completed !==
            (result.status === "verified")
    ) {
        throw new KycApiError(
            "Invalid verification service response.",
            "INVALID_RESPONSE",
            502
        );
    }

    return result;
}



async function sendRequest(
    endpoint: string,
    method: "GET" | "POST"
): Promise<Response> {
    try {
        return await fetch(endpoint, {
            method,
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",

            headers: {
                Accept: "application/json",

                ...(method === "POST"
                    ? {
                        "Content-Type":
                            "application/json",
                    }
                    : {}),
            },

            ...(method === "POST"
                ? { body: JSON.stringify({}) }
                : {}),

            signal: AbortSignal.timeout(35000),
        });
    } catch {
        throw new KycApiError(
            "Unable to connect to the verification service. Please try again.",
            "NETWORK_ERROR",
            0
        );
    }
}

async function kycRequest<T>(
    endpoint: string,
    method: "GET" | "POST" = "GET"
): Promise<T> {
    let response = await sendRequest(
        endpoint,
        method
    );

    // Reuse the existing session restoration mechanism.
    if (response.status === 401) {
        try {
            const user = await restoreAuthSession();

            if (!user) {
                throw new KycApiError(
                    "Your session has expired. Please sign in again.",
                    "SESSION_INVALID",
                    401
                );
            }
        } catch (error) {
            if (error instanceof KycApiError) {
                throw error;
            }

            if (
                error instanceof AuthApiError &&
                error.status === 401
            ) {
                throw new KycApiError(
                    "Your session has expired. Please sign in again.",
                    "SESSION_INVALID",
                    401
                );
            }

            throw new KycApiError(
                "Unable to restore your session.",
                "SESSION_RESTORE_FAILED",
                503
            );
        }

        // Retry once after successful session restoration.
        response = await sendRequest(
            endpoint,
            method
        );
    }

    let result: ApiResponse<T>;

    try {
        result = await response.json();
    } catch {
        throw new KycApiError(
            "Invalid verification service response.",
            "INVALID_RESPONSE",
            response.status
        );
    }

    if (!response.ok || result?.success !== true) {
        const error =
            result?.success === false
                ? result.error
                : undefined;

        throw new KycApiError(
            error?.message ??
                "Unable to complete your request.",
            error?.code ?? "KYC_REQUEST_FAILED",
            response.status
        );
    }

    if (
        !result.data ||
        typeof result.data !== "object" ||
        Array.isArray(result.data)
    ) {
        throw new KycApiError(
            "Invalid verification service response.",
            "INVALID_RESPONSE",
            502
        );
    }

    return result.data;
}


export const kycApi = {
    async getOnboardingStatus(): Promise<OnboardingStatus> {
        const result =
            await kycRequest<OnboardingStatus>(
                "/api/onboarding/status"
            );

        if (
            typeof result.mobileOtp?.completed !== "boolean" ||
            typeof result.aadhaarKyc?.completed !== "boolean" ||
            typeof result.aadhaarKyc?.canSkip !== "boolean" ||
            typeof result.wallet?.linked !== "boolean" ||
            typeof result.wallet?.canSkip !== "boolean" ||
            typeof result.onboardingCompleted !== "boolean" ||
            ![
                "mobile_otp",
                "aadhaar_kyc",
                "wallet",
                null,
            ].includes(result.nextStep)
        ) {
            throw new KycApiError(
                "Invalid onboarding status response.",
                "INVALID_RESPONSE",
                502
            );
        }

        return result;
    },

    async getAadhaarStatus(): Promise<AadhaarKycStatus> {
        const result =
            await kycRequest<AadhaarKycStatus>(
                "/api/kyc/aadhaar/status"
            );

        if (
            !VALID_KYC_STATUSES.has(result.status) ||
            typeof result.completed !== "boolean" ||
            typeof result.canSkip !== "boolean" ||
            result.completed !==
                (result.status === "verified") ||
            (
                result.status !== "not_started" &&
                (
                    typeof result.verificationId !== "string" ||
                    !UUID_PATTERN.test(result.verificationId)
                )
            ) ||
            (
                result.status === "not_started" &&
                result.verificationId !== null
            )
        ) {
            throw new KycApiError(
                "Invalid Aadhaar verification status.",
                "INVALID_RESPONSE",
                502
            );
        }

        return result;
    },

    async initiateDigiLocker(): Promise<DigiLockerInitiation> {
        const result =
            await kycRequest<DigiLockerInitiation>(
                "/api/kyc/digilocker/initiate",
                "POST"
            );

        assertValidId(result.verificationId);

        let authorizationUrl: URL;

        try {
            authorizationUrl = new URL(
                result.authorizationUrl
            );
        } catch {
            throw new KycApiError(
                "Invalid DigiLocker authorization URL.",
                "INVALID_AUTHORIZATION_URL",
                502
            );
        }

        if (
            authorizationUrl.protocol !== "https:" ||
            authorizationUrl.username ||
            authorizationUrl.password ||
            authorizationUrl.port ||
            !TRUSTED_DIGILOCKER_HOSTS.has(
                authorizationUrl.hostname.toLowerCase()
            ) ||
            result.status !== "consent_pending" ||
            !Number.isFinite(result.expiresInSeconds) ||
            result.expiresInSeconds <= 0 ||
            result.expiresInSeconds > 7200
        ) {
            throw new KycApiError(
                "Invalid DigiLocker authorization response.",
                "INVALID_AUTHORIZATION_RESPONSE",
                502
            );
        }



        return {
            ...result,
            authorizationUrl: authorizationUrl.href,
        };
    },

    async refreshVerification(
        verificationId: string
    ): Promise<DigiLockerVerification> {
        assertValidId(verificationId);

        const result =
            validateVerificationResponse(
                await kycRequest<DigiLockerVerification>(
                    `/api/kyc/digilocker/${verificationId}/status`,
                    "POST"
                )
            );

        if (result.verificationId !== verificationId) {
            throw new KycApiError(
                "Verification identifier mismatch.",
                "VERIFICATION_MISMATCH",
                409
            );
        }

        return result;
    },

        async refreshBySession(
            sessionId: string
        ): Promise<DigiLockerVerification> {
            assertValidId(sessionId);

            const result =
                validateVerificationResponse(
                    await kycRequest<DigiLockerVerification>(
                        `/api/kyc/digilocker/session/${sessionId}/status`,
                        "POST"
                    )
                );

            return result;
        },
};
