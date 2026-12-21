"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";

import { contestApi, type WebContest } from "@/lib/contest-api";
import { practiceApi, PracticeApiError, type ContestParticipation } from "@/lib/practice-api";
import ContestDetailsView from "@/components/contests/details/ContestDetailsView";
import type { ContestDetailsData, ContestPrizeTier } from "@/components/contests/details/contest-details.types";

function formatDecimal(value: number | null): string | null {
  return value === null ? null : value.toFixed(4);
}

function prizeTiers(contest: WebContest): ContestPrizeTier[] {
    const atomicScale = BigInt("1000000");
    const percentageScale = BigInt("10000");

    const poolAtomic = BigInt(
        contest.prizePool.amount.replace(".", "")
    );

    const formatAtomic = (value: bigint): string => {
        const whole = value / atomicScale;

        const fraction = (value % atomicScale)
            .toString()
            .padStart(6, "0");

        return `${whole}.${fraction}`;
    };

    return contest.prizeDistribution.map((tier) => {
        const percentageBps = BigInt(
            Math.round(tier.percent * 100)
        );

        const rankCount = BigInt(
            tier.endRank - tier.startRank + 1
        );

        const tierAtomic =
            (poolAtomic * percentageBps) /
            percentageScale;

        const perRankAtomic =
            tierAtomic / rankCount;

        return {
            rank: tier.label,
            startRank: tier.startRank,
            endRank: tier.endRank,
            percentage: String(tier.percent),
            amount: formatAtomic(tierAtomic),
            perRankAmount: formatAtomic(perRankAtomic),
        };
    });
}

function toDetails(contest: WebContest, participation: ContestParticipation): ContestDetailsData {
const prizes = prizeTiers(contest);

const firstRankBasePrize =
    prizes.find(
        (tier) =>
            tier.startRank <= 1 &&
            tier.endRank >= 1
    )?.perRankAmount ?? null;
  return {
    publicId: contest.publicId, mode: "practice", status: contest.status as ContestDetailsData["status"],
    instrument: { name: contest.instrument.name, code: contest.instrument.code, exchange: contest.instrument.exchange ?? "Market" },
    contestType: contest.contestType, question: contest.question,
    market: { currentPrice: formatDecimal(contest.market.currentPrice), changePercent: contest.market.changePercent ?? 0, observedAt: contest.market.observedAt ?? new Date(0).toISOString(), history: [] },
    prizePool: contest.prizePool.amount, entryFee: contest.entryFee.amount, firstRankBasePrize, currency: "Demo USDT",
    players: participation.capacity.players, capacity: participation.capacity.capacity,
    schedule: { opensAt: contest.schedule.opensAt ?? contest.schedule.liveAt ?? contest.schedule.closesAt ?? new Date(0).toISOString(), locksAt: participation.deadline ?? contest.schedule.liveAt ?? contest.schedule.closesAt ?? new Date(0).toISOString(),  targetAt: contest.schedule.closesAt ?? new Date(0).toISOString()},
    wallet: participation.wallet, prizes,
    winnerConfiguration: contest.winnerConfiguration,
    settlement: {
        value: participation.settlement?.value ?? null,
        source: participation.settlement?.source ?? null,
        declaredAt: participation.settlement?.declaredAt ?? null,

        outcome: participation.settlement?.outcome ?? null,

        eligiblePlayerCount:
            participation.settlement?.eligiblePlayerCount ?? null,

        paidWinnerCount:
            participation.settlement?.paidWinnerCount ?? null,

        distributedPrize:
            participation.settlement?.distributedPrize ?? null,

        unallocatedPrize:
            participation.settlement?.unallocatedPrize ?? null,

        cancelledAt:
            participation.settlement?.cancelledAt ?? null,

        cancelledReason:
            participation.settlement?.cancelledReason ?? null,
    },
    participation: participation.participation ? {
      status: participation.participation.status,
      predictionValue: participation.participation.predictionValue,
      joinedAt: participation.participation.joinedAt,
      settledAt: participation.participation.settledAt,
      rank: participation.participation.rank,
      reward: participation.participation.reward,
      predictionError:
          participation.participation?.predictionError ?? null,

      winnerEligible:
          participation.participation?.winnerEligible ?? null,
    } : null,
  };
}

export default function ContestDetailFoundation({
  publicId,
}: {
  publicId: string;
}) {
  const [contest, setContest] = useState<WebContest | null>(null);
  const [participation, setParticipation] = useState<ContestParticipation | null>(null);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const details = useMemo(() => contest && participation ? toDetails(contest, participation) : null, [contest, participation]);

  useEffect(() => {
  const controller = new AbortController();
  let inFlight = false;

  const loadContest = async () => {
    if (
      controller.signal.aborted ||
      inFlight ||
      joining
    ) {
      return;
    }

    inFlight = true;

    try {
      const [nextContest, nextParticipation] =
        await Promise.all([
          contestApi.get(publicId, controller.signal),
          practiceApi.getParticipation(
            publicId,
            controller.signal
          ),
        ]);

      if (!controller.signal.aborted) {
        setContest(nextContest);
        setParticipation(nextParticipation);
      }
    } catch (caught) {
      if (!controller.signal.aborted) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Contest details are currently unavailable."
        );
      }
    } finally {
      inFlight = false;
    }
  };

  void loadContest();

  const interval = window.setInterval(() => {
    void loadContest();
  }, 5000);

  const handleFocus = () => {
    void loadContest();
  };

  window.addEventListener("focus", handleFocus);

  return () => {
    controller.abort();
    window.clearInterval(interval);
    window.removeEventListener("focus", handleFocus);
  };
}, [publicId, joining]);



  const joinContest = useCallback(async (predictionValue: string) => {
    if (!/^\d{1,16}(?:\.\d{1,4})?$/.test(predictionValue) || /^0(?:\.0+)?$/.test(predictionValue)) {
      setError("Enter a positive prediction with up to four decimal places.");
      return false;
    }

    setJoining(true);
    setError("");
    try {
      const result = await practiceApi.joinContest(publicId, predictionValue);
      setParticipation(result.participation);

      window.dispatchEvent(
          new Event("practice-wallet-updated")
      );

      return true;
    } catch (caught) {
      setError(caught instanceof PracticeApiError ? caught.message : "Unable to confirm your contest entry.");
      return false;
    } finally {
      setJoining(false);
    }
  }, [publicId]);

  return (
    <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">
      {!details && !error && <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin text-[#00865D]" size={24} />Loading contest details…</div>}
      {error && !details && <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm font-semibold text-rose-700"><CircleAlert className="mx-auto mb-3" size={24} />{error}</div>}
      {details && <ContestDetailsView contest={details} onJoin={joinContest} joining={joining} joinError={error} />}
    </main>
  );
}
