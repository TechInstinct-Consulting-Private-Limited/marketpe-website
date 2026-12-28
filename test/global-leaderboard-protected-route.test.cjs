/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const { stripTypeScriptTypes } = require("node:module");
const { parseLeaderboardFilters, parseGlobalLeaderboardEnvelope } = require("../src/lib/global-leaderboard-presentation.ts");

const endpoint = "contests/leaderboard/global";
const monthly = "period=MONTHLY&instrument=NIFTY50";
const fakeToken = "test-session-token";
const fakeSecret = "a".repeat(64);
const fakeDevice = "web:" + "b".repeat(64);
const validPlayer = { position: 1, rank: 1, name: "A••• B•••", played: 4, wins: 3, losses: 1,
    accuracy: "98.82", winRate: "75.00", totalReward: "1600.000000", isCurrentUser: true };
function board(overrides = {}) {
    return { mode: "practice", currency: "DEMO_USDT", rankingPolicy: "WINS_ACCURACY_V1",
        timezone: "Asia/Kolkata", period: "MONTHLY", instrument: "NIFTY50",
        asOf: "2026-12-28T10:00:00Z", startAt: "2026-11-30T18:30:00Z", endAt: "2026-12-31T18:30:00Z",
        totalPlayers: 1, limit: 100, instruments: [{ code: "NIFTY50", name: "NIFTY 50" }],
        entries: [validPlayer], currentUser: validPlayer, ...overrides };
}
function upstream(data) {
    return { ok: true, status: 200, json: async () => ({ success: true, data }) };
}
function json(body, options = {}) {
    return { body, status: options.status ?? 200, headers: options.headers };
}
function script(file, exportName, context) {
    const source = fs.readFileSync(path.join(__dirname, file), "utf8");
    const code = stripTypeScriptTypes(source, { mode: "transform" })
        .replace(/^import .*;$/gm, "")
        .replace("export async function " + exportName, "async function " + exportName) +
        "\nthis.entry = " + exportName + ";";
    vm.runInNewContext(code, context);
    return context.entry;
}
function loadRoute(backendProtectedRequest) {
    return script("../src/app/api/dashboard/leaderboard/route.ts", "GET", {
        URL, URLSearchParams, parseLeaderboardFilters, parseGlobalLeaderboardEnvelope, backendProtectedRequest,
        NextResponse: { json },
    });
}
const request = query => ({ url: "https://market-pe.com/api/dashboard/leaderboard?" + query });

test("protected route forwards only the fixed Website endpoint and validated filters; personal rank is preserved", async () => {
    let calls = 0;
    const get = loadRoute((target, options) => {
        calls++;
        assert.equal(target, endpoint);
        assert.equal(options.searchParams.get("period"), "MONTHLY");
        assert.equal(options.searchParams.get("instrument"), "NIFTY50");
        assert.equal(options.searchParams.size, 2);
        return upstream(board());
    });
    const result = await get(request(monthly));
    assert.equal(result.status, 200);
    assert.equal(result.body.data.currentUser.rank, 1);
    assert.equal(result.headers["Cache-Control"], "no-store");
    assert.equal(calls, 1);
});

test("protected route rejects user IDs, currency, mode and repeated filters before proxying", async () => {
    const get = loadRoute(() => assert.fail("must not call upstream"));
    for (const query of ["userId=x", "currency=INR", "mode=real", "instrument=ALL&instrument=NIFTY50"]) {
        assert.equal((await get(request(query))).status, 400);
    }
});

test("protected route sanitizes extra fields before sending them to the browser", async () => {
    const raw = { ...validPlayer, userId: "private-user-id", rawName: "Full Name", mobile: "private-mobile" };
    const get = loadRoute(() => upstream(board({ entries: [raw], currentUser: raw, privateField: "private-value" })));
    const result = await get(request(monthly));
    assert.equal(result.status, 200);
    assert.equal(result.body.data.currentUser.name, validPlayer.name);
    const serialized = JSON.stringify(result);
    assert.doesNotMatch(serialized, /private-user-id|Full Name|private-mobile|private-value/);
});

test("protected route fails closed for mismatched period, unmasked names and other invalid response data", async () => {
    for (const input of [
        board({ period: "WEEKLY" }),
        board({ entries: [{ ...validPlayer, name: "Full Name" }], currentUser: { ...validPlayer, name: "Full Name" } }),
        board({ currency: "INR" }),
    ]) {
        const result = await loadRoute(() => upstream(input))(request(monthly));
        assert.equal(result.status, 502);
        assert.equal(result.body.error.code, "INVALID_BACKEND_RESPONSE");
        assert.equal(result.headers["Cache-Control"], "no-store");
    }
});

test("protected route returns authentication errors unchanged instead of falling back to guest data", async () => {
    const unauthorized = { ok: false, status: 401, json: () => assert.fail("must not parse unauthorized response") };
    assert.equal(await loadRoute(() => unauthorized)(request(monthly)), unauthorized);
});

function loadProxy({ accessToken = fakeToken, deviceId = fakeDevice, fetch, baseUrl = "http://localhost:5000" }) {
    return script("../src/lib/server/backend-protected.ts", "backendProtectedRequest", {
        URL, URLSearchParams, AbortSignal, NextResponse: { json }, fetch,
        getAuthCookies: async () => ({ accessToken }),
        getBrowserDeviceId: async () => deviceId,
        authError: (status, code, message) => json({ success: false, error: { code, message } }, { status }),
        process: { env: { MARKETPE_BACKEND_URL: baseUrl, WEB_BFF_SECRET: fakeSecret } },
    });
}

test("existing protected proxy allowlists the new GET endpoint and sends trusted server auth headers only upstream", async () => {
    let calls = 0;
    const proxy = loadProxy({ fetch: async (url, options) => {
        calls++;
        assert.equal(url.pathname, "/api/web/v1/contests/leaderboard/global");
        assert.equal(url.searchParams.get("period"), "MONTHLY");
        assert.equal(url.searchParams.get("instrument"), "NIFTY50");
        assert.equal(options.method, "GET");
        assert.equal(options.headers.Authorization, "Bearer " + fakeToken);
        assert.equal(options.headers["X-Web-BFF-Secret"], fakeSecret);
        assert.equal(options.headers["X-Web-Device-ID"], fakeDevice);
        assert.equal(options.cache, "no-store");
        assert.equal(options.redirect, "error");
        assert.equal(options.body, undefined);
        return upstream(board());
    } });
    const result = await proxy(endpoint, { searchParams: new URLSearchParams(monthly) });
    assert.equal(result.status, 200);
    assert.equal(result.headers["Cache-Control"], "no-store");
    assert.equal(calls, 1);
    assert.equal(JSON.stringify(result).includes(fakeToken), false);
    assert.equal(JSON.stringify(result).includes(fakeSecret), false);
});

test("existing protected proxy rejects missing cookie, invalid device, mutations and non-allowlisted paths", async () => {
    const fetch = () => assert.fail("must not call upstream");
    const noCookie = loadProxy({ accessToken: null, fetch });
    assert.equal((await noCookie(endpoint)).status, 401);
    const noDevice = loadProxy({ deviceId: "invalid-device", fetch });
    assert.equal((await noDevice(endpoint)).status, 401);
    const proxy = loadProxy({ fetch });
    assert.equal((await proxy(endpoint, { method: "POST" })).status, 405);
    assert.equal((await proxy(endpoint + "/extra")).status, 400);
});
