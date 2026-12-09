
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
    LoaderCircle,
    ShieldCheck,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import DigiLockerKycScreen from "./DigiLockerKycScreen";

import { kycApi } from "@/lib/kyc-api";
import { routes } from "@/config/routes";
import { getSafeRedirect } from "@/lib/auth-redirect";

import type { OnboardingStatus } from "@/types/kyc";

interface OnboardingFlowProps {
    verificationEnabled: boolean;
}

export default function OnboardingFlow({
    verificationEnabled,
}: OnboardingFlowProps) {
    const router = useRouter();

    const [status, setStatus] =
        useState<OnboardingStatus | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const continueToAccount = useCallback(() => {
        const redirect = new URLSearchParams(
            window.location.search
        ).get("redirect");

        const destination = getSafeRedirect(redirect);

        router.replace(
            destination.split(/[?#]/)[0] === "/onboarding" ||
            destination.startsWith("/kyc/digilocker/callback")
                ? routes.dashboard
                : destination
        );
    }, [router]);

    const loadOnboarding = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result =
                await kycApi.getOnboardingStatus();

            if (
                result.mobileOtp?.completed !== true ||
                typeof result.aadhaarKyc?.completed !== "boolean" ||
                typeof result.wallet?.linked !== "boolean"
            ) {
                throw new Error(
                    "Invalid account onboarding status."
                );
            }

            setStatus(result);

            // Do not repeat completed Aadhaar verification.
            if (result.aadhaarKyc.completed) {
                continueToAccount();
            }
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load your account."
            );
        } finally {
            setLoading(false);
        }
    }, [continueToAccount]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadOnboarding();
        }, 0);

        return () => window.clearTimeout(timer);
    }, [loadOnboarding]);

    return (
        <main className="w-full bg-[#F5F7FA] px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
            <div className="mx-auto max-w-[1200px]">
                <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2 lg:rounded-3xl">

                    <div className="hidden lg:block">
                        <AuthBrandPanel />
                    </div>

                    <div className="flex min-h-[580px] min-w-0 flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">

                        <div className="mx-auto w-full max-w-[440px]">

                            {loading ? (
                                <div
                                    role="status"
                                    className="py-12 text-center"
                                >
                                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E0F8EE]">
                                        <ShieldCheck
                                            size={40}
                                            className="text-[#00865D]"
                                        />
                                    </div>

                                    <h1 className="mt-6 text-2xl font-bold text-[#081C2C]">
                                        Preparing Your Account
                                    </h1>

                                    <p className="mt-3 text-sm leading-6 text-slate-500">
                                        Checking your existing verification
                                        and account status.
                                    </p>

                                    <LoaderCircle
                                        size={26}
                                        className="mx-auto mt-6 animate-spin text-[#00865D] motion-reduce:animate-none"
                                    />
                                </div>
                            ) : error ? (
                                <div className="py-10 text-center">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
                                        <AlertCircle
                                            size={32}
                                            className="text-red-500"
                                        />
                                    </div>

                                    <h1 className="mt-5 text-xl font-bold text-[#081C2C]">
                                        Unable to Load Account
                                    </h1>

                                    <p
                                        role="alert"
                                        className="mt-3 text-sm leading-6 text-slate-500"
                                    >
                                        {error}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            void loadOnboarding();
                                        }}
                                        className="mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#00BF83] text-sm font-bold text-[#062B36]"
                                    >
                                        <RefreshCw size={18} />
                                        Try Again
                                    </button>

                                    <button
                                        type="button"
                                        onClick={continueToAccount}
                                        className="mt-3 min-h-[44px] w-full text-sm font-semibold text-slate-500"
                                    >
                                        Continue to Dashboard
                                    </button>
                                </div>
                            ) : status?.aadhaarKyc.completed ? (
                                <div
                                    role="status"
                                    className="py-12 text-center"
                                >
                                    <LoaderCircle
                                        size={28}
                                        className="mx-auto animate-spin text-[#00865D] motion-reduce:animate-none"
                                    />

                                    <p className="mt-4 text-sm text-slate-500">
                                        Opening your account...
                                    </p>
                                </div>
                            ) : status ? (
                                <DigiLockerKycScreen
                                    verificationEnabled={
                                        verificationEnabled
                                    }
                                    onContinue={continueToAccount}
                                    onSkip={continueToAccount}
                                />
                            ) : null}

                        </div>

                    </div>

                </div>

                <p className="mt-6 text-center text-xs leading-6 text-slate-500">
                    MarketPe | Explore. Predict. Progress.
                </p>
            </div>
        </main>
    );
}
