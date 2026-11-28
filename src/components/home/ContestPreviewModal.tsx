
"use client";

import { useEffect, useRef } from "react";
import { Trophy, X } from "lucide-react";

import type { Contest } from "@/config/contests";

interface ContestPreviewModalProps {
  contest: Contest | null;
  onClose: () => void;
}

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
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 text-[#081C2C] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {contest && (
        <div className="relative p-6 sm:p-8">

          {/* Close Button */}

          <button
            type="button"
            aria-label="Close contest preview"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={21} />
          </button>

          {/* Contest Icon */}

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE] text-[#00865D]">

            <Trophy size={32} />

          </div>

          {/* Modal Heading */}

          <h2
            id="contest-modal-title"
            className="mt-5 text-center text-xl font-bold"
          >
            {contest.name}
          </h2>

          <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">
            {contest.description}
          </p>

          {/* Contest Details */}

          <div className="mt-6 space-y-4 rounded-xl bg-slate-50 p-4">

            <div className="flex justify-between gap-3 text-sm">

              <span className="text-slate-500">
                Category
              </span>

              <span className="font-semibold">
                {contest.category}
              </span>

            </div>

            <div className="flex justify-between gap-3 text-sm">

              <span className="text-slate-500">
                Entry Fee
              </span>

              <span className="font-semibold text-[#00865D]">
                {contest.entryFee === 0
                  ? "Free"
                  : `₹${contest.entryFee}`}
              </span>

            </div>

            <div className="flex justify-between gap-3 text-sm">

              <span className="text-slate-500">
                Participants
              </span>

              <span className="font-semibold">
                {contest.participants}/
                {contest.capacity}
              </span>

            </div>

          </div>

          {/* Demo Information */}

          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            This is a demo contest. Registration
            and contest participation will be
            available after integration.
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-[#00BF83] text-sm font-bold text-[#062B36] hover:bg-[#00A872]"
          >
            CONTINUE EXPLORING
          </button>

        </div>
      )}
    </dialog>
  );
}
