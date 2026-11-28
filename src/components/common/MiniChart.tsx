
import { useId } from "react";

interface MiniChartProps {
  data: readonly number[];
  positive: boolean;
}

export default function MiniChart({
  data,
  positive,
}: MiniChartProps) {
  const gradientId = useId();

  const width = 300;
  const height = 80;
  const padding = 5;

  const color = positive
    ? "#00BF83"
    : "#EF4444";

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x =
      padding +
      (index / Math.max(data.length - 1, 1)) *
        (width - padding * 2);

    const y =
      height -
      padding -
      ((value - min) / range) *
        (height - padding * 2);

    return { x, y };
  });

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = [
    `${padding},${height}`,
    linePoints,
    `${width - padding},${height}`,
  ].join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="h-[75px] w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor={color}
            stopOpacity="0.20"
          />

          <stop
            offset="100%"
            stopColor={color}
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      {/* Chart Area */}

      <polygon
        points={areaPoints}
        fill={`url(#${gradientId})`}
      />

      {/* Chart Line */}

      <polyline
        points={linePoints}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
