
import type { AppPlatform } from "@/config/app-download";

interface PlatformIconProps {
  platform: AppPlatform;
  size?: number;
  className?: string;
}

export default function PlatformIcon({
  platform,
  size = 28,
  className = "",
}: PlatformIconProps) {
  if (platform === "android") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M6 9a6 6 0 0 1 12 0H6Z" />

        <path
          d="M8 4 6.5 1.8M16 4l1.5-2.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        <rect
          x="6"
          y="10"
          width="12"
          height="9"
          rx="1.5"
        />

        <rect
          x="2.5"
          y="10"
          width="2.5"
          height="8"
          rx="1.25"
        />

        <rect
          x="19"
          y="10"
          width="2.5"
          height="8"
          rx="1.25"
        />

        <rect
          x="8"
          y="17"
          width="2.8"
          height="6"
          rx="1.4"
        />

        <rect
          x="13.2"
          y="17"
          width="2.8"
          height="6"
          rx="1.4"
        />

        <circle cx="9" cy="6.8" r=".8" fill="white" />
        <circle cx="15" cy="6.8" r=".8" fill="white" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.1 12.3c0-2.1 1.7-3.3 1.8-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-3 1-3.8 2.3-1.6 2.8-.4 7 1.1 9.2.8 1.1 1.7 2.3 2.9 2.2 1.1 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.2-1.1 3-2.2.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.8zM14.8 5.7c.6-.8 1.1-1.8 1-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2.1-.5 2.7-1.3z" />
    </svg>
  );
}
