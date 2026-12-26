/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveContestMarketSnapshot } = require("../src/components/contests/details/contest-market-snapshot.ts");

const now = Date.parse("2026-12-25T07:00:00Z");
const baselineAt = "2026-12-24T10:11:08Z";
const quoteAt = Date.parse("2026-12-24T10:12:08Z");
const contest = (overrides = {}) => ({
    status: "OPEN",
    market: { currentPrice: "63083.00", changePercent: -1.29, observedAt: baselineAt, history: [], ...overrides },
});
const live = (overrides = {}) => ({
    quote: { value: 62977.10, changePercent: -0.02, observedAt: quoteAt, provider: "dhan",
        history: [], ...overrides },
    label: "Last available quote", direction: null, delayed: true, recent: false,
});
const noLive = { quote: null, label: "Last available quote", direction: null };

test("one selected market snapshot provides both displayed quote and exact autofill", () => {
    const result = resolveContestMarketSnapshot(contest(), live(), now);
    assert.equal(result.priceLabel, "62,977.10");
    assert.equal(result.predictionInput, "62977.10");
    assert.equal(result.changePercent, -0.02);
    assert.equal(result.observedAt, quoteAt);
    assert.match(result.updatedAt, /24 Dec 2026.*IST/);
    assert.equal(result.label, "Last available quote");
});
test("valid REST quote is the fallback and can be copied with its actual timestamp", () => {
    const result = resolveContestMarketSnapshot(contest(), noLive, now);
    assert.equal(result.priceLabel, "63,083.00");
    assert.equal(result.predictionInput, "63083.00");
    assert.equal(result.changePercent, -1.29);
    assert.equal(result.observedAt, Date.parse(baselineAt));
    assert.equal(result.label, "Last available quote");
});
test("missing change on selected quote never borrows the REST change", () => {
    const result = resolveContestMarketSnapshot(contest(), live({ changePercent: null }), now);
    assert.equal(result.priceLabel, "62,977.10");
    assert.equal(result.changePercent, null);
});
test("invalid, future, older, or unsupported streamed quote cannot replace baseline", () => {
    for (const overrides of [{ observedAt: Date.parse(baselineAt) - 1 }, { observedAt: now + 6000 },
        { value: 0 }, { value: NaN }, { value: -9 }, { provider: "synthetic" }]) {
        const result = resolveContestMarketSnapshot(contest(), live(overrides), now);
        assert.equal(result.priceLabel, "63,083.00");
        assert.equal(result.observedAt, Date.parse(baselineAt));
    }
});
test("terminal contests retain baseline instead of displaying another market observation", () => {
    for (const status of ["CLOSED", "SETTLED", "CANCELLED", "DRAFT"]) {
        assert.equal(resolveContestMarketSnapshot({ ...contest(), status }, live(), now).priceLabel, "63,083.00");
    }
});
test("missing or invalid price and timestamp do not invent an autofill", () => {
    for (const value of [null, "", "0", "NaN", "-1", "1e5"]) {
        const result = resolveContestMarketSnapshot(contest({ currentPrice: value }), noLive, now);
        assert.equal(result.priceLabel, "Unavailable");
        assert.equal(result.predictionInput, null);
        assert.equal(result.changePercent, null);
    }
    for (const observedAt of ["", "invalid", new Date(now + 6000).toISOString()]) {
        const result = resolveContestMarketSnapshot(contest({ observedAt }), noLive, now);
        assert.equal(result.priceLabel, "63,083.00");
        assert.equal(result.predictionInput, null);
        assert.equal(result.updatedAt, "Unavailable");
    }
});
test("autofill uses displayed precision and rejects rounded zero or unsupported prediction size", () => {
    assert.equal(resolveContestMarketSnapshot(contest({ currentPrice: "123456.1234" }), noLive, now).predictionInput, "123456.12");
    assert.equal(resolveContestMarketSnapshot(contest({ currentPrice: "0.001" }), noLive, now).predictionInput, null);
    assert.equal(resolveContestMarketSnapshot(contest({ currentPrice: "1000000000000" }), noLive, now).predictionInput, null);
});
test("chart only includes valid points at or before the selected observation", () => {
    const result = resolveContestMarketSnapshot(contest(), live({ history: [
        { at: quoteAt - 1000, value: 63000 }, { at: quoteAt, value: 62977.1 },
        { at: quoteAt + 1, value: 63100 }, { at: quoteAt - 2000, value: 0 },
    ] }), now);
    assert.deepEqual(result.history, [63000, 62977.1]);
    assert.deepEqual(result.times, [quoteAt - 1000, quoteAt]);
});
