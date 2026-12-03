
import {
  ShieldCheck,
  ChartCandlestick,
  Trophy,
  Smartphone,
} from "lucide-react";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description:
      "Mobile OTP and MPIN authentication.",
  },
  {
    icon: ChartCandlestick,
    title: "Market Insights",
    description:
      "Explore financial market movements.",
  },
  {
    icon: Trophy,
    title: "Prediction Contests",
    description:
      "Explore contests and test your knowledge.",
  },
  {
    icon: Smartphone,
    title: "Mobile Experience",
    description:
      "Access MarketPe wherever you go.",
  },
];

export default function DownloadHighlights() {
  return (
    <section
      aria-label="MarketPe features"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
    >

      {highlights.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="group rounded-2xl border border-white/40 bg-white/25 p-4 text-center backdrop-blur-sm transition-colors hover:bg-white/40 sm:p-6"
          >

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/45 transition-transform motion-safe:group-hover:-translate-y-1">

              <Icon
                size={26}
                strokeWidth={1.8}
                className="text-[#065F46]"
                aria-hidden="true"
              />

            </div>

            <h3 className="mt-4 text-sm font-bold text-[#062B36] sm:text-base">
              {item.title}
            </h3>

            <p className="mt-2 text-xs leading-5 text-[#064E3B] sm:text-sm sm:leading-6">
              {item.description}
            </p>

          </div>
        );
      })}

    </section>
  );
}
