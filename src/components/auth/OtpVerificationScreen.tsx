
"use client";

import { useEffect, useState, useRef } from "react";

import {
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import OtpInput from "@/components/auth/OtpInput";

import {
  maskMobile,
  isValidOtp,
} from "@/lib/auth-validation";

import {
  authApi,
  type OtpChallenge,
} from "@/lib/auth-api";

interface OtpVerificationScreenProps {
  mobile: string;
  challenge: OtpChallenge;
  onBack: () => void;
  onSuccess: (challengeId: string) => void;
  onChallengeChange: (challenge: OtpChallenge) => void;
}

export default function OtpVerificationScreen({
  mobile,
  challenge,
  onBack,
  onSuccess,
  onChallengeChange,
}: OtpVerificationScreenProps) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [remaining, setRemaining] = useState(
    challenge.resendAfterSeconds
  );

  const [expired, setExpired] = useState(false);

  const requestInProgress = useRef(false);

  const busy = loading || resending;

  useEffect(() => {
    const resendDeadline =
      Date.now() + challenge.resendAfterSeconds * 1000;

    const expiryDeadline =
      new Date(challenge.expiresAt).getTime();

    const updateTimer = () => {
      setRemaining(
        Math.max(
          0,
          Math.ceil((resendDeadline - Date.now()) / 1000)
        )
      );

      setExpired(Date.now() >= expiryDeadline);
    };

    const timer = window.setInterval(updateTimer, 250);

    return () => window.clearInterval(timer);
  }, [challenge]);

  const handleVerify = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (requestInProgress.current) return;

    if (expired || Date.now() >= Date.parse(challenge.expiresAt)) {
      setError("OTP has expired. Please request a new OTP.");
      return;
    }

    if (!isValidOtp(otp)) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    requestInProgress.current = true;

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await authApi.verifyOtp(
        challenge.challengeId,
        otp
      );

      if (
        result.verified !== true ||
        result.challengeId !== challenge.challengeId
      ) {
        throw new Error("OTP verification could not be confirmed.");
      }

      setOtp("");
      onSuccess(result.challengeId);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to verify OTP. Please try again."
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (remaining > 0 || requestInProgress.current) {
      return;
    }

    requestInProgress.current = true;

    setResending(true);
    setError("");
    setMessage("");

    try {
      const newChallenge = await authApi.sendOtp(mobile);

      setOtp("");
      setExpired(false);
      setRemaining(newChallenge.resendAfterSeconds);

      onChallengeChange(newChallenge);

      setMessage(
        "A new OTP has been sent to your mobile number."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to resend OTP. Please try again."
      );
    } finally {
      requestInProgress.current = false;
      setResending(false);
    }
  };

  const timerLabel =
    `${String(Math.floor(remaining / 60)).padStart(2, "0")}:` +
    `${String(remaining % 60).padStart(2, "0")}`;

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#00865D] disabled:opacity-50"
      >
        <ArrowLeft size={17} />
        Back
      </button>

      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
        <ShieldCheck
          size={32}
          strokeWidth={1.8}
          className="text-[#00865D]"
        />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#081C2C]">
        Verify Your Mobile
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Enter the 6-digit verification code
        sent to your mobile number.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-[#081C2C]">
          {maskMobile(mobile)}
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={onBack}
          className="text-xs font-bold text-[#00865D] hover:underline disabled:opacity-50"
        >
          Change Number
        </button>
      </div>

      <form
        onSubmit={handleVerify}
        noValidate
        className="mt-8"
      >
        <OtpInput
          value={otp}
          error={error}
          disabled={busy || expired}
          onChange={(value) => {
            setOtp(value);
            setError("");
          }}
        />

        {expired && (
          <p
            role="alert"
            className="mt-3 text-xs font-medium text-red-600"
          >
            Your OTP has expired. Request a new OTP.
          </p>
        )}

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-[#00865D]"
          />

          <p className="text-xs leading-5 text-slate-600">
            Never share your verification code with anyone.
            MarketPe will never ask you to disclose your OTP.
          </p>
        </div>

        <button
          type="submit"
          disabled={busy || expired || otp.length !== 6}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Verifying...
            </>
          ) : (
            <>
              Verify &amp; Continue
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-slate-500">
          Didn&apos;t receive the code?
        </span>

        <button
          type="button"
          disabled={remaining > 0 || busy}
          onClick={handleResend}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00865D] disabled:cursor-not-allowed disabled:text-slate-400"
        >
          <RefreshCw
            size={14}
            className={
              resending
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          {resending
            ? "Resending..."
            : remaining > 0
            ? `Resend in ${timerLabel}`
            : "Resend OTP"}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className="mt-3 text-center text-xs text-[#00865D]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
