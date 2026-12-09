
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
    ShieldCheck,
    CheckCircle2,
    LoaderCircle,
    AlertCircle,
    Clock3,
    RefreshCw,
    ArrowRight,
} from "lucide-react";

import { kycApi } from "@/lib/kyc-api";
import { routes } from "@/config/routes";

type CallbackStatus =
    | "checking"
    | "verified"
    | "pending"
    | "failed"
    | "error";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export default function DigiLockerCallback() {
    const router = useRouter();

    const [status, setStatus] =
        useState<CallbackStatus>("checking");

    const [message, setMessage] =
        useState("Confirming your Aadhaar verification.");

    const requestInProgress = useRef(false);

    const checkVerification = useCallback(async () => {
        if (requestInProgress.current) return;

        requestInProgress.current = true;

        setStatus("checking");
        setMessage(
            "Confirming your Aadhaar verification."
        );

        try {
            const params = new URLSearchParams(
                window.location.search
            );

            const sessionIds = [
                ...params.getAll("session_id"),
                ...params.getAll("sessionId"),
            ];

            const sessionId = sessionIds[0];

            if (
                sessionIds.length !== 1 ||
                !sessionId ||
                !UUID_PATTERN.test(sessionId)
            ) {
                setStatus("error");

                setMessage(
                    "Invalid verification session. Return to onboarding and check your status."
                );

                return;
            }

            const result =
                await kycApi.refreshBySession(sessionId);

            // Confirm the authoritative account status.
            const accountStatus =
                await kycApi.getAadhaarStatus();

            if (
                accountStatus.completed === true &&
                accountStatus.status === "verified"
            ) {
                setStatus("verified");

                setMessage(
                    "Your Aadhaar verification has been successfully completed."
                );

                return;
            }

            if (
                result.status === "consent_pending" &&
                result.completed === false
            ) {
                setStatus("pending");

                setMessage(
                    "Your verification is still being processed. Please check again."
                );

                return;
            }

            if (
                result.status === "failed" ||
                result.status === "expired"
            ) {
                setStatus("failed");

                setMessage(
                    result.status === "expired"
                        ? "Your verification session has expired. Please start again."
                        : "Verification could not be completed. Please try again."
                );

                return;
            }

            setStatus("error");

            setMessage(
                "Unable to confirm your verification status."
            );

        } catch (error) {
            setStatus("error");

            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to confirm verification."
            );
        } finally {
            requestInProgress.current = false;
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void checkVerification();
        }, 0);

        return () => window.clearTimeout(timer);
    }, [checkVerification]);

    const isVerified = status === "verified";
    const isChecking = status === "checking";
    const isPending = status === "pending";

    const StatusIcon = isVerified
        ? CheckCircle2
        : isChecking
            ? ShieldCheck
            : isPending
                ? Clock3
                : AlertCircle;

    const heading = isVerified
        ? "Identity Verified!"
        : isChecking
            ? "Verifying Your Identity"
            : isPending
                ? "Verification Pending"
                : status === "failed"
                    ? "Verification Incomplete"
                    : "Unable to Confirm Verification";

    const iconStyle = isVerified || isChecking
        ? "bg-[#E0F8EE] text-[#00865D]"
        : isPending
            ? "bg-amber-50 text-amber-600"
            : "bg-red-50 text-red-500";

    return (
        <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F7FA] px-4 py-12">

            <div className="w-full max-w-[480px] rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">

                <div className="mb-8 flex items-center justify-center gap-2 text-xs font-semibold text-[#00865D]">
                    <ShieldCheck size={17} />
                    MarketPe Secure Verification
                </div>

                <div
                    className={`mx-auto flex h-24 w-24 items-center justify-center rounded-3xl ${iconStyle}`}
                >
                    <StatusIcon
                        size={48}
                        strokeWidth={1.6}
                    />
                </div>

                <h1 className="mt-7 text-2xl font-bold tracking-tight text-[#081C2C]">
                    {heading}
                </h1>

                <p
                    aria-live="polite"
                    className="mt-4 text-sm leading-7 text-slate-500"
                >
                    {message}
                </p>

                {isChecking ? (
                    <div
                        role="status"
                        className="mt-8 flex items-center justify-center gap-3 text-sm font-medium text-[#00865D]"
                    >
                        <LoaderCircle
                            size={22}
                            className="animate-spin motion-reduce:animate-none"
                        />

                        Checking verification...
                    </div>
                ) : (
                    <div className="mt-8 space-y-3">

                        <button
                            type="button"
                            onClick={() => {
                                if (
                                    isVerified ||
                                    status === "failed"
                                ) {
                                    router.replace(
                                        routes.onboarding
                                    );
                                } else {
                                    void checkVerification();
                                }
                            }}
                            className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695]"
                        >
                            {isVerified ? (
                                <>
                                    Continue
                                    <ArrowRight size={19} />
                                </>
                            ) : status === "failed" ? (
                                <>
                                    Restart Verification
                                    <ArrowRight size={19} />
                                </>
                            ) : (
                                <>
                                    <RefreshCw size={18} />
                                    Check Again
                                </>
                            )}
                        </button>

                        {!isVerified && (
                            <button
                                type="button"
                                onClick={() => {
                                    router.replace(
                                        routes.onboarding
                                    );
                                }}
                                className="min-h-[44px] w-full text-sm font-semibold text-slate-500 hover:text-[#00865D]"
                            >
                                Back to Onboarding
                            </button>
                        )}

                    </div>
                )}

                <div className="mt-7 border-t border-slate-100 pt-5 text-xs leading-6 text-slate-400">
                    Verification status is confirmed securely
                    through our backend service.
                </div>

            </div>

        </main>
    );
}
