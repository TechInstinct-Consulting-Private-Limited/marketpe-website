/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const {
    parseLeaderboardFilters, parseGlobalLeaderboard, parseGlobalLeaderboardEnvelope,
    leaderboardPodium, formatLeaderboardReward,
} = require("../src/lib/global-leaderboard-presentation.ts");

const filters = { period: "ALL_TIME", instrument: "ALL" };
function player(position, rank, overrides = {}) {
    return { position, rank, name: "A••• B•••", played: 4, wins: 3, losses: 1,
        accuracy: "98.82", winRate: "75.00", totalReward: "1600.000000", isCurrentUser: false, ...overrides };
}
function board(entries = [], overrides = {}) {
    return { mode: "practice", currency: "DEMO_USDT", rankingPolicy: "WINS_ACCURACY_V1",
        timezone: "Asia/Kolkata", ...filters, asOf: "2026-12-28T10:00:00Z", startAt: null, endAt: null,
        totalPlayers: entries.length, limit: 100, instruments: [{ code: "NIFTY50", name: "NIFTY 50" }],
        entries, currentUser: null, ...overrides };
}

test("real database result preserves Wins-first ordering and renders two-decimal Demo USDT", () => {
    const first = player(1, 1);
    const second = player(2, 2, { played: 2, wins: 2, losses: 0, accuracy: "99.95", winRate: "100.00", totalReward: "900.000000" });
    const result = parseGlobalLeaderboardEnvelope({ success: true, data: board([first, second]) }, filters, true);
    assert.deepEqual(result.entries.map(entry => entry.rank), [1, 2]);
    assert.deepEqual(result.entries.map(entry => entry.wins), [3, 2]);
    assert.equal(formatLeaderboardReward(result.entries[0].totalReward), "1,600.00");
    assert.equal(formatLeaderboardReward(result.entries[1].totalReward), "900.00");
});
test("equal displayed accuracy never overrides the server's full-precision ranks", () => {
    const result = parseGlobalLeaderboard(board([player(1, 1), player(2, 2)]), filters);
    assert.deepEqual(result.entries.map(entry => entry.rank), [1, 2]);
});
test("shared rank remains visible in the list and never manufactures a podium winner", () => {
    const tied = [player(1, 1), player(2, 1), player(3, 3)];
    assert.deepEqual(parseGlobalLeaderboard(board(tied), filters).entries.map(entry => entry.rank), [1, 1, 3]);
    assert.deepEqual(leaderboardPodium(tied), []);
    const thirdPlaceTie = [player(1, 1), player(2, 2), player(3, 3), player(4, 3)];
    assert.deepEqual(leaderboardPodium(thirdPlaceTie), []);
    assert.deepEqual(leaderboardPodium([player(1, 1), player(2, 2), player(3, 3)]).map(entry => entry.rank), [2, 1, 3]);
});
test("empty periods stay empty and do not fabricate a rank or placeholder player", () => {
    const result = parseGlobalLeaderboard(board([]), filters);
    assert.deepEqual(result.entries, []);
    assert.equal(result.totalPlayers, 0);
    assert.equal(result.currentUser, null);
    assert.deepEqual(leaderboardPodium(result.entries), []);
});
test("current user outside top 100 is separate, and guest presentation rejects personalized data", () => {
    const entries = Array.from({ length: 100 }, (_, i) => player(i + 1, 1));
    const currentUser = player(101, 101, { isCurrentUser: true, wins: 2, losses: 2 });
    const result = parseGlobalLeaderboard(board(entries, { totalPlayers: 101, currentUser }), filters);
    assert.equal(result.entries.length, 100);
    assert.equal(result.currentUser.rank, 101);
    assert.throws(() => parseGlobalLeaderboard(board(entries, { totalPlayers: 101, currentUser }), filters, true));
    const marked = player(1, 1, { isCurrentUser: true });
    assert.deepEqual(parseGlobalLeaderboard(board([marked], { currentUser: marked }), filters).currentUser, marked);
    assert.throws(() => parseGlobalLeaderboard(board([marked]), filters, true));
});
test("privacy and malformed responses fail closed; unknown properties are stripped", () => {
    for (const input of [
        board([player(1, 1, { name: "Abhishek Bhimrao" })]),
        board([player(1, 1, { name: "9876543210" })]),
        board([player(1, 1, { wins: 5 })]),
        board([player(1, 1, { accuracy: "NaN" })]),
        board([player(1, 1, { totalReward: "1600" })]),
        board([player(1, 1)], { mode: "real" }),
        board([player(1, 1)], { totalPlayers: 2 }),
        board([player(1, 1)], { period: "WEEKLY" }),
        board([player(2, 1)]),
    ]) assert.throws(() => parseGlobalLeaderboard(input, filters));
    const result = parseGlobalLeaderboard(board([player(1, 1, { rawName: "Private Name", userId: "private-id" })]), filters, true);
    assert.equal(JSON.stringify(result).includes("Private Name"), false);
    assert.equal(JSON.stringify(result).includes("private-id"), false);
});
test("valid filters only; unknown keys and repeated values are rejected", () => {
    assert.deepEqual(parseLeaderboardFilters(new URLSearchParams()), { period: "WEEKLY", instrument: "ALL" });
    assert.deepEqual(parseLeaderboardFilters(new URLSearchParams("period=MONTHLY&instrument=NIFTY50")), { period: "MONTHLY", instrument: "NIFTY50" });
    for (const query of ["period=YEARLY", "period=DAILY&period=MONTHLY", "instrument=", "instrument=ALL&mode=real", "userId=abc", "instrument=x%27%3B"]) {
        assert.throws(() => parseLeaderboardFilters(new URLSearchParams(query)));
    }
});
test("IST periodic windows and invalid response windows are distinguished", () => {
    const daily = { period: "DAILY", instrument: "ALL" };
    const result = parseGlobalLeaderboard(board([], { ...daily, startAt: "2026-12-27T18:30:00Z", endAt: "2026-12-28T18:30:00Z" }), daily);
    assert.equal(result.startAt, "2026-12-27T18:30:00Z");
    assert.throws(() => parseGlobalLeaderboard(board([], { ...daily, startAt: "2026-12-28T18:30:00Z", endAt: "2026-12-29T18:30:00Z" }), daily));
});
test("large reward totals are precise, and small nonzero rewards are not shown as zero", () => {
    assert.equal(formatLeaderboardReward("9223372036854.775807"), "92,23,37,20,36,854.78");
    assert.equal(formatLeaderboardReward("99.999999"), "100.00");
    assert.equal(formatLeaderboardReward("0.000001"), "<0.01");
    assert.equal(formatLeaderboardReward("0.000000"), "0.00");
    assert.equal(formatLeaderboardReward(null), "Unavailable");
});
