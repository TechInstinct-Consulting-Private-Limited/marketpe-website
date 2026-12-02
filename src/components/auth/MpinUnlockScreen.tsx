
"use client";

import { useRef, useState } from "react";

import {
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import MpinInput from "@/components/auth/MpinInput";

import {
  maskMobile,
  isValidMpin,
} from "@/lib/auth-validation";

import {
  authApi,
  type AuthenticatedSession,
} from "@/lib/auth-api";

interface MpinUnlockScreenProps {
  mobile: string;
  onBack: () => void;
  onSuccess: (session: AuthenticatedSession) => void;
  onForgotMpin: () => Promise<void>;
}

export default function MpinUnlockScreen({
  mobile,
  onBack,
  onSuccess,
  onForgotMpin,
}: MpinUnlockScreenProps) {
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);

  const requestInProgress = useRef(false);

  const busy = loading || recovering;

  const handleUnlock = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (requestInProgress.current) return;

    if (!isValidMpin(mpin)) {
      setError("Please enter your 6-digit MPIN.");
      return;
    }

    requestInProgress.current = true;

    setError("");
    setLoading(true);

    try {
      const session = await authApi.unlockMpin(
        mobile,
        mpin
      );

      if (
        session.authenticated !== true ||
        !session.user?.id
      ) {
        throw new Error(
          "Unable to confirm your authenticated session."
        );
      }

      setMpin("");

      onSuccess(session);
    } catch (error) {
      setMpin("");

      setError(
        error instanceof Error
          ? error.message
          : "Unable to verify MPIN. Please try again."
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  };

  const handleForgotMpin = async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    setError("");
    setMpin("");
    setRecovering(true);

    try {
      await onForgotMpin();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to start MPIN recovery. Please try again."
      );
    } finally {
      requestInProgress.current = false;
      setRecovering(false);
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
        Welcome Back!
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Enter your 6-digit MPIN to securely unlock
        your MarketPe account.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-[#081C2C]">
          {maskMobile(mobile)}
        </span>

        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="text-xs font-bold text-[#00865D] hover:underline disabled:opacity-50"
        >
          Change Number
        </button>
      </div>

      <form
        onSubmit={handleUnlock}
        noValidate
        className="mt-8"
      >
        <MpinInput
          label="Enter MPIN"
          value={mpin}
          error={error}
          disabled={busy}
          onChange={(value) => {
            setMpin(value);
            setError("");
          }}
        />

        <button
          type="submit"
          disabled={busy || mpin.length !== 6}
          className="mt-7 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Unlocking...
            </>
          ) : (
            <>
              Unlock Account
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <button
        type="button"
        disabled={busy}
        onClick={handleForgotMpin}
        className="mx-auto mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#00865D] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
      >
        {recovering ? (
          <>
            <LoaderCircle
              size={16}
              className="animate-spin motion-reduce:animate-none"
            />
            Sending OTP...
          </>
        ) : (
          "Forgot MPIN?"
        )}
      </button>

      <div className="mt-7 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
        <ShieldCheck
          size={22}
          className="mt-0.5 shrink-0 text-[#00865D]"
        />

        <div>
          <p className="text-xs font-semibold text-[#00865D]">
            Secure MPIN Login
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-600">
            Your MPIN protects access to your account
            on this browser. Never share it with anyone.
          </p>
        </div>
      </div>
    </div>
  );
}
