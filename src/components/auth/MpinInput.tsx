
"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { sanitizeDigits } from "@/lib/auth-validation";

interface MpinInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  autoComplete?: "current-password" | "new-password";
}

export default function MpinInput({
  label,
  value,
  onChange,
  error,
  disabled = false,
  autoComplete = "current-password",
}: MpinInputProps) {
  const id = useId();

  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-[#081C2C]"
        >
          {label}
        </label>

        <button
          type="button"
          disabled={disabled}
          aria-label={
            visible ? `Hide ${label}` : `Show ${label}`
          }
          aria-pressed={visible}
          onClick={() => setVisible((previous) => !previous)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#00865D]"
        >
          {visible ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}

          {visible ? "Hide" : "Show"}
        </button>
      </div>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          inputMode="numeric"
          autoComplete={autoComplete}
          maxLength={6}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) =>
            onChange(sanitizeDigits(event.target.value, 6))
          }
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />

        <div
          aria-hidden="true"
          className="grid grid-cols-6 gap-2 sm:gap-3"
        >
          {Array.from({ length: 6 }).map((_, index) => {
            const digit = value[index];

            const active =
              focused &&
              index === Math.min(value.length, 5);

            return (
              <div
                key={index}
                className={`flex h-[52px] min-w-0 items-center justify-center rounded-xl border font-bold transition-all sm:h-[60px] ${
                  error
                    ? "border-red-400 bg-red-50 text-red-600"
                    : active
                    ? "border-[#00BF83] bg-emerald-50 text-[#00865D] ring-4 ring-emerald-50"
                    : digit
                    ? "border-emerald-200 bg-emerald-50/50 text-[#081C2C]"
                    : "border-slate-200 bg-slate-50 text-slate-300"
                }`}
              >
                {digit ? (
                  <span className={visible ? "text-xl" : "text-sm"}>
                    {visible ? digit : "●"}
                  </span>
                ) : (
                  <span className="text-xl">·</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
