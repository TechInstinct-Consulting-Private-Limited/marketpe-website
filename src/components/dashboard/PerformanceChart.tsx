
"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface PerformanceChartProps {
  data: number[];
  labels: string[];
}

export default function PerformanceChart({
  data,
  labels,
}: PerformanceChartProps) {
  const gradientId = useId();
  const reduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState<
    number | null
  >(null);

  if (data.length === 0) {
    return null;
  }

  const width = 640;
  const height = 250;

  const padding = {
    top: 25,
    right: 20,
    bottom: 32,
    left: 43,
  };

  const chartWidth =
    width - padding.left - padding.right;

  const chartHeight =
    height - padding.top - padding.bottom;

  const points = data.map((value, index) => {
    const safeValue = Math.max(0, Math.min(100, value));

    return {
      x:
        padding.left +
        (index / Math.max(data.length - 1, 1)) *
          chartWidth,

      y:
        padding.top +
        chartHeight -
        (safeValue / 100) * chartHeight,

      value: safeValue,
    };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const baseline = height - padding.bottom;

  const areaPath = `
    ${linePath}
    L ${points[points.length - 1].x} ${baseline}
    L ${points[0].x} ${baseline}
    Z
  `;

  const activePoint =
    activeIndex !== null ? points[activeIndex] : null;

  const tooltipX = activePoint
    ? Math.min(
        Math.max(activePoint.x - 37, padding.left),
        width - 95
      )
    : 0;

  const tooltipY = activePoint
    ? Math.max(activePoint.y - 42, 0)
    : 0;

  return (
    <div className="relative w-full min-w-0">

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="group"
        aria-label="Prediction accuracy trend chart"
        onMouseLeave={() => setActiveIndex(null)}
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
              stopColor="#00BF83"
              stopOpacity="0.25"
            />

            <stop
              offset="100%"
              stopColor="#00BF83"
              stopOpacity="0.01"
            />
          </linearGradient>
        </defs>

        {[100, 75, 50, 25, 0].map((value) => {
          const y =
            padding.top +
            chartHeight -
            (value / 100) * chartHeight;

          return (
            <g key={value}>
              <text
                x="0"
                y={y + 4}
                fill="#64748B"
                fontSize="12"
              >
                {value}%
              </text>

              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="5 5"
              />
            </g>
          );
        })}

        <motion.path
          d={areaPath}
          fill={`url(#${gradientId})`}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
        />

        <motion.path
          d={linePath}
          fill="none"
          stroke="#00BF83"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={
            reduceMotion ? false : { pathLength: 0 }
          }
          animate={{ pathLength: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
          }}
        />

        {points.map((point, index) => (
          <g key={index}>

            <circle
              cx={point.x}
              cy={point.y}
              r={activeIndex === index ? 6 : 4}
              fill="#FFFFFF"
              stroke="#00865D"
              strokeWidth="2"
              pointerEvents="none"
            />

            <circle
              cx={point.x}
              cy={point.y}
              r="15"
              fill="transparent"
              className="cursor-pointer focus-visible:stroke-emerald-500"
              tabIndex={0}
              role="button"
              aria-label={`${labels[index]}: ${point.value}% accuracy`}
              aria-pressed={activeIndex === index}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              onClick={() =>
                setActiveIndex(
                  activeIndex === index ? null : index
                )
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  setActiveIndex(index);
                }

                if (event.key === "Escape") {
                  setActiveIndex(null);
                }
              }}
            />

          </g>
        ))}

        {points.map((point, index) => {
          const showLabel =
            index === 0 ||
            index === points.length - 1 ||
            (index % 2 === 0 &&
              index < points.length - 2);

          if (!showLabel) return null;

          return (
            <text
              key={index}
              x={point.x}
              y={height - 7}
              textAnchor="middle"
              fontSize="11"
              fill="#64748B"
            >
              {labels[index]}
            </text>
          );
        })}

        {activePoint && (
          <g pointerEvents="none">

            <line
              x1={activePoint.x}
              x2={activePoint.x}
              y1={activePoint.y + 8}
              y2={baseline}
              stroke="#00BF83"
              strokeDasharray="4 4"
            />

            <rect
              x={tooltipX}
              y={tooltipY}
              width="75"
              height="30"
              rx="7"
              fill="#062B36"
            />

            <text
              x={tooltipX + 37.5}
              y={tooltipY + 19}
              textAnchor="middle"
              fontSize="12"
              fontWeight="bold"
              fill="#FFFFFF"
            >
              {activePoint.value}%
            </text>

          </g>
        )}

      </svg>

      <p className="sr-only" aria-live="polite">
        {activePoint && activeIndex !== null
          ? `${labels[activeIndex]}: ${activePoint.value}% accuracy`
          : ""}
      </p>

    </div>
  );
}
