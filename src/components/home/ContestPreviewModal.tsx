"use client";

import { useEffect, useRef } from "react";

import {
  X,
  Trophy,
  Wallet,
  Info,
} from "lucide-react";

import {
  contestTypeConfig,
  contestLifecycleConfig,
} from "@/config/contest-ui";

import { instrumentConfig } from "@/config/dashboard";

import type { UnifiedContest } from "@/types/contest";
import {
  formatContestCurrency,
  isZeroContestAmount,
} from "@/lib/contest-presentation";

interface ContestPreviewModalProps {
  contest: UnifiedContest | null;
  onClose: () => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

export default function ContestPreviewModal({
  contest,
  onClose,
}: ContestPreviewModalProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (contest && !dialog.open) {
      dialog.showModal();
    }

    if (!contest && dialog.open) {
      dialog.close();
    }
  }, [contest]);

  const instrument = contest
    ? instrumentConfig[contest.market.instrument]
    : null;

  const InstrumentIcon = instrument?.icon;

  const type = contest
    ? contestTypeConfig[contest.type]
    : null;

  const status = contest
    ? contestLifecycleConfig[contest.status]
    : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="contest-modal-title"
      onCancel={onClose}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-[#081C2C] shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {contest &&
        instrument &&
        InstrumentIcon &&
        type &&
        status && (

        <div className="relative p-5 sm:p-6">

          {/* Close Button */}

          <button
            type="button"
            aria-label="Close contest preview"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>

          {/* Contest Header */}

          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: instrument.background,
              color: instrument.color,
            }}
          >
            <InstrumentIcon size={28} />
          </div>

          <h2
            id="contest-modal-title"
            className="mt-4 text-xl font-bold"
          >
            {contest.title}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-2">

            <span
              className="rounded-md px-2 py-1 text-xs font-semibold"
              style={{
                color: type.color,
                backgroundColor: type.background,
              }}
            >
              {type.label}
            </span>

            <span
              className="rounded-md px-2 py-1 text-xs font-semibold"
              style={{
                color: status.color,
                backgroundColor: status.background,
              }}
            >
              {status.label}
            </span>

          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {contest.question}
          </p>

          {/* Market Price */}

          <div className="mt-5 rounded-xl bg-[#F3F8F6] p-4">

            <p className="text-xs font-medium text-slate-500">
              Current Market Price
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {contest.market.currentPrice === null
                ? "--"
                : formatPrice(
                    contest.market.currentPrice
                  )}
            </p>

          </div>

          {/* Contest Rewards */}

          <div className="mt-4 grid grid-cols-2 gap-3">

            <div className="min-w-0 rounded-xl border border-[#F8E7C5] bg-[#FFF8EC] p-3">

              <div className="flex items-center gap-1.5 text-xs text-[#B45309]">
                <Trophy size={16} />
                Prize Pool
              </div>

              <p className="mt-2 break-words text-sm font-bold text-[#92400E]">
                {formatContestCurrency(
                  contest.prizePool,
                  contest.currency ?? "DEMO_USDT"
                )}
              </p>

            </div>

            <div className="min-w-0 rounded-xl bg-slate-50 p-3">

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Wallet size={16} />
                Entry Fee
              </div>

              <p className="mt-2 break-words text-sm font-bold">
                {isZeroContestAmount(contest.entryFee)
                  ? "Free"
                  : formatContestCurrency(
                      contest.entryFee,
                      contest.currency ?? "DEMO_USDT"
                    )}
              </p>

            </div>

          </div>

          {/* Numeric Prediction Preview */}

          {contest.status === "OPEN" && (
            <div className="mt-5">

              <label
                htmlFor="predicted-price"
                className="text-sm font-semibold"
              >
                Your Predicted Price
              </label>

              <input
                id="predicted-price"
                type="number"
                inputMode="decimal"
                min="0.0001"
                step="0.0001"
                placeholder="Enter predicted price"
                disabled
                className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none disabled:cursor-not-allowed"
              />

              <p className="mt-2 text-xs text-slate-500">
                Price prediction will be enabled
                after backend integration.
              </p>

            </div>
          )}

          {/* Preview Notice */}

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">

            <Info
              size={17}
              className="mt-0.5 shrink-0"
            />

            <p>
              Contest data is live from the MarketPe
              dashboard. Participation will be enabled
              in a later approved phase.
            </p>

          </div>

          {/* Close Action */}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#E0F8EE] text-sm font-bold text-[#00865D] transition-colors hover:bg-[#C8F1E2]"
          >
            Continue Exploring
          </button>

        </div>
      )}

    </dialog>
  );
}
