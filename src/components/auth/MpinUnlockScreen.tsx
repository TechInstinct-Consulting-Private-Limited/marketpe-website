
"use client";

import { useState } from "react";

import {
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
  Info,
} from "lucide-react";

import MpinInput from "@/components/auth/MpinInput";

import { authConfig } from "@/config/auth";
import { maskMobile } from "@/lib/auth-validation";
import { verifyDemoMpin } from "@/lib/auth-demo";

interface MpinUnlockScreenProps {
  mobile: string;
  onBack: () => void;
  onSuccess: () => void;
}

export default function MpinUnlockScreen({
  mobile,
  onBack,
  onSuccess,
}: MpinUnlockScreenProps) {
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUnlock = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setNotice("");
    setLoading(true);

    try {
      const result = await verifyDemoMpin(mpin);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMpin("");
      onSuccess();
    } catch {
      setError("Unable to verify MPIN. Please try again.");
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
        Welcome Back!
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Enter your 6-digit MPIN to unlock
        your MarketPe account.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-[#081C2C]">
          {maskMobile(mobile)}
        </span>

        <button
          type="button"
          onClick={onBack}
          disabled={loading}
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
          disabled={loading}
          onChange={(value) => {
            setMpin(value);
            setError("");
          }}
        />

        <button
          type="submit"
          disabled={loading || mpin.length !== 6}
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
        disabled={loading}
        onClick={() =>
          setNotice(
            "MPIN recovery will be available after backend integration."
          )
        }
        className="mx-auto mt-6 block text-sm font-semibold text-[#00865D] hover:underline"
      >
        Forgot MPIN?
      </button>

      {notice && (
        <p
          role="status"
          className="mt-3 text-center text-xs leading-5 text-slate-500"
        >
          {notice}
        </p>
      )}

      <div className="mt-7 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <p className="text-xs leading-5 text-amber-800">
          Demo MPIN: <strong>{authConfig.demo.mpin}</strong>.
          This does not unlock a real account.
        </p>
      </div>
    </div>
  );
}
