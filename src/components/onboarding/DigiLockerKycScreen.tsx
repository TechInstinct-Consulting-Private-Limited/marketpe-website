
"use client";

import {
    ArrowRight,
    Check,
    CheckCircle2,
    ShieldCheck,
    LockKeyhole,
    FileCheck2,
    Smartphone,
    LoaderCircle,
    Clock3,
    RefreshCw,
    AlertCircle,
    Fingerprint,
    Wallet,
} from "lucide-react";

import {
    motion,
    useReducedMotion,
} from "motion/react";

import { useKyc } from "@/hooks/useKyc";

interface DigiLockerKycScreenProps {
    onContinue: () => void;
    onSkip: () => void;
    verificationEnabled: boolean;
}

const features = [
    {
        icon: LockKeyhole,
        title: "Secure Verification",
        description:
            "Verify your identity with your consent.",
    },
    {
        icon: FileCheck2,
        title: "Paperless Process",
        description:
            "No manual document uploads required.",
    },
    {
        icon: Smartphone,
        title: "One Account, Everywhere",
        description:
            "Your verification is shared across App and Web.",
    },
];

export default function DigiLockerKycScreen({
    onContinue,
    onSkip,
    verificationEnabled,
}: DigiLockerKycScreenProps) {
    const reduceMotion = useReducedMotion();

    const {
        status,
        isLoading,
        isProcessing,
        error,
        loadStatus,
        initiateVerification,
        checkVerification,
    } = useKyc();

    const isVerified =
        status?.completed === true &&
        status.status === "verified";

    const isPending =
        status?.status === "consent_pending";

    const isRetry =
        status?.status === "failed" ||
        status?.status === "expired";

    const isBusy = isLoading || isProcessing;

    return (
        <motion.div
            initial={{
                opacity: 0,
                y: reduceMotion ? 0 : 12,
            }}
            animate={{
                opacity: 1,
                y: 0,
            }}
            transition={{ duration: 0.25 }}
            className="w-full"
        >
            {/* Onboarding Progress */}

            <div className="mb-8">
                <div className="flex items-center">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00865D] text-white">
                        <Check size={18} />
                    </div>

                    <div className="h-0.5 flex-1 bg-[#00865D]" />

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00865D] text-white ring-4 ring-emerald-50">
                        {isVerified ? (
                            <Check size={18} />
                        ) : (
                            <Fingerprint size={18} />
                        )}
                    </div>

                    <div className="h-0.5 flex-1 bg-slate-200" />

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Wallet size={17} />
                    </div>
                </div>

                <div className="mt-3 flex justify-between text-[11px] font-semibold">
                    <span className="text-[#00865D]">
                        Account
                    </span>

                    <span className="text-[#00865D]">
                        Aadhaar KYC
                    </span>

                    <span className="text-slate-400">
                        Wallet
                    </span>
                </div>
            </div>

            {/* Verification Heading */}

            <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E0F8EE]">
                    {isVerified ? (
                        <CheckCircle2
                            size={42}
                            strokeWidth={1.6}
                            className="text-[#00865D]"
                        />
                    ) : (
                        <ShieldCheck
                            size={42}
                            strokeWidth={1.6}
                            className="text-[#00865D]"
                        />
                    )}
                </div>

                <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#081C2C]">
                    {isVerified
                        ? "Identity Verified!"
                        : "Verify Your Identity"}
                </h1>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
                    {isVerified
                        ? "Your Aadhaar verification is complete. You can continue with your MarketPe account."
                        : "Complete your Aadhaar verification securely using DigiLocker."}
                </p>
            </div>

            {/* DigiLocker Provider Card */}

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <FileCheck2 size={26} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-bold text-[#081C2C]">
                            DigiLocker
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Government of India initiative
                        </p>
                    </div>

                    <ShieldCheck
                        size={22}
                        className="shrink-0 text-[#00865D]"
                    />
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">
                            Verification Status
                        </span>

                        {isLoading ? (
                            <span className="flex items-center gap-1.5 text-xs text-slate-500">
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />
                                Checking
                            </span>
                        ) : isVerified ? (
                            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 size={14} />
                                Verified
                            </span>
                        ) : isPending ? (
                            <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                <Clock3 size={14} />
                                Pending
                            </span>
                        ) : isRetry ? (
                            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                                {status?.status === "expired"
                                    ? "Expired"
                                    : "Failed"}
                            </span>
                        ) : (
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                {status
                                    ? "Not Verified"
                                    : "Unavailable"}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Verification Benefits */}

            {!isVerified && (
                <div className="mt-6 space-y-4">
                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={feature.title}
                                className="flex items-start gap-3"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#00865D]">
                                    <Icon size={18} />
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-[#081C2C]">
                                        {feature.title}
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Pending Verification Notice */}

            {isPending && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                    <Clock3
                        size={20}
                        className="shrink-0 text-amber-600"
                    />

                    <div>
                        <p className="text-xs font-bold text-amber-800">
                            Verification in Progress
                        </p>

                        <p className="mt-1 text-xs leading-6 text-amber-700">
                            Already completed DigiLocker consent?
                            Check your verification status to continue.
                        </p>
                    </div>
                </div>
            )}

            {/* Error Message */}

            {error && (
                <div
                    role="alert"
                    className="mt-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-6 text-red-700"
                >
                    <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                    />

                    <span>{error}</span>
                </div>
            )}

            {!verificationEnabled && !isVerified && (
                <p className="mt-5 rounded-xl bg-slate-100 p-3 text-xs leading-6 text-slate-600">
                    Online verification is currently
                    unavailable. You can continue without
                    completing KYC for now.
                </p>
            )}

            {/* Primary Actions */}

            <div className="mt-7 space-y-3">
                <button
                    type="button"
                    disabled={
                        isBusy ||
                        (
                            !isVerified &&
                            !verificationEnabled &&
                            Boolean(status)
                        )
                    }
                    onClick={() => {
                        if (isVerified) {
                            onContinue();
                        } else if (!status) {
                            void loadStatus();
                        } else if (isPending) {
                            void checkVerification();
                        } else if (verificationEnabled) {
                            void initiateVerification();
                        }
                    }}
                    className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isBusy ? (
                        <>
                            <LoaderCircle
                                size={20}
                                className="animate-spin motion-reduce:animate-none"
                            />

                            {isLoading
                                ? "Checking Status..."
                                : "Please Wait..."}
                        </>
                    ) : isVerified ? (
                        <>
                            Continue
                            <ArrowRight size={19} />
                        </>
                    ) : !status ? (
                        <>
                            <RefreshCw size={18} />
                            Retry Status Check
                        </>
                    ) : isPending ? (
                        <>
                            <RefreshCw size={18} />
                            Check Verification Status
                        </>
                    ) : (
                        <>
                            <ShieldCheck size={20} />

                            {isRetry
                                ? "Retry Verification"
                                : "Verify with DigiLocker"}

                            <ArrowRight size={18} />
                        </>
                    )}
                </button>

                {isPending && verificationEnabled && (
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                            void initiateVerification();
                        }}
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#081C2C] transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Restart Verification
                    </button>
                )}

                {!isVerified && (
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={onSkip}
                        className="min-h-[44px] w-full text-sm font-semibold text-slate-500 transition-colors hover:text-[#00865D] disabled:opacity-50"
                    >
                        Skip for now
                    </button>
                )}
            </div>

            {/* Security Footer */}

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-5">
                <LockKeyhole
                    size={14}
                    className="text-slate-400"
                />

                <span className="text-[11px] text-slate-500">
                    Verification requires your consent
                </span>
            </div>
        </motion.div>
    );
}
