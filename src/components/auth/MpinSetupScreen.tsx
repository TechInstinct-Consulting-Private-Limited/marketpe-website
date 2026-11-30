
"use client";

import { useState } from "react";

import {
  LockKeyhole,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import MpinInput from "@/components/auth/MpinInput";

import {
  validateMpinSetup,
} from "@/lib/auth-validation";

import { createDemoMpin } from "@/lib/auth-demo";

interface MpinSetupScreenProps {
  onSuccess: () => void;
}

export default function MpinSetupScreen({
  onSuccess,
}: MpinSetupScreenProps) {
  const [mpin, setMpin] = useState("");
  const [confirmMpin, setConfirmMpin] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const bothComplete =
    mpin.length === 6 && confirmMpin.length === 6;

  const matches =
    bothComplete && mpin === confirmMpin;

  const mismatch =
    bothComplete && mpin !== confirmMpin;

  const handleCreate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    const validationError = validateMpinSetup(
      mpin,
      confirmMpin
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await createDemoMpin(
        mpin,
        confirmMpin
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMpin("");
      setConfirmMpin("");

      onSuccess();
    } catch {
      setError("Unable to create MPIN. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
        <LockKeyhole
          size={32}
          strokeWidth={1.8}
          className="text-[#00865D]"
        />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#081C2C]">
        Create Your MPIN
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Set up a 6-digit MPIN to access
        your MarketPe account.
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#00865D]">
        <CheckCircle2 size={15} />
        Demo mobile verification completed
      </div>

      <form
        onSubmit={handleCreate}
        noValidate
        className="mt-8"
      >
        <div className="flex flex-col gap-6">
          <MpinInput
            label="Enter MPIN"
            value={mpin}
            disabled={loading}
            autoComplete="new-password"
            onChange={(value) => {
              setMpin(value);
              setError("");
            }}
          />

          <MpinInput
            label="Confirm MPIN"
            value={confirmMpin}
            disabled={loading}
            autoComplete="new-password"
            error={
              mismatch
                ? "MPIN and Confirm MPIN do not match."
                : undefined
            }
            onChange={(value) => {
              setConfirmMpin(value);
              setError("");
            }}
          />
        </div>

        {matches && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 text-xs font-medium text-[#00865D]"
          >
            <CheckCircle2 size={16} />
            MPINs match
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 text-xs text-red-600"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <ShieldCheck
            size={21}
            className="mt-0.5 shrink-0 text-[#00865D]"
          />

          <div>
            <p className="text-xs font-semibold text-[#00865D]">
              Keep your MPIN private
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              Never share your MPIN with anyone.
              Use dummy digits for this demonstration.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !matches}
          className="mt-7 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Creating MPIN...
            </>
          ) : (
            <>
              Create MPIN
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Demo MPIN is not saved or stored.
      </p>
    </div>
  );
}
