
"use client";

import { Smartphone } from "lucide-react";
import { sanitizeMobile } from "@/lib/auth-validation";

interface MobileNumberInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export default function MobileNumberInput({
  value,
  onChange,
  error,
  disabled = false,
}: MobileNumberInputProps) {
  return (
    <div>
      <label
        htmlFor="mobile-number"
        className="mb-2 block text-sm font-semibold text-[#081C2C]"
      >
        Mobile Number
      </label>

      <div
        className={`flex min-h-[58px] items-center overflow-hidden rounded-xl border bg-white transition-all focus-within:ring-4 ${
          error
            ? "border-red-400 focus-within:ring-red-100"
            : "border-slate-200 focus-within:border-[#00BF83] focus-within:ring-emerald-50"
        }`}
      >
        <div className="flex shrink-0 items-center gap-2 border-r border-slate-200 px-4">
          <span aria-hidden="true">🇮🇳</span>

          <span className="text-sm font-semibold text-slate-700">
            +91
          </span>
        </div>

        <input
          id="mobile-number"
          name="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby="mobile-message"
          onChange={(event) =>
            onChange(sanitizeMobile(event.target.value))
          }
          placeholder="Enter mobile number"
          className="min-w-0 flex-1 bg-transparent px-3 py-4 text-sm font-medium text-[#081C2C] outline-none placeholder:font-normal placeholder:text-slate-400"
        />

        <Smartphone
          size={19}
          className="mr-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
      </div>

      <p
        id="mobile-message"
        role={error ? "alert" : undefined}
        className={`mt-2 text-xs ${
          error ? "text-red-600" : "text-slate-500"
        }`}
      >
        {error ||
          "Enter your 10-digit Indian mobile number."}
      </p>
    </div>
  );
}
