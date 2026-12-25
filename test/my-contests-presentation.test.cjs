/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  presentMyContest, presentMyContests, myContestCounts, filterMyContests,
  presentMyContestWallet, formatMyContestDate,
} = require("../src/components/contests/my-contests-presentation.ts");

const entry = (changes = {}) => ({
  id: "entry-1",
  publicId: "sensex-custom-20261225-0625ca4eeb714cb7875a8a35f0232720",
  instrument: { code: "SENSEX", name: "SENSEX", exchange: "BSE" },
  title: "SENSEX Daily Prediction",
  entryStatus: "ACTIVE",
  currency: "DEMO_USDT",
  predictionValue: "82141.1900",
  entryFee: "1.000000",
  reward: "0.000000",
  rank: null,
  settlement: { value: null, cancelledReason: null, source: null },
  joinedAt: "2026-12-25T11:07:00Z",
  settledAt: null,
  ...changes,
});

test("all filters preserve the counts derived from one ALL result", () => {
  const entries = presentMyContests([
    entry(),
    entry({ id: "entry-2", entryStatus: "WON" }),
    entry({ id: "entry-3", entryStatus: "WON" }),
    entry({ id: "entry-4", entryStatus: "LOST" }),
    entry({ id: "entry-5", entryStatus: "CANCELLED" }),
  ]);
  const counts = { ALL: 5, ACTIVE: 1, WON: 2, LOST: 1, CANCELLED: 1 };
  assert.deepEqual(myContestCounts(entries), counts);
  for (const [filter, total] of Object.entries(counts)) {
    assert.equal(filterMyContests(entries, filter).length, total);
    assert.deepEqual(myContestCounts(entries), counts);
  }
});

test("empty and unknown status are not conflated with active", () => {
  assert.deepEqual(myContestCounts(presentMyContests([])), { ALL: 0, ACTIVE: 0, WON: 0, LOST: 0, CANCELLED: 0 });
  const entries = presentMyContests([entry({ entryStatus: "UNRECOGNIZED" })]);
  assert.equal(entries[0].status, "UNKNOWN");
  assert.equal(entries[0].reward, null);
  assert.equal(myContestCounts(entries).ACTIVE, 0);
  assert.equal(filterMyContests(entries, "ALL").length, 1);
});

test("malformed response and duplicate identifiers cannot masquerade as successful empty data", () => {
  for (const payload of [null, {}, { entries: [] }, ""]) {
    assert.throws(() => presentMyContests(payload));
  }
  assert.throws(() => presentMyContests([entry(), entry()]));
  assert.throws(() => presentMyContests([entry({ id: null })]));
});

test("active prediction is exact and cannot display a provisional result or reward", () => {
  const active = presentMyContest(entry({ reward: "10.000000", rank: 1, settlement: { value: "82141.1900" } }));
  assert.equal(active.prediction, "82,141.19");
  assert.equal(active.entryFee, "1.00 Demo USDT");
  assert.equal(active.actual, null);
  assert.equal(active.reward, null);
  assert.equal(active.rank, null);
  assert.equal(active.action, "View Prediction");
});

test("cancelled entry explains the verified cancellation reason but never invents a result or refund", () => {
  const cancelled = presentMyContest(entry({
    entryStatus: "CANCELLED", reward: "1.000000", rank: 1,
    settlement: { value: "82141.1900", cancelledReason: "INSUFFICIENT_PARTICIPANTS" },
  }));
  assert.equal(cancelled.cancellationReason, "Minimum participation requirement was not met.");
  assert.equal(cancelled.actual, null);
  assert.equal(cancelled.reward, null);
  assert.equal(cancelled.rank, null);
  assert.equal(cancelled.action, "View Details");
  assert.equal(presentMyContest(entry({ entryStatus: "CANCELLED" })).cancellationReason, "This contest was cancelled.");
});

test("won entry uses confirmed final reward and result rather than estimated prize pool", () => {
  const won = presentMyContest(entry({
    entryStatus: "WON", predictionValue: "24500.0000", entryFee: "10.000000",
    reward: "100.000000", rank: 1, winnerEligible: true,
    settlement: { value: "25584.8000", source: "VERIFIED" },
  }));
  assert.equal(won.prediction, "24,500.00");
  assert.equal(won.actual, "25,584.80");
  assert.equal(won.reward, "100.00 Demo USDT");
  assert.equal(won.rank, 1);
  assert.equal(won.eligibility, "Qualified");
  assert.equal(won.settlementSource, "VERIFIED");
  assert.equal(won.action, "View Results");
});

test("confirmed zero reward is distinct from missing reward and missing verified result", () => {
  const lost = presentMyContest(entry({ entryStatus: "LOST", reward: "0.000000", winnerEligible: false }));
  assert.equal(lost.reward, "0.00 Demo USDT");
  assert.equal(lost.actual, "Unavailable");
  assert.equal(lost.eligibility, "Not Qualified");
  assert.equal(presentMyContest(entry({ entryStatus: "WON", reward: null })).reward, "Unavailable");
});

test("currency and decimal precision remain exact; malformed values are unavailable", () => {
  const exact = presentMyContest(entry({ predictionValue: "001234567890123456.123456", entryFee: "0.000001" }));
  assert.equal(exact.prediction, "1,23,45,67,89,01,23,456.123456");
  assert.equal(exact.entryFee, "0.000001 Demo USDT");
  for (const predictionValue of ["0", "-1", "1e4", "123.1234567", "", null, 123]) {
    assert.equal(presentMyContest(entry({ predictionValue })).prediction, "Unavailable");
  }
  assert.equal(presentMyContest(entry({ currency: "USDT" })).entryFee, "Unavailable");
});

test("wallet uses only confirmed amounts and never displays missing balances as zero", () => {
  assert.deepEqual(presentMyContestWallet({ wallet: { currency: "DEMO_USDT", available: "1140.000000", reserved: "0.000000" } }),
    { available: "1,140.00 Demo USDT", reserved: "0.00 Demo USDT" });
  assert.deepEqual(presentMyContestWallet(null), { available: "Unavailable", reserved: "Unavailable" });
  assert.deepEqual(presentMyContestWallet({ wallet: { currency: "USDT", available: "100", reserved: "0" } }),
    { available: "Unavailable", reserved: "Unavailable" });
  assert.equal(presentMyContestWallet({ wallet: { available: "" } }).available, "Unavailable");
});

test("details navigation requires a valid public contest ID, not entry ID", () => {
  assert.equal(presentMyContest(entry()).publicId, entry().publicId);
  for (const publicId of [null, "", "../../wallet", "a/b", "https://example.com", "?foo"]) {
    assert.equal(presentMyContest(entry({ publicId })).publicId, null);
  }
});

test("dates render in IST independently of the host timezone", () => {
  const date = formatMyContestDate("2026-12-25T11:07:00Z");
  assert.match(date, /25 Dec 2026/);
  assert.match(date, /04:37\s*pm IST/i);
  assert.equal(formatMyContestDate("not a date"), null);
  assert.equal(formatMyContestDate(null), null);
});
