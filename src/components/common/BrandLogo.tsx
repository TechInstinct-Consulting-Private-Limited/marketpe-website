import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: {
    image: "h-9 w-auto",
    text: "text-[21px]",
  },
  md: {
    image: "h-12 w-auto",
    text: "text-[25px]",
  },
  lg: {
    image: "h-16 w-auto",
    text: "text-[32px]",
  },
};

export default function BrandLogo({
  variant = "light",
  size = "md",
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      aria-label="MarketPe Home"
      className="inline-flex shrink-0 items-center gap-2"
    >
      <Image
        src="/branding/marketpe-logo.png"
        alt=""
        width={128}
        height={128}
        unoptimized
        className={`${sizes[size].image} object-contain`}
      />

      <span
        className={`${sizes[size].text} whitespace-nowrap font-black leading-none tracking-[-1px] ${
          variant === "dark"
            ? "text-white"
            : "text-[#081C2C]"
        }`}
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