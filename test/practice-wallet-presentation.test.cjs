/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  presentPracticeWallet, presentWalletTransaction, presentWalletPage, appendWalletPage,
  refreshWalletHistory, canLoadMore, filterWalletTransactions, loadPracticeWalletSnapshot,
  formatWalletAtomic, formatWalletDisplayAmount, walletDate,
} = require("../src/components/wallet/practice-wallet-presentation.ts");
const wallet = (changes = {}) => ({
  mode: "practice",
  wallet: { currency: "DEMO_USDT", available: "1140.000000", reserved: "0.000000", ...changes },
});
const tx = (changes = {}) => ({
  id: "tx-1", type: "ENTRY_RESERVED", amount: "1.000000",
  availableDelta: "-1.000000", reservedDelta: "1.000000",
  contest: { publicId: "sensex-custom-20261225-test", title: "SENSEX Daily Prediction" },
  entryId: "entry-1", createdAt: "2026-12-25T11:07:00Z", ...changes,
});
const refund = (changes = {}) => tx({
  type: "ENTRY_REFUNDED", availableDelta: "1.000000", reservedDelta: "-1.000000", ...changes,
});
const reward = (changes = {}) => tx({
  type: "REWARD_CREDITED", amount: "100.000000", availableDelta: "100.000000", reservedDelta: "0.000000", ...changes,
});
const settled = (changes = {}) => tx({
  type: "ENTRY_SETTLED", amount: "10.000000", availableDelta: "0.000000", reservedDelta: "-10.000000", ...changes,
});
const page = (number, size, total, transactions) => ({
  transactions, pagination: { page: number, pageSize: size, total, totalPages: Math.ceil(total / size) },
});

test("Practice wallet balance matches website screenshot and total is exact", () => {
  assert.deepEqual(presentPracticeWallet(wallet()), { available: "1,140.00", reserved: "0.00", total: "1,140.00" });
  assert.deepEqual(presentPracticeWallet(wallet({ available: "1139.000000", reserved: "1.000000" })), {
    available: "1,139.00", reserved: "1.00", total: "1,140.00",
  });
  assert.deepEqual(presentPracticeWallet(wallet({ available: "0.000001", reserved: "0.000002" })), {
    available: "<0.01", reserved: "<0.01", total: "<0.01",
  });
});

test("wallet refuses missing, invalid, legacy and Real balances, never inventing zero", () => {
  for (const input of [null, {}, { ...wallet(), mode: "real" }, wallet({ currency: "USDT" }), wallet({ available: null }),
    wallet({ reserved: "" }), wallet({ available: 100 }), wallet({ available: "1e3" }), wallet({ available: "-1.000000" }),
    wallet({ available: "9223372036854.775808" })]) assert.throws(() => presentPracticeWallet(input));
});

test("maximum six-place atomic balances use exact arithmetic before rounding the display", () => {
  const max = "9223372036854.775807";
  const value = presentPracticeWallet(wallet({ available: max, reserved: max }));
  assert.equal(value.available, "92,23,37,20,36,854.78");
  assert.equal(value.total, "1,84,46,74,40,73,709.55");
  assert.equal(formatWalletAtomic(-1n, true), "−<0.01");
});

test("reservation displays actual available debit and reserved credit", () => {
  const item = presentWalletTransaction(tx());
  assert.equal(item.label, "Entry Reserved");
  assert.equal(item.amount, "−1.00");
  assert.equal(item.reservedChange, "+1.00");
  assert.equal(item.tone, "debit");
  assert.equal(item.category, "ENTRIES");
});

test("refund is a confirmed ledger credit, not a contest status or reward", () => {
  const item = presentWalletTransaction(refund());
  assert.equal(item.amount, "+1.00");
  assert.equal(item.reservedChange, "−1.00");
  assert.equal(item.label, "Entry Refunded");
  assert.equal(item.category, "REFUNDS");
});

test("settlement consumes reserved money and is not a second debit or +0.00 reward", () => {
  const item = presentWalletTransaction(settled());
  assert.equal(item.amount, "10.00");
  assert.equal(item.tone, "neutral");
  assert.equal(item.detail, "From reserved balance");
  assert.equal(item.reservedChange, "−10.00");
  assert.equal(item.category, "ENTRIES");
});

