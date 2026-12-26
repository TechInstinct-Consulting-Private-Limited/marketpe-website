"use client";

import { useRef, useState } from "react";
import { useWebsiteMarketQuote } from "@/hooks/useLiveMarketFeed";
import { resolveContestMarketSnapshot } from "./contest-market-snapshot";

import ContestHeader from "./ContestHeader";
import ContestMarketOverview from "./ContestMarketOverview";
import ContestParticipationPanel from "./ContestParticipationPanel";
import ContestSchedule from "./ContestSchedule";
import ContestDetailsTabs from "./ContestDetailsTabs";
import JoinContestModal from "./JoinContestModal";

import type { ContestDetailsData, ContestTab } from "./contest-details.types";

interface ContestDetailsViewProps {
    contest: ContestDetailsData;
    onJoin?: (prediction: string) => Promise<boolean>;
    joining?: boolean;
    joinError?: string;
}

export default function ContestDetailsView({
    contest,
    onJoin,
    joining = false,
    joinError = "",
}: ContestDetailsViewProps) {
    const [joinModalOpen, setJoinModalOpen] =
        useState(false);
    const [selectedTab, setSelectedTab] = useState<ContestTab | null>(null);
    const boardRef = useRef<HTMLDivElement>(null);
    const viewBoard = () => {
        setSelectedTab("board");
        boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const live = useWebsiteMarketQuote(contest.instrument.code, contest.market.observedAt);
    const marketSnapshot = resolveContestMarketSnapshot(contest, live);

    return (
       <main className="mx-auto w-full min-w-0 max-w-[1440px] space-y-4 pb-[calc(100px+env(safe-area-inset-bottom,0px))] sm:space-y-6 lg:pb-0">

            {/* Contest Header */}

            <ContestHeader contest={contest} />

            {/* Responsive Layout */}

            <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">

                {/* Left Content */}

                <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:min-w-0 xl:space-y-5">

                    {/* Market Overview */}

                    <div className="order-1 min-w-0">

                        <ContestMarketOverview
                            contest={contest}
                            marketSnapshot={marketSnapshot}
                        />

                    </div>

                    {/* Contest Schedule */}

                    <div className="order-3 min-w-0">

                        <ContestSchedule
                            contest={contest}
                        />

                    </div>

                    {/* Contest Tabs */}

                    <div className="order-4 min-w-0 scroll-mt-28" ref={boardRef}>

                        <ContestDetailsTabs
                            contest={contest}
                            selectedTab={selectedTab}
                            onTabChange={setSelectedTab}
                        />

                    </div>

                </div>

                {/* Participation Panel */}

                <aside className="order-2 min-w-0 xl:sticky xl:top-24 xl:col-start-2 xl:row-start-1">

                    <ContestParticipationPanel
                        contest={contest}
                        showMobileActionBar={!joinModalOpen}
                        onViewResults={viewBoard}
                        onJoin={() =>
                            setJoinModalOpen(true)
                        }
                    />

                </aside>

            </div>

            {/* Join Contest Modal */}

            <JoinContestModal
                contest={contest}
                marketSnapshot={marketSnapshot}
                open={joinModalOpen}
                onSubmit={onJoin}
                submitting={joining}
                error={joinError}
                onClose={() =>
                    setJoinModalOpen(false)
                }
            />

        </main>
    );
}
