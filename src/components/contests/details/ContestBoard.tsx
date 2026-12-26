import { Trophy, Users, LockKeyhole } from "lucide-react";
import { formatWalletDisplayAmount } from "@/components/wallet/practice-wallet-presentation";
import type { ContestDetailsData } from "./contest-details.types";
import PracticeContestBoard from "./PracticeContestBoard";

function formatAmount(value: string | null) {
    if (value === null) return "Unavailable";

    if (!/^\d+(?:\.\d+)?$/.test(value)) {
        return "Unavailable";
    }

    const [whole, fraction = ""] = value.split(".");

    return `${new Intl.NumberFormat("en-IN").format(
        BigInt(whole)
    )}.${fraction.padEnd(2, "0").replace(/(\d{2}\d*?)0+$/, "$1")}`;
}

function Metric({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">
                {label}
            </p>
            <p className="mt-2 break-words text-lg font-bold tabular-nums text-slate-900">
                {value}
            </p>
        </div>
    );
}

export default function ContestBoard({
    contest,
}: {
    contest: ContestDetailsData;
}) {
    const settlement = contest.settlement;
    const isSettled = contest.status === "SETTLED";
    const isCancelled = contest.status === "CANCELLED";
    const showParticipants = contest.mode === "practice" && ["LIVE", "SETTLED"].includes(contest.status);

    const outcome =
        settlement.outcome === "WINNERS_FOUND"
            ? "Winners Declared"
            : settlement.outcome === "NO_ELIGIBLE_WINNERS"
              ? "No Eligible Winners"
              : "Results Declared";

    const money = (value: string | null) => {
        const amount = formatWalletDisplayAmount(value);
        return amount === "Unavailable" ? amount : `${amount} ${contest.currency}`;
    };

    return (
        <div className="min-w-0 space-y-5">

            <div>
                <h3 className="text-base font-bold text-slate-900">
                    Contest Overview
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                    Participation and verified settlement information
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <Metric
                    label="Participants"
                    value={`${contest.players} / ${contest.capacity}`}
                />

                <Metric
                    label="Prize Pool"
                    value={money(contest.prizePool)}
                />
            </div>

            {isSettled ? (
                <>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                        <Trophy
                            size={30}
                            className="mx-auto text-emerald-700"
                        />

                        <h4 className="mt-3 font-bold text-emerald-700">
                            {outcome}
                        </h4>

                        <p className="mt-3 text-xs text-emerald-700">
                            Final Market Value
                        </p>

                        <p className="mt-1 break-all text-3xl font-bold text-emerald-800">
                            {formatAmount(settlement.value)}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Metric
                            label="Qualified Participants"
                            value={
                                settlement.eligiblePlayerCount === null
                                    ? "Unavailable"
                                    : String(settlement.eligiblePlayerCount)
                            }
                        />

                        <Metric
                            label="Paid Winners"
                            value={
                                settlement.paidWinnerCount === null
                                    ? "Unavailable"
                                    : String(settlement.paidWinnerCount)
                            }
                        />

                        <Metric
                            label="Distributed Prize"
                            value={money(settlement.distributedPrize)}
                        />

                        <Metric
                            label="Unallocated Prize"
                            value={money(settlement.unallocatedPrize)}
                        />
                    </div>

                    <Metric
                        label="Settlement Source"
                        value={settlement.source ?? "Unavailable"}
                    />

                </>
            ) : isCancelled ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
                    <h4 className="font-bold text-rose-700">
                        Contest Cancelled
                    </h4>

                    <p className="mt-2 text-sm text-rose-600">
                        {settlement.cancelledReason ===
                        "INSUFFICIENT_PARTICIPANTS"
                            ? "Minimum participation requirement was not met."
                            : "This contest has been cancelled."}
                    </p>
                </div>
            ) : (
                <div className="rounded-xl border border-slate-200 p-8 text-center">
                    <Users
                        size={32}
                        className="mx-auto text-slate-400"
                    />

                    <h4 className="mt-3 text-sm font-bold text-slate-800">
                        {contest.status === "LIVE" ? "Contest Live" : "Results Not Declared"}
                    </h4>

                    <p className="mt-2 text-xs text-slate-500">
                        {contest.status === "LIVE" ? "Participant rankings are provisional until settlement." : "Settlement information will be available after contest completion."}
                    </p>
                </div>
            )}

            {showParticipants ? (
                <PracticeContestBoard key={contest.publicId + ":" + contest.status} publicId={contest.publicId} status={contest.status} />
            ) : <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">
                <LockKeyhole
                    size={16}
                    className="shrink-0 text-slate-500"
                />

                <p className="text-xs text-slate-500">
                    {isCancelled ? "Rankings are not published for cancelled contests." : contest.status === "CLOSED" ? "Final rankings will be published after settlement." : "Participant predictions remain private before entry lock."}
                </p>
            </div>}
        </div>
    );
}