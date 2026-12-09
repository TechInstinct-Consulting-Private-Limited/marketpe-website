
export type KycStatus =
    | "not_started"
    | "consent_pending"
    | "verified"
    | "failed"
    | "expired";

export type OnboardingStep =
    | "mobile_otp"
    | "aadhaar_kyc"
    | "wallet"
    | null;

export interface OnboardingStatus {
    mobileOtp: {
        completed: boolean;
    };

    aadhaarKyc: {
        completed: boolean;
        method: {
            code: string;
            label: string;
        } | null;
        verifiedAt: string | null;
        canSkip: boolean;
    };

    wallet: {
        linked: boolean;
        network: string | null;
        linkedAt: string | null;
        canSkip: boolean;
    };

    onboardingCompleted: boolean;
    nextStep: OnboardingStep;
}

export interface AadhaarKycStatus {
    verificationId: string | null;
    status: KycStatus;
    completed: boolean;
    verifiedAt: string | null;
    canSkip: boolean;
}

export interface DigiLockerInitiation {
    verificationId: string;
    status: "consent_pending";
    authorizationUrl: string;
    expiresInSeconds: number;
}

export interface DigiLockerVerification {
    verificationId: string;
    status: KycStatus;
    completed: boolean;
}
