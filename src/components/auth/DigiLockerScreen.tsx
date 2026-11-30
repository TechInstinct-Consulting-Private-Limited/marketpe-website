
"use client";

import { useState } from "react";

import {
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  ArrowUpRight,
  LoaderCircle,
  Info,
} from "lucide-react";

import { completeDemoKyc } from "@/lib/auth-demo";

interface DigiLockerScreenProps {
  onSuccess: () => void;
}

export default function DigiLockerScreen({
  onSuccess,
}: DigiLockerScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleContinue = async () => {
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const result = await completeDemoKyc();

      if (!result.success) {
        setError(result.message);
        return;
      }

      onSuccess();
    } catch {
      setError("Unable to complete demo KYC.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
        <ShieldCheck
          size={34}
          strokeWidth={1.8}
          className="text-[#00865D]"
        />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#081C2C]">
        Complete Your KYC
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Verify your identity using DigiLocker
        to continue your MarketPe journey.
      </p>

      <div className="mt-6 space-y-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
        {[
          "Demo mobile verification completed",
          "Demo MPIN setup completed",
        ].map((item) => (
          <div
            key={item}
            className="flex items-center gap-2"
          >
            <CheckCircle2
              size={18}
              className="shrink-0 text-[#00865D]"
            />

            <span className="text-xs font-medium text-[#00865D]">
              {item}
            </span>
          </div>
        ))}
      </div>

      <div className="relative isolate mt-6 overflow-hidden rounded-2xl border border-violet-100 bg-[#F5F1FF] p-6 text-center">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 -z-10 h-40 w-40 rounded-full bg-violet-300/20 blur-2xl"
        />

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm">
          <FileCheck2
            size={42}
            strokeWidth={1.6}
            className="text-violet-600"
          />
        </div>

        <h2 className="mt-4 text-2xl font-bold text-[#4C1D95]">
          DigiLocker
        </h2>

        <p className="mt-2 text-xs leading-6 text-slate-500">
          Aadhaar-based identity verification
        </p>

        <span className="mt-4 inline-block rounded-full bg-violet-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
          Integration Preview
        </span>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleContinue}
        className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={19}
              className="animate-spin motion-reduce:animate-none"
            />
            Processing Demo...
          </>
        ) : (
          <>
            Continue with DigiLocker (Demo)
            <ArrowUpRight size={19} />
          </>
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 text-xs text-red-600"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <p className="text-xs leading-5 text-amber-800">
          This is a simulated KYC flow. No Aadhaar
          information is collected and no DigiLocker
          session is initiated.
        </p>
      </div>
    </div>
  );
}
