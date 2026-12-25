"use client";

import { useEffect, useRef, useState } from "react";

import {
    Activity,
    AlertCircle,
    CheckCircle2,
    Clock3,
    ShieldCheck,
    Target,
    TrendingDown,
    TrendingUp,
    X,
} from "lucide-react";

import { formatContestAmount } from "@/lib/contest-presentation";
import { formatWalletDisplayAmount } from "@/components/wallet/practice-wallet-presentation";

import {
    hasSufficientPracticeBalance,
    subtractPracticeAmounts,
} from "@/lib/practice-money";

import type { ContestDetailsData } from "./contest-details.types";
import type { ContestMarketSnapshot } from "./contest-market-snapshot";
import { resolveContestJoinState } from "./contest-join-state";

interface JoinContestModalProps {
    contest: ContestDetailsData;
    marketSnapshot: ContestMarketSnapshot;
    open: boolean;
    onSubmit?: (prediction: string) => Promise<boolean>;
    submitting?: boolean;
    error?: string;
    onClose: () => void;
}

const formatAmount = (value: string | null) => {
    if (value === null) return "Unavailable";

    if (value.startsWith("-")) {
        const formatted = formatContestAmount(value.slice(1));

        return formatted === "Unavailable"
            ? formatted
            : `-${formatted}`;
    }

    return formatContestAmount(value);
};