test("reward and starting balance use their actual confirmed ledger amounts", () => {
  const won = presentWalletTransaction(reward());
  assert.equal(won.amount, "+100.00");
  assert.equal(won.reservedChange, null);
  assert.equal(won.category, "REWARDS");
  const welcome = presentWalletTransaction(tx({
    type: "WELCOME", amount: "100.000000", availableDelta: "100.000000",
    reservedDelta: "0.000000", contest: null, entryId: null,
  }));
  assert.equal(welcome.label, "Starting Balance");
  assert.equal(welcome.title, "Practice wallet");
  assert.equal(welcome.amount, "+100.00");
});

test("zero amount is neutral, not a credited win or a negative or positive zero", () => {
  const zero = presentWalletTransaction(tx({ amount: "0.000000", availableDelta: "0.000000", reservedDelta: "0.000000" }));
  assert.equal(zero.amount, "0.00");
  assert.equal(zero.tone, "neutral");
  assert.equal(zero.reservedChange, null);
});

test("unknown type, invalid amount, inconsistent movements and missing timestamps fail closed", () => {
  for (const bad of [
    tx({ type: "DEPOSIT" }), tx({ amount: "1" }), tx({ id: "" }), tx({ availableDelta: "1.000000" }),
    refund({ reservedDelta: "0.000000" }), settled({ availableDelta: "-10.000000" }),
    reward({ availableDelta: "99.000000" }), reward({ reservedDelta: "1.000000" }),
    tx({ createdAt: "" }), tx({ createdAt: "2026-12-25T16:37:00" }),
  ]) assert.throws(() => presentWalletTransaction(bad));
});

test("ledger timestamps render in IST, not the host timezone", () => {
  assert.match(walletDate("2026-12-25T11:07:00Z"), /25 Dec 2026.*04:37\s*pm IST/i);
  assert.equal(walletDate("2026-12-25T16:37:00"), null);
});

test("filters isolate entries, reward and refund; welcome remains visible in All", () => {
  const list = presentWalletPage(page(1, 5, 5, [
    refund({ id: "a" }), tx({ id: "b" }), reward({ id: "c" }), settled({ id: "d" }),
    tx({ id: "e", type: "WELCOME", amount: "100.000000", availableDelta: "100.000000", reservedDelta: "0.000000", contest: null, entryId: null }),
  ]), 1, 5);
  assert.deepEqual(filterWalletTransactions(list, "ALL").map((x) => x.id), ["a", "b", "c", "d", "e"]);
  assert.deepEqual(filterWalletTransactions(list, "ENTRIES").map((x) => x.id), ["b", "d"]);
  assert.deepEqual(filterWalletTransactions(list, "REWARDS").map((x) => x.id), ["c"]);
  assert.deepEqual(filterWalletTransactions(list, "REFUNDS").map((x) => x.id), ["a"]);
});

test("pagination preserves server total and can load older matches", () => {
  const first = presentWalletPage(page(1, 2, 3, [tx({ id: "a" }), settled({ id: "b" })]), 1, 2);
  assert.equal(first.total, 3);
  assert.equal(first.transactions.length, 2);
  assert.equal(filterWalletTransactions(first, "REFUNDS").length, 0);
  assert.equal(canLoadMore(first), true);
  const last = presentWalletPage(page(2, 2, 3, [refund({ id: "c" })]), 2, 2);
  const merged = appendWalletPage(first, last);
  assert.equal(merged.transactions.length, 3);
  assert.equal(filterWalletTransactions(merged, "REFUNDS").length, 1);
  assert.equal(canLoadMore(merged), false);
});

test("malformed history, wrong page or size, count mismatch and duplicate IDs are rejected", () => {
  for (const bad of [
    null, {}, page(2, 2, 3, [tx()]), page(1, 3, 3, [tx()]), page(1, 2, 3, [tx()]),
    page(1, 2, 2, [tx(), tx()]),
    { ...page(1, 2, 2, [tx(), tx({ id: "b" })]), pagination: { page: 1, pageSize: 2, total: 2, totalPages: 2 } },
  ]) assert.throws(() => presentWalletPage(bad, 1, 2));
});

