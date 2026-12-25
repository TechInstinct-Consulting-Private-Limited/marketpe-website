import type { ContestDetailsData } from "./contest-details.types";

type JoinContestState = Pick<ContestDetailsData,
    "mode" | "status" | "schedule" | "players" | "capacity" | "participation"
>;

// Always use current authenticated participation, including updates arriving
// while the modal is open. This is a presentation guard, not a replacement
// for the server's atomic uniqueness and entry validation.
export function resolveContestJoinState(contest: JoinContestState, now: number | null) {
    const hasJoined = contest.participation != null;
    const opensAt = Date.parse(contest.schedule.opensAt);
    const deadline = Date.parse(contest.schedule.locksAt);
    const entriesOpen =
        !hasJoined &&
        contest.mode === "practice" &&
        contest.status === "OPEN" &&
        now !== null &&
        Number.isFinite(now) &&
        Number.isFinite(opensAt) &&
        Number.isFinite(deadline) &&
        now >= opensAt &&
        now < deadline &&
        Number.isSafeInteger(contest.players) &&
        Number.isSafeInteger(contest.capacity) &&
        contest.players >= 0 &&
        contest.players < contest.capacity;
    return { hasJoined, entriesOpen };
}