export default function JoinContestModal({
    contest,
    marketSnapshot,
    open,
    onSubmit,
    submitting = false,
    error = "",
    onClose,
}: JoinContestModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const submitInFlight = useRef(false);

    const [prediction, setPrediction] = useState("");
    const [accepted, setAccepted] = useState(false);
    const [confirmed, setConfirmed] = useState(false);

    const availableBalance = contest.wallet.available;
    const entryFee = contest.entryFee;

    const remainingBalance = subtractPracticeAmounts(
        availableBalance,
        entryFee
    );

    const sufficientBalance =
        hasSufficientPracticeBalance(
            availableBalance,
            entryFee
        );

    const validPrediction =
        /^\d{1,12}(?:\.\d{1,4})?$/.test(prediction) &&
        Number(prediction) > 0;

    const { priceLabel, changePercent, updatedAt, label: marketLabel, predictionInput } = marketSnapshot;
    const positive = (changePercent ?? 0) >= 0;

    const TrendIcon = positive
        ? TrendingUp
        : TrendingDown;

    const deadline = Date.parse(contest.schedule.locksAt);

    const [now, setNow] = useState<number | null>(null);

    const { hasJoined, entriesOpen } = resolveContestJoinState(contest, now);
    const existingPrediction = contest.participation?.predictionValue ?? null;

    const canConfirm =
        validPrediction &&
        accepted &&
        sufficientBalance &&
        entriesOpen;

    const lockTime = Number.isFinite(deadline)
        ? new Intl.DateTimeFormat("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
          }).format(new Date(deadline))
        : "Unavailable";

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow =
                previousOverflow;
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const update = () => setNow(Date.now());
        update();
        const interval = window.setInterval(update, 250);

        return () => window.clearInterval(interval);
    }, [open]);

    function handleClose() {
        setPrediction("");
        setAccepted(false);
        setConfirmed(false);
        onClose();
    }

    async function handleConfirm(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (!open || submitting || submitInFlight.current || !canConfirm ||
            !resolveContestJoinState(contest, Date.now()).entriesOpen) {
            return;
        }

        if (onSubmit) {
            submitInFlight.current = true;
            try {
                const joined = await onSubmit(prediction);
                if (joined) handleClose();
            } finally {
                submitInFlight.current = false;
            }
            return;
        }

        setConfirmed(true);
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="join-contest-title"
            onCancel={(event) => {
                event.preventDefault();
                handleClose();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
            className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-[2px] sm:inset-0 sm:m-auto sm:max-h-[90dvh] sm:w-[460px] sm:max-w-[calc(100%-2rem)] sm:rounded-2xl"
        >

            <div className="bg-white">

                {/* Modal Header */}

                <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">

                    <div className="flex items-center gap-3">

                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00865D]">
                            <Target size={24} />
                        </div>

                        <div>
                            <h2
                                id="join-contest-title"
                                className="text-lg font-bold"
                            >
                                {hasJoined ? "Already Joined" : "Join Contest"}
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                {hasJoined ? "Your existing contest entry" : "Submit your market prediction"}
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={handleClose}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#00865D]"
                    >
                        <X size={21} />
                    </button>

                </header>

                {hasJoined ? (
                    <div className="space-y-4 px-5 py-7 text-center" role="status" aria-live="polite">
                        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-[#00865D]">
                            <CheckCircle2 size={36} />
                        </div>
                        <h3 className="text-xl font-bold">You have already joined this contest</h3>
                        <p className="text-sm leading-relaxed text-slate-500">
                            An entry already exists for this contest. You cannot submit another prediction.
                        </p>
                        {existingPrediction !== null && (
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                <p className="text-xs font-semibold text-emerald-700">Your Submitted Prediction</p>
                                <p className="mt-1 break-all text-2xl font-bold tabular-nums text-[#00865D]">
                                    {formatAmount(existingPrediction)}
                                </p>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={handleClose}
                            className="min-h-12 w-full rounded-xl bg-[#00865D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#006F4D]"
                        >
                            Back to Contest
                        </button>
                    </div>
                ) : confirmed ? (

                    /* Preview Confirmation State */

                    <div className="space-y-4 px-5 py-8 text-center">

                        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-emerald-50 text-[#00865D]">
                            <CheckCircle2 size={42} />
                        </div>

                        <h3 className="text-xl font-bold">
                            Preview Completed
                        </h3>

                        <p className="text-sm text-slate-500">
                            Your prediction has passed
                            local validation.
                        </p>

                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">

                            <p className="text-xs text-emerald-700">
                                Your Prediction
                            </p>

                            <p className="mt-1 break-all text-2xl font-bold text-[#00865D]">
                                {prediction}
                            </p>

                        </div>

                        <p className="text-xs leading-relaxed text-slate-500">
                            This is a design preview.
                            No contest entry was created
                            and no wallet balance was deducted.
                        </p>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="min-h-12 w-full rounded-xl bg-[#00865D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#006F4D]"
                        >
                            Back to Contest
                        </button>

                    </div>

                ) : (

                    <form
                        onSubmit={handleConfirm}
                        className="space-y-5 p-5"
                    >

                        {/* Contest Information */}

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                            <div className="flex items-center gap-3">

                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-[#00865D]">
                                    <Activity size={22} />
                                </div>

                                <div className="min-w-0 flex-1">

                                    <h3 className="text-sm font-bold">
                                        {contest.instrument.name}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {contest.contestType}
                                        {" · "}
                                        {contest.instrument.exchange}
                                    </p>

                                </div>

                                <span className="rounded-md bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                                    {contest.status}
                                </span>

                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">

                                <div>

                                    <p className="text-xs text-slate-500">
                                        Current Market Price
                                    </p>

                                    <p className="mt-1 text-2xl font-bold tabular-nums">
                                        {priceLabel}
                                    </p>

                                </div>

                                {changePercent !== null && <span
                                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                                        positive
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-rose-100 text-rose-600"
                                    }`}
                                >
                                    <TrendIcon size={15} />

                                    {positive ? "+" : ""}
                                    {changePercent.toFixed(2)}%
                                </span>}

                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                {marketLabel}{updatedAt !== "Unavailable" ? ` · ${updatedAt}` : ""}
                            </p>

                        </div>

                        {/* Prediction Input */}

                        <div>

                            <label
                                htmlFor="contest-prediction"
                                className="text-sm font-semibold text-slate-800"
                            >
                                Your Prediction
                                <span className="ml-1 text-rose-500">
                                    *
                                </span>
                            </label>

                            <input
                                id="contest-prediction"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                maxLength={17}
                                disabled={submitting}
                                value={prediction}
                                aria-invalid={
                                    prediction !== "" &&
                                    !validPrediction
                                }
                                onChange={(event) => {
                                    setPrediction(
                                        event.target.value,
                                    );
                                    setAccepted(false);
                                }}
                                placeholder="Enter predicted market value"
                                className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base font-semibold tabular-nums outline-none transition-colors placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-[#00865D] focus:ring-2 focus:ring-emerald-100"
                            />

                            {prediction !== "" &&
                                !validPrediction && (

                                <p className="mt-2 text-xs text-rose-600">
                                    Enter a positive value with
                                    up to four decimal places.
                                </p>

                            )}

                            <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                {contest.question}
                            </p>

                            <div className="mt-3 flex justify-end">

                                <button
                                    type="button"
                                    disabled={predictionInput === null || submitting || !entriesOpen}
                                    onClick={() => {
                                        if (predictionInput !== null) {
                                            setPrediction(predictionInput);
                                            setAccepted(false);
                                        }
                                    }}
                                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#00865D] hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Use Current Price
                                </button>

                            </div>

                        </div>

                        {/* Entry Summary */}

                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                            <h3 className="text-sm font-bold">
                                Entry Summary
                            </h3>

                            <div className="flex items-center justify-between gap-3 text-xs">

                                <span className="text-slate-500">
                                    Available Balance
                                </span>

                                <span className="text-right font-semibold">
                                    {formatWalletDisplayAmount(availableBalance)}
                                    {" "}
                                    {contest.currency}
                                </span>

                            </div>

                            <div className="flex items-center justify-between gap-3 text-xs">

                                <span className="text-slate-500">
                                    Entry Fee
                                </span>

                                <span className="text-right font-semibold text-rose-600">
                                    -{formatAmount(entryFee)}
                                    {" "}
                                    {contest.currency}
                                </span>

                            </div>

                            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs">

                                <span className="font-semibold text-slate-700">
                                    Remaining Balance
                                </span>

                                <span
                                    className={`text-right font-bold ${
                                        sufficientBalance
                                            ? "text-[#00865D]"
                                            : "text-rose-600"
                                    }`}
                                >
                                    {formatWalletDisplayAmount(remainingBalance, true)}
                                    {" "}
                                    {contest.currency}
                                </span>

                            </div>

                        </div>

                        {/* Insufficient Balance */}

                        {!sufficientBalance && (

                            <div className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs text-rose-700">

                                <AlertCircle
                                    size={17}
                                    className="shrink-0"
                                />

                                Insufficient Practice wallet balance.

                            </div>

                        )}

                        {/* Prediction Deadline */}

                        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3">

                            <Clock3
                                size={20}
                                className="mt-0.5 shrink-0 text-amber-600"
                            />

                            <div>

                                <p className="text-xs font-semibold text-amber-800">
                                    Prediction Lock
                                </p>

                                <p className="mt-1 text-xs text-amber-700">
                                    {lockTime} IST
                                </p>

                            </div>

                        </div>

                        {now !== null && !entriesOpen && (

                            <p className="text-xs font-medium text-rose-600">
                                This contest is not accepting entries.
                            </p>

                        )}

                        {error && (
                            <p role="alert" className="text-xs font-medium text-rose-600">
                                {error}
                            </p>
                        )}

                        {/* Confirmation Checkbox */}

                        <label className="flex cursor-pointer items-start gap-2.5">

                            <input
                                type="checkbox"
                                checked={accepted}
                                disabled={submitting}
                                onChange={(event) =>
                                    setAccepted(event.target.checked)
                                }
                                className="mt-0.5 size-4 shrink-0 accent-[#00865D]"
                            />

                            <span className="text-xs leading-relaxed text-slate-600">
                                I have reviewed my prediction
                                and entry fee.
                            </span>

                        </label>

                        {/* Confirm Button */}

                        <button
                            type="submit"
                            disabled={!canConfirm || submitting}
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00865D] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#006F4D] disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                            <CheckCircle2 size={19} />

                            {submitting ? "Confirming…" : "Confirm Entry"}
                        </button>

                        {/* Practice Disclaimer */}

                        <div className="flex items-center justify-center gap-1.5 text-center text-[10px] text-slate-500">

                            <ShieldCheck
                                size={15}
                                className="shrink-0 text-[#00865D]"
                            />

                            Practice Mode · Virtual funds only

                        </div>

                    </form>

                )}

            </div>

        </dialog>
    );
}