test("empty history is a valid response but malformed or missing history is not empty", () => {
  const empty = presentWalletPage(page(1, 20, 0, []));
  assert.deepEqual(empty.transactions, []);
  assert.equal(canLoadMore(empty), false);
  assert.equal(filterWalletTransactions(null, "ALL"), null);
});

test("page merge refuses offsets shifted by a new transaction or duplicate IDs", () => {
  const first = presentWalletPage(page(1, 2, 3, [tx({ id: "a" }), tx({ id: "b" })]), 1, 2);
  const duplicate = presentWalletPage(page(2, 2, 3, [tx({ id: "b" })]), 2, 2);
  const shifted = presentWalletPage(page(2, 2, 4, [tx({ id: "c" }), tx({ id: "d" })]), 2, 2);
  assert.throws(() => appendWalletPage(first, duplicate), /Refresh/);
  assert.throws(() => appendWalletPage(first, shifted), /Refresh/);
});

test("unchanged first page preserves older loaded records; new activity resets offsets", () => {
  const first = presentWalletPage(page(1, 2, 3, [tx({ id: "a" }), tx({ id: "b" })]), 1, 2);
  const merged = appendWalletPage(first, presentWalletPage(page(2, 2, 3, [tx({ id: "c" })]), 2, 2));
  assert.deepEqual(refreshWalletHistory(merged, first).transactions.map((x) => x.id), ["a", "b", "c"]);
  const updated = presentWalletPage(page(1, 2, 4, [tx({ id: "new" }), tx({ id: "a" })]), 1, 2);
  assert.deepEqual(refreshWalletHistory(merged, updated).transactions.map((x) => x.id), ["new", "a"]);
});

test("wallet is initialized before first history read, with independent failure states", async () => {
  const order = [];
  const loaded = await loadPracticeWalletSnapshot(async () => {
    order.push("wallet"); return wallet();
  }, async (n, size) => {
    order.push("history"); assert.equal(n, 1); assert.equal(size, 20); return page(1, 20, 0, []);
  });
  assert.deepEqual(order, ["wallet", "history"]);
  assert.equal(loaded.wallet.status, "fulfilled");
  assert.equal(loaded.history.status, "fulfilled");
  const badWallet = await loadPracticeWalletSnapshot(async () => { throw new Error("wallet failed"); }, async () => page(1, 20, 0, []));
  assert.equal(badWallet.wallet.status, "rejected");
  assert.equal(badWallet.history.status, "fulfilled");
  const badHistory = await loadPracticeWalletSnapshot(async () => wallet(), async () => { throw new Error("history failed"); });
  assert.equal(badHistory.wallet.status, "fulfilled");
  assert.equal(badHistory.history.status, "rejected");
});


test("wallet UI consistently rounds to two decimals without changing exact ledger math", () => {
  assert.deepEqual(presentPracticeWallet(wallet({ available: "185.333333", reserved: "50.000000" })), {
    available: "185.33", reserved: "50.00", total: "235.33",
  });
  assert.deepEqual(presentPracticeWallet(wallet({ available: "1.004000", reserved: "2.004000" })), {
    available: "1.00", reserved: "2.00", total: "3.01",
  });
  assert.equal(formatWalletDisplayAmount("333.333333"), "333.33");
  assert.equal(formatWalletDisplayAmount("1.005000"), "1.01");
  assert.equal(formatWalletDisplayAmount("99999.999999"), "1,00,000.00");
  assert.equal(formatWalletDisplayAmount("-1.005000", true), "−1.01");
  assert.equal(formatWalletDisplayAmount("0.000001"), "<0.01");
  assert.equal(formatWalletDisplayAmount("0"), "0.00");
  for (const bad of [null, 185.33, "", "1e3", "185.3333333", "-1.000000", "9223372036854.775808"]) {
    assert.equal(formatWalletDisplayAmount(bad), "Unavailable");
  }
  const item = presentWalletTransaction(reward({ amount: "333.333333", availableDelta: "333.333333" }));
  assert.equal(item.amount, "+333.33");
  // Same rounded display does not make an inconsistent ledger valid.
  assert.throws(() => presentWalletTransaction(reward({ amount: "333.333333", availableDelta: "333.333334" })));
});
