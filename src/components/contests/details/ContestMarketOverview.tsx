"use client";

import {
    Activity,
    Clock3,
    TrendingDown,
    TrendingUp,
} from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";
import { useWebsiteMarketQuote, priceDirectionClass, marketTime } from "@/hooks/useLiveMarketFeed";

interface ContestMarketOverviewProps {
    contest: ContestDetailsData;
}

const formatPrice = (value: number | string | null) =>
    value === null || !Number.isFinite(Number(value))
        ? "Unavailable"
        : new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value));

function MarketChart({
    history,
    positive,
    times,
}: {
    history: number[];
    positive: boolean;
    times?: number[];
}) {
    const values = history.filter(Number.isFinite);

    if (values.length < 2) {
        return (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-white/15 text-sm text-slate-400">
                Market history unavailable
            </div>
        );
    }

    const width = 600;
    const height = 170;

    const chartWidth = 510;
    const chartHeight = 125;
    const paddingTop = 10;

    const min = Math.min(...values);
    const max = Math.max(...values);

    const range = max - min || 1;

    const color = positive ? "#34D399" : "#FB7185";

    const firstTime = times?.[0] ?? 0;
    const lastTime = times?.[times.length - 1] ?? 0;
    const timed = times?.length === values.length && lastTime > firstTime;
    const points = values.map((price, index) => ({
        x: (timed && times ? (times[index] - firstTime) / (lastTime - firstTime) : index / (values.length - 1)) * chartWidth,

        y:
            paddingTop +
            chartHeight -
            ((price - min) / range) * chartHeight,
    }));

    const linePath = points
        .map(
            (point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
        )
        .join(" ");

    const areaPath = `
        ${linePath}
        L ${chartWidth} ${chartHeight + paddingTop}
        L 0 ${chartHeight + paddingTop}
        Z
    `;

    const lastPoint = points[points.length - 1];

    const gridLines = Array.from(
        { length: 5 },
        (_, index) => ({
            y: paddingTop + (index / 4) * chartHeight,
            value: max - (index / 4) * (max - min),
        }),
    );

    return (
        <div className="mt-5 min-w-0 overflow-hidden">

            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="block h-auto max-h-[260px] w-full"
                role="img"
                aria-label="Observed market price history"
            >
                {gridLines.map((line, index) => (
                    <g key={index}>
                        <line
                            x1={0}
                            y1={line.y}
                            x2={chartWidth}
                            y2={line.y}
                            stroke="#345366"
                            strokeDasharray="4 5"
                            strokeWidth={1}
                        />

                        <text
                            x={chartWidth + 10}
                            y={line.y + 4}
                            fill="#94AFC0"
                            fontSize={11}
                        >
                            {formatPrice(line.value)}
                        </text>
                    </g>
                ))}

                <path
                    d={areaPath}
                    fill={color}
                    fillOpacity={0.1}
                />

                <path
                    d={linePath}
                    fill="none"
                    stroke={color}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <circle
                    cx={lastPoint.x}
                    cy={lastPoint.y}
                    r={5}
                    fill={color}
                    stroke="#0C293D"
                    strokeWidth={2}
                />

                {timed && [firstTime, (firstTime + lastTime) / 2, lastTime].map(
                    (time, index) => (
                        <text key={index} x={(index / 2) * chartWidth} y={160}
                            fill="#94AFC0" fontSize={11}
                            textAnchor={index === 0 ? "start" : index === 2 ? "end" : "middle"}>
                            {marketTime(time)}
                        </text>
                    ),
                )}
            </svg>

        </div>
    );
}

export default function ContestMarketOverview({
    contest,
}: ContestMarketOverviewProps) {
    const { market, instrument } = contest;

    const live = useWebsiteMarketQuote(instrument.code, market.observedAt);
    const marketPrice = live.quote?.value ?? market.currentPrice;
    const changePercent = live.quote ? live.quote.changePercent : market.changePercent;
    const positive = (changePercent ?? 0) >= 0;
    const liveHistory = live.quote && live.quote.history.length >= 2 ? live.quote.history : null;

    const TrendIcon = positive
        ? TrendingUp
        : TrendingDown;

    const observedAt = live.quote?.observedAt ?? Date.parse(market.observedAt);
    const updatedAt = Number.isFinite(observedAt) ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(observedAt) : "Unavailable";

    return (
        <section className="min-w-0 overflow-hidden rounded-2xl bg-[#0C293D] p-4 text-white shadow-sm sm:p-6">

            {/* Market header */}

            <div className="flex items-center justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                        <Activity size={21} />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold sm:text-base">
                            Market Overview
                        </h2>

                        <p className="mt-0.5 truncate text-xs text-slate-400">
                            {instrument.name} Index
                        </p>
                    </div>

                </div>

                <span className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300">
                    {instrument.exchange}
                </span>

            </div>

            {/* Market price */}

            <div className="mt-5 border-t border-white/10 pt-5">

                <p className="text-[10px] font-semibold tracking-wider text-slate-400 sm:text-xs">
                    CURRENT MARKET PRICE
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3">

                    <span className={`text-3xl font-bold tracking-tight tabular-nums transition-colors motion-reduce:transition-none sm:text-4xl ${priceDirectionClass(live.direction, true)}`}>
                        {formatPrice(marketPrice)}
                    </span>

                    {changePercent !== null && <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            positive
                                ? "bg-emerald-400/10 text-emerald-400"
                                : "bg-rose-400/10 text-rose-400"
                        }`}
                    >
                        <TrendIcon size={15} />

                        {positive ? "+" : ""}
                        {changePercent.toFixed(2)}%
                    </span>}

                </div>

            </div>

            {/* Market chart */}

            <MarketChart
                history={liveHistory ? liveHistory.map((point) => point.value) : market.history}
                times={liveHistory?.map((point) => point.at)}
                positive={positive}
            />

            {/* Market footer */}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">

                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock3 size={13} />

                    <span>
                        Updated: {updatedAt} IST
                    </span>
                </div>

                <span className="text-[11px] text-slate-400">
                    {live.label}
                </span>

            </div>

        </section>
    );
}
