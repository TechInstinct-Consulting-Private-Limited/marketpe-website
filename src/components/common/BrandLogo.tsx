
import Link from "next/link";
import { ChartCandlestick } from "lucide-react";

export default function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="MarketPe Home"
      className="inline-flex shrink-0 items-center gap-2"
    >
      <ChartCandlestick
        size={30}
        strokeWidth={2.5}
        className="text-[#00BF83]"
        aria-hidden="true"
      />

      <span
        className="text-[25px] font-black leading-none tracking-[-1px] text-[#081C2C]"
        style={{
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        MARKET
        <span className="text-[#00BF83]">PE</span>
      </span>
    </Link>
  );
}
