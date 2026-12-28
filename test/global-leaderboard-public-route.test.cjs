/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const { stripTypeScriptTypes } = require("node:module");
const presentation = require("../src/lib/global-leaderboard-presentation.ts");

function load(fetch, base = "http://localhost:5000/api/web/v1") {
    const file = path.join(__dirname, "../src/app/api/leaderboard/route.ts");
    const javascript = stripTypeScriptTypes(fs.readFileSync(file, "utf8"), { mode: "transform" })
        .replace(/import .*? from "next\/server";/, "const { NextResponse } = next;")
        .replace(/import .*? from "@\/lib\/global-leaderboard-presentation";/, "const { parseGlobalLeaderboardEnvelope, parseLeaderboardFilters } = presentation;")
        .replace("export async function GET", "async function GET")
        + "\nthis.GET = GET;";
    const context = {
        URL, URLSearchParams, AbortSignal, fetch, presentation, process: { env: { MARKETPE_BACKEND_URL: base } },
        next: { NextResponse: { json: (body, options) => ({ body, ...options }) } },
    };
    vm.runInNewContext(javascript, context);
    return context.GET;
}
const request = query => ({ url: "https://market-pe.com/api/leaderboard?" + query, headers: { cookie: "private" } });
function response(filter = "ALL") {
    return { success: true, data: {
        mode: "practice", currency: "DEMO_USDT", rankingPolicy: "WINS_ACCURACY_V1",
        period: "ALL_TIME", instrument: filter, timezone: "Asia/Kolkata", startAt: null, endAt: null,
        asOf: new Date().toISOString(), totalPlayers: 0, limit: 100, instruments: [], entries: [], currentUser: null,
    } };
}

test("public BFF uses configured fixed endpoint and coalesces identical guest requests", async () => {
    let calls = 0;
    const get = load(async (url, options) => {
        calls++;
        assert.equal(url.origin, "http://localhost:5000");
        assert.equal(url.pathname, "/api/leaders/practice/public");
        assert.equal(url.searchParams.get("period"), "ALL_TIME");
        assert.equal(url.searchParams.get("instrument"), "ALL");
        assert.equal(options.redirect, "error");
        assert.equal(options.headers.Accept, "application/json");
        assert.equal(options.headers.Authorization, undefined);
        assert.equal(options.headers.cookie, undefined);
        return { ok: true, json: async () => response() };
    });
    const query = request("period=ALL_TIME&instrument=ALL");
    const [first, second] = await Promise.all([get(query), get(query)]);
    assert.equal(calls, 1);
    assert.equal(first.body.success, true);
    assert.equal(second.body.data.currentUser, null);
    await get(query);
    assert.equal(calls, 1);
    assert.equal(first.headers["Cache-Control"], "no-store");
});
test("invalid filters and injected identities never reach the backend", async () => {
    const get = load(() => assert.fail("no upstream"));
    for (const query of ["period=YEARLY", "currentUserId=abc", "instrument=ALL&instrument=XYZ"]) {
        const result = await get(request(query));
        assert.equal(result.status, 400);
    }
});
test("guest response refuses personalized rows, and rejected responses are not cached", async () => {
    let calls = 0;
    const get = load(async () => {
        calls++;
        const payload = response();
        payload.data.currentUser = { position: 1, rank: 1, name: "A••• B•••", isCurrentUser: true };
        return { ok: true, json: async () => payload };
    });
    assert.equal((await get(request("period=ALL_TIME"))).status, 502);
    assert.equal((await get(request("period=ALL_TIME"))).status, 502);
    assert.equal(calls, 2);
});
test("different instrument filters cannot reuse other market rankings", async () => {
    let calls = 0;
    const get = load(async url => {
        calls++;
        return { ok: true, json: async () => response(url.searchParams.get("instrument")) };
    });
    const first = await get(request("period=ALL_TIME&instrument=NIFTY50"));
    const second = await get(request("period=ALL_TIME&instrument=SENSEX"));
    assert.equal(first.body.data.instrument, "NIFTY50");
    assert.equal(second.body.data.instrument, "SENSEX");
    assert.equal(calls, 2);
});
test("upstream throttling and unavailable responses return controlled errors", async () => {
    const get = load(async () => ({ status: 429, ok: false }));
    assert.equal((await get(request("period=ALL_TIME"))).status, 429);
    const invalidBase = load(() => assert.fail("no upstream"), "https://user:password@example.com");
    assert.equal((await invalidBase(request("period=ALL_TIME"))).status, 502);
});
