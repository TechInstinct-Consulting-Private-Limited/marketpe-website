
import Link from "next/link";

import {
  Compass,
  Share,
  PlusSquare,
  ArrowUpRight,
  ChartCandlestick,
  Info,
} from "lucide-react";

import PlatformIcon from
  "@/components/common/PlatformIcon";

import InstallationSteps from
  "@/components/download-app/InstallationSteps";

import {
  appDownloadConfig,
} from "@/config/app-download";

import { routes } from "@/config/routes";

export default function IOSInstallGuide() {
  const config =
    appDownloadConfig.platforms.ios;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">

      {/* Installation Information */}

      <div className="min-w-0">

        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#062B36]">

          <PlatformIcon
            platform="ios"
            size={17}
          />

          iPhone &amp; iPad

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

        {/* Open Website Button */}

        <Link
          href={routes.home}
          className="group mt-8 flex min-h-[60px] w-full items-center justify-center gap-3 rounded-xl bg-[#062B36] px-5 py-4 text-center text-sm font-bold text-white transition-colors hover:bg-[#104552] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] sm:text-base"
        >

          <Compass size={22} />

          OPEN MARKETPE

          <ArrowUpRight
            size={19}
            className="transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
          />

        </Link>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">

          <Info
            size={16}
            className="mt-0.5 shrink-0"
          />

          <p>
            This method adds MarketPe web access
            to your Home Screen. It is not a
            native iOS app download. Open the
            website in Safari to follow these
            steps.
          </p>

        </div>

      </div>

      {/* Safari Installation Illustration */}

      <div className="relative isolate flex min-h-[360px] items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-[#F1F5F9] p-6 sm:min-h-[440px]">

        <div
          aria-hidden="true"
          className="absolute h-72 w-72 rounded-full bg-emerald-100/70 blur-[70px]"
        />

        {/* iPhone Frame */}

        <div className="relative z-10 w-[205px] rounded-[35px] border-[6px] border-[#081C2C] bg-[#081C2C] p-1.5 shadow-2xl sm:w-[235px]">

          <div className="relative flex min-h-[350px] flex-col overflow-hidden rounded-[25px] bg-white sm:min-h-[400px]">

            {/* Dynamic Island */}

            <div className="absolute left-1/2 top-2 z-10 h-3 w-16 -translate-x-1/2 rounded-full bg-[#081C2C]" />

            {/* Website Preview */}

            <div className="bg-[#062B36] px-4 pb-7 pt-10">

              <div className="flex items-center justify-center gap-1">

                <ChartCandlestick
                  size={22}
                  className="text-[#00BF83]"
                />

                <span className="text-base font-black tracking-tight text-white">
                  MARKET
                  <span className="text-[#00BF83]">
                    PE
                  </span>
                </span>

              </div>

              <p className="mt-5 text-center text-sm font-bold text-white">
                Think. Predict.
              </p>

              <p className="text-center text-sm font-bold text-[#00BF83]">
                Progress.
              </p>

            </div>

            {/* Simulated Share Sheet */}

            <div className="relative -mt-3 flex flex-1 flex-col rounded-t-2xl bg-[#F5F7FA] p-3">

              <div className="mx-auto h-1 w-8 rounded-full bg-slate-300" />

              <p className="mt-4 text-xs font-semibold text-[#081C2C]">
                Share
              </p>

              <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5">

                <Share
                  size={17}
                  className="text-blue-500"
                />

                <span className="text-[10px] font-medium text-slate-600">
                  Share Website
                </span>

              </div>

              <div className="mt-2 flex items-center gap-2 rounded-lg border-2 border-[#00BF83] bg-emerald-50 p-2.5">

                <PlusSquare
                  size={17}
                  className="text-[#059669]"
                />

                <span className="text-[10px] font-bold text-[#047857]">
                  Add to Home Screen
                </span>

              </div>

              <div className="mt-4 rounded-lg bg-[#00BF83] py-2 text-center text-xs font-bold text-[#062B36]">
                Add
              </div>

            </div>

            {/* Safari Bottom Toolbar */}

            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-5 py-3">

              <Compass
                size={17}
                className="text-blue-500"
              />

              <Share
                size={17}
                className="text-blue-500"
              />

              <PlusSquare
                size={17}
                className="text-blue-500"
              />

            </div>

          </div>

        </div>

        <div className="absolute right-4 top-5 flex h-14 w-14 rotate-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-lg sm:right-7">

          <PlatformIcon
            platform="ios"
            size={32}
            className="text-[#081C2C]"
          />

        </div>

      </div>

    </div>
  );
}
