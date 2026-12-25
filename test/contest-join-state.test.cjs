/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveContestJoinState } = require("../src/components/contests/details/contest-join-state.ts");

const opensAt = "2026-12-25T10:02:00Z";
const locksAt = "2026-12-25T10:07:00Z";
const now = Date.parse("2026-12-25T10:04:00Z");
const contest = (overrides = {}) => ({
    mode: "practice", status: "OPEN", schedule: { opensAt, locksAt },
    players: 0, capacity: 10, participation: null, ...overrides,
});

test("open Practice entry is allowed during the valid entry window", () => {
    assert.deepEqual(resolveContestJoinState(contest(), now), { hasJoined: false, entriesOpen: true });
});

test("entry arriving while the modal is open immediately blocks duplicate join", () => {
    const before = contest();
    assert.equal(resolveContestJoinState(before, now).entriesOpen, true);
    const after = { ...before, players: 1, participation: { status: "ACTIVE", predictionValue: "82141.19" } };
    assert.deepEqual(resolveContestJoinState(after, now), { hasJoined: true, entriesOpen: false });
});

test("any confirmed existing participation blocks entry even if status changes", () => {
    for (const status of ["ACTIVE", "WON", "LOST", "CANCELLED"]) {
        const entry = { status, predictionValue: null };
        assert.equal(resolveContestJoinState(contest({ participation: entry }), now).entriesOpen, false);
    }
});

test("entry time must be within the server-defined opening and lock boundaries", () => {
    for (const time of [Date.parse(opensAt) - 1, Date.parse(locksAt), now + 3600000, null, NaN]) {
        assert.equal(resolveContestJoinState(contest(), time).entriesOpen, false);
    }
    assert.equal(resolveContestJoinState(contest(), Date.parse(opensAt)).entriesOpen, true);
    assert.equal(resolveContestJoinState(contest({ schedule: { opensAt: "", locksAt } }), now).entriesOpen, false);
});

test("non-open and Real contests cannot accept entries, regardless of schedule", () => {
    for (const status of ["SOON", "LIVE", "CLOSED", "SETTLED", "CANCELLED", "DRAFT"]) {
        assert.equal(resolveContestJoinState(contest({ status }), now).entriesOpen, false);
    }
    assert.equal(resolveContestJoinState(contest({ mode: "real" }), now).entriesOpen, false);
});

test("full or malformed capacity cannot be treated as joinable", () => {
    for (const overrides of [{ players: 10 }, { capacity: 0 }, { players: -1 },
        { players: NaN }, { capacity: NaN }, { capacity: 2.5 }]) {
        assert.equal(resolveContestJoinState(contest(overrides), now).entriesOpen, false);
    }
});
