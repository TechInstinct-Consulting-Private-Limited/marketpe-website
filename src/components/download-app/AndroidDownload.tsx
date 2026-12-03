
import {
  Download,
  ShieldCheck,
  Info,
  ChartCandlestick,
} from "lucide-react";

import PlatformIcon from
  "@/components/common/PlatformIcon";

import InstallationSteps from
  "@/components/download-app/InstallationSteps";

import {
  appDownloadConfig,
} from "@/config/app-download";

export default function AndroidDownload() {
  const config =
    appDownloadConfig.platforms.android;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">

      {/* Installation Information */}

      <div className="min-w-0">

        <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF9F3] px-3 py-1.5 text-xs font-semibold text-[#047857]">

          <PlatformIcon
            platform="android"
            size={17}
          />

          Android Application

        </div>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#081C2C] sm:text-3xl lg:text-4xl">
          {config.title}
        </h2>

        <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
          {config.description}
        </p>

        <InstallationSteps
          steps={config.steps}
        />

        {/* Download Button */}

        <div className="mt-8">

          {config.downloadUrl ? (
            <a
              href={config.downloadUrl}
              className="group flex min-h-[60px] w-full items-center justify-center gap-3 rounded-xl bg-[#062B36] px-5 py-4 text-center text-sm font-bold text-white transition-colors hover:bg-[#104552] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] sm:text-base"
            >

              <Download
                size={22}
                className="transition-transform motion-safe:group-hover:translate-y-0.5"
              />

              DOWNLOAD ANDROID APP

            </a>
          ) : (
            <button
              type="button"
              disabled
              className="flex min-h-[60px] w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl bg-[#062B36] px-5 py-4 text-center text-sm font-bold text-white opacity-65 sm:text-base"
            >

              <Download size={22} />

              DOWNLOAD ANDROID APP

            </button>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500">

            {config.downloadUrl ? (
              <>
                <ShieldCheck
                  size={15}
                  className="text-[#059669]"
                />

                Official MarketPe APK

                {config.version && (
                  <span>
                    Version {config.version}
                  </span>
                )}
              </>
            ) : (
              <>
                <Info size={15} />

                APK download will be available
                after release.
              </>
            )}

          </div>

        </div>

      </div>

      {/* Android Visual */}

      <div className="relative isolate flex min-h-[320px] items-center justify-center overflow-hidden rounded-3xl border border-emerald-100 bg-[#EFFBF5] p-6 sm:min-h-[400px]">

        {/* Background Rings */}

        <div
          aria-hidden="true"
          className="absolute h-64 w-64 rounded-full border border-emerald-200"
        />

        <div
          aria-hidden="true"
          className="absolute h-80 w-80 rounded-full border border-emerald-200/70"
        />

        {/* Phone Illustration */}

        <div className="relative z-10 w-[180px] rounded-[32px] border-[6px] border-[#062B36] bg-[#062B36] p-1.5 shadow-2xl shadow-emerald-900/20 sm:w-[210px]">

          <div className="flex min-h-[310px] flex-col items-center justify-center rounded-[22px] bg-linear-to-b from-[#102C35] to-[#062B36] px-4 py-8 text-center sm:min-h-[360px]">

            <div className="absolute left-1/2 top-3 h-2 w-14 -translate-x-1/2 rounded-full bg-[#080F19]" />

            <ChartCandlestick
              size={48}
              strokeWidth={2}
              className="text-[#00BF83]"
            />

            <p
              className="mt-3 text-xl font-black tracking-tight text-white"
              style={{
                fontFamily: "Arial, sans-serif",
              }}
            >
              MARKET
              <span className="text-[#00BF83]">
                PE
              </span>
            </p>

            <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">

              <PlatformIcon
                platform="android"
                size={38}
                className="text-[#00BF83]"
              />

            </div>

            <p className="mt-4 text-sm font-semibold text-white">
              MarketPe Mobile
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              Predict. Compete. Explore.
            </p>

            <div className="mt-6 flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-medium text-emerald-300">

              <ShieldCheck size={13} />

              Mobile Access

            </div>

          </div>

        </div>

        {/* Floating Platform Icon */}

        <div className="absolute right-5 top-6 flex h-14 w-14 rotate-12 items-center justify-center rounded-2xl border border-emerald-100 bg-white shadow-lg shadow-emerald-900/5 sm:right-8">

          <PlatformIcon
            platform="android"
            size={32}
            className="text-[#059669]"
          />

        </div>

      </div>

    </div>
  );
}
