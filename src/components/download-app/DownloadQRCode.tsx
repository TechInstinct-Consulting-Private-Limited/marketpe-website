
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Image from "next/image";

import QRCode from "qrcode";

import {
  Check,
  Copy,
  Download,
  Link2,
  LoaderCircle,
  ScanLine,
  Smartphone,
  Info,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import PlatformIcon from
  "@/components/common/PlatformIcon";

import type {
  AppPlatform,
} from "@/config/app-download";

import {
  getAppDownloadUrl,
  copyDownloadLink,
} from "@/lib/download-link";

interface DownloadQRCodeProps {
  platform: AppPlatform;
}

interface QRState {
  url: string;
  image: string;
  error: string;
}

export default function DownloadQRCode({
  platform,
}: DownloadQRCodeProps) {
  const reduceMotion = useReducedMotion();

  const [qr, setQr] = useState<QRState>({
    url: "",
    image: "",
    error: "",
  });

  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState("");

  const copyTimeout = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const mounted = useRef(false);

  const linkInputRef =
    useRef<HTMLInputElement>(null);

  const platformName =
    platform === "android"
      ? "Android"
      : "iOS";

  useEffect(() => {
    mounted.current = true;

    let cancelled = false;

    async function generateQRCode() {
      const url =
        getAppDownloadUrl(platform);

      if (!url) {
        if (!cancelled) {
          setQr({
            url: "",
            image: "",
            error:
              "Installation link is unavailable.",
          });
        }

        return;
      }

      try {
        const image =
          await QRCode.toDataURL(url, {
            width: 360,
            margin: 4,
            errorCorrectionLevel: "M",

            color: {
              dark: "#062B36",
              light: "#FFFFFF",
            },
          });

        if (!cancelled) {
          setQr({
            url,
            image,
            error: "",
          });
        }
      } catch {
        if (!cancelled) {
          setQr({
            url,
            image: "",
            error:
              "Unable to generate QR code. You can still copy the installation link.",
          });
        }
      }
    }

    void generateQRCode();

    return () => {
      cancelled = true;

      mounted.current = false;

      if (copyTimeout.current) {
        clearTimeout(
          copyTimeout.current
        );
      }
    };
  }, [platform]);

  async function handleCopy() {
    if (!qr.url) {
      return;
    }

    setCopyError("");

    try {
      await copyDownloadLink(qr.url);

      if (!mounted.current) {
        return;
      }

      setCopied(true);

      if (copyTimeout.current) {
        clearTimeout(
          copyTimeout.current
        );
      }

      copyTimeout.current = setTimeout(
        () => {
          setCopied(false);
        },
        2500
      );
    } catch {
      if (!mounted.current) {
        return;
      }

      setCopied(false);

      setCopyError(
        "Automatic copying is unavailable. Please copy the selected link manually."
      );

      linkInputRef.current?.focus();
      linkInputRef.current?.select();
    }
  }

  return (
    <motion.section
      aria-labelledby="download-qr-title"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
      }}
      className="relative isolate overflow-hidden rounded-[24px] border border-white/70 bg-white p-5 shadow-[0_15px_50px_rgba(6,43,54,0.10)] sm:rounded-[28px] sm:p-8 lg:p-10"
    >
      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-100/70 blur-[80px]"
      />

      <div className="grid items-center gap-7 md:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">

        {/* QR Code Container */}

        <div className="mx-auto w-full max-w-[240px]">

          <div className="relative rounded-3xl border border-emerald-100 bg-[#F0FBF6] p-4">

            {/* Platform Badge */}

            <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#047857]">

              <PlatformIcon
                platform={platform}
                size={17}
              />

              {platformName} Access

            </div>

            {/* QR Image */}

            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-white">

              {qr.image ? (
                <Image
                  src={qr.image}
                  alt={`Scan to open the MarketPe ${platformName} installation guide`}
                  width={360}
                  height={360}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              ) : qr.error ? (
                <div className="p-4 text-center">

                  <Info
                    size={30}
                    className="mx-auto text-slate-400"
                  />

                  <p className="mt-3 text-xs text-slate-500">
                    QR code unavailable
                  </p>

                </div>
              ) : (
                <div
                  role="status"
                  className="flex flex-col items-center gap-3"
                >

                  <LoaderCircle
                    size={28}
                    className="text-[#059669] motion-safe:animate-spin"
                  />

                  <span className="text-xs text-slate-500">
                    Generating QR code...
                  </span>

                </div>
              )}

            </div>

            {/* Scan Instruction */}

            <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-[#047857]">

              <ScanLine size={16} />

              Scan with your camera

            </div>

          </div>

        </div>

        {/* Information Section */}

        <div className="min-w-0">

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#047857]">

            <Smartphone size={15} />

            Continue on mobile

          </div>

          <h2
            id="download-qr-title"
            className="mt-4 text-3xl font-extrabold tracking-tight text-[#062B36] sm:text-4xl"
          >
            Scan. Open.

            <span className="text-[#059669]">
              {" "}Explore.
            </span>

          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Scan the QR code using your phone
            camera to open the MarketPe{" "}
            {platformName} installation guide.
            You can also copy the link and
            share it with another device.
          </p>

          {/* Installation Link */}

          <div className="mt-6">

            <label
              htmlFor="marketpe-installation-link"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Installation link
            </label>

            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-[#F5F7FA] px-4 py-3.5">

              <Link2
                size={19}
                className="shrink-0 text-[#059669]"
                aria-hidden="true"
              />

              <input
                ref={linkInputRef}
                id="marketpe-installation-link"
                type="text"
                value={qr.url}
                readOnly
                spellCheck={false}
                placeholder="Preparing installation link..."
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-600 outline-none"
                onFocus={(event) =>
                  event.currentTarget.select()
                }
              />

            </div>

          </div>

          {/* Action Buttons */}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">

            <button
              type="button"
              onClick={handleCopy}
              disabled={!qr.url}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] disabled:cursor-not-allowed disabled:opacity-50 ${
                copied
                  ? "bg-[#059669]"
                  : "bg-[#062B36] hover:bg-[#104552]"
              }`}
            >

              {copied ? (
                <Check size={19} />
              ) : (
                <Copy size={19} />
              )}

              {copied
                ? "Link Copied!"
                : "Copy Link"}

            </button>

            {qr.image ? (
              <a
                href={qr.image}
                download={`marketpe-${platform}-qr.png`}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-[#047857] transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
              >

                <Download size={19} />

                Save QR Code

              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex min-h-[52px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-400"
              >

                <Download size={19} />

                Save QR Code

              </button>
            )}

          </div>

          {/* Accessible Feedback */}

          <div
            role="status"
            aria-live="polite"
            className="sr-only"
          >
            {copied
              ? "Installation link copied."
              : ""}
          </div>

          {(copyError || qr.error) && (
            <p
              role="alert"
              className="mt-3 text-xs leading-5 text-red-600"
            >
              {copyError || qr.error}
            </p>
          )}

          <p className="mt-4 text-xs leading-5 text-slate-500">
            The QR code opens the installation
            guide, not an automatic app download.
          </p>

        </div>

      </div>

    </motion.section>
  );
}
