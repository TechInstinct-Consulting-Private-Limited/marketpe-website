/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  HOME_MARKET_INSTRUMENTS, homeMarketCode, marketIndicesUrl, readHomeMarketResponse, serializeHomeQuotes, mergeHomeQuotes,
  restQuoteFor, homeHistory, presentHomeMarket,
} = require("../src/lib/home-market-presentation.ts");

const NOW = Date.parse("2026-12-25T10:00:00Z");
const at = (offset = 0) => new Date(NOW + offset).toISOString();
const index = name => ({name, category:"Index", currency:"INR"});
const raw = (changes = {}) => ({
  rawSymbol: "^NSEI", rawValue: 25280.40, percentChange: -0.96,
  provider: "yahoo-chart", marketState:"REGULAR", quoteUpdatedAt:at(-1000), ...changes,
});
const parsed = (...data) => readHomeMarketResponse({success:true,data}, NOW);
const noStream = {quote:null,recent:false};
const quote = (changes = {}) => ({
  value:25280.40,changePercent:-0.96,provider:"dhan-live",marketState:"REGULAR",
  observedAt:NOW-1000,history:[],...changes,
});

test("only explicitly supported configured Indian index names map to the shared feed", () => {
  assert.equal(homeMarketCode(index("NIFTY 50")),"NIFTY50");
  assert.equal(homeMarketCode(index("BANK NIFTY")),"BANKNIFTY");
  assert.equal(homeMarketCode(index("SENSEX")),"SENSEX");
  assert.equal(homeMarketCode(index("NIFTY MIDCAP 100")),"NIFTYMIDCAP100");
  assert.equal(homeMarketCode(index("NIFTY 500")),null);
  assert.equal(homeMarketCode(index("Bitcoin")),null);
  assert.equal(homeMarketCode({name:"NIFTY 50",category:"Crypto",currency:"USD"}),null);
});
test("backend URL uses only fixed server-known public route, no credentials or arbitrary path", () => {
  assert.equal(marketIndicesUrl("http://localhost:5000/api").href,"http://localhost:5000/api/market/indices");
  assert.equal(marketIndicesUrl("https://example.invalid/api/web/v1").href,"https://example.invalid/api/market/indices");
  for(const bad of [undefined,"file:///etc/passwd","https://name:pw@example.invalid","/api"]) assert.throws(()=>marketIndicesUrl(bad));
});
test("timestamped REST quote produces exact matching price and change with real observation date", () => {
  const snap = presentHomeMarket("NIFTY50",noStream,restQuoteFor(parsed(raw()),"NIFTY50"),NOW);
  assert.equal(snap.priceLabel,"25,280.40");
  assert.equal(snap.changePercent,-0.96);
  assert.match(snap.updatedAt,/25 Dec 2026.*03:29\s*pm IST/i);
  assert.equal(snap.label,"Last available quote");
  assert.equal(snap.history.length,1);
  assert.equal(snap.live,false);
});
test("fallback, unrecognized provider or wrong asset and invalid, missing, future timestamps are ignored", () => {
  for(const bad of [
    raw({provider:"fallback"}),raw({provider:"unknown"}),raw({rawSymbol:"BTC-USD"}),
    raw({rawSymbol:"^CNXIT"}),raw({rawValue:0}),raw({rawValue:-1}),raw({rawValue:"25280.40"}),
    raw({quoteUpdatedAt:null}),raw({quoteUpdatedAt:"2026-12-25T10:00:00"}),
    raw({quoteUpdatedAt:at(6000)}),raw({exchangeUpdatedAt:"invalid"}),null,
  ]) assert.deepEqual(parsed(bad),{});
  for(const bad of [null,{}, {success:false,data:[raw()]},{data:{indices:[raw()]}}]) assert.throws(()=>readHomeMarketResponse(bad,NOW));
});
test("public BFF output contains only verified quote fields and round trips original observation time", () => {
  const list = serializeHomeQuotes(parsed(raw({accessToken:"unrelated",quoteUpdatedAt:at(-2000)})));
  assert.deepEqual(Object.keys(list[0]).sort(),["marketState","percentChange","provider","quoteUpdatedAt","rawSymbol","rawValue"].sort());
  assert.deepEqual(readHomeMarketResponse({success:true,data:list},NOW),parsed(raw({quoteUpdatedAt:at(-2000)})));
});
test("missing price is unavailable and unsupported crypto never borrows another index quote", () => {
  const missing=presentHomeMarket("SENSEX",noStream,null,NOW);
  assert.equal(missing.priceLabel,"Unavailable");
  assert.equal(missing.changePercent,null);
  assert.equal(missing.updatedAt,null);
  assert.deepEqual(missing.history,[]);
  assert.equal(presentHomeMarket(null,{quote:quote(),recent:true},quote(),NOW).label,"Market data not supported");
  assert.equal(restQuoteFor(parsed(raw()),"SENSEX"),null);
});
test("newest selected source wins; equal timestamp uses provider priority, no borrowed daily change", () => {
  const live=quote({changePercent:null});
  const rest=quote({provider:"yahoo-chart",value:25100,changePercent:5});
  let snap=presentHomeMarket("NIFTY50",{quote:live,recent:true},rest,NOW);
  assert.equal(snap.priceLabel,"25,280.40");
  assert.equal(snap.changePercent,null);
  assert.equal(snap.label,"Live market update");
  snap=presentHomeMarket("NIFTY50",{quote:live,recent:true},{...rest,observedAt:NOW},NOW);
  assert.equal(snap.priceLabel,"25,100.00");
  assert.equal(snap.changePercent,5);
  assert.equal(snap.live,false);
});
test("market closed explicitly, stale, disconnected, and non-live providers are never labelled live", () => {
  const q=quote();
  assert.equal(presentHomeMarket("NIFTY50",{quote:{...q,marketState:"CLOSED"},recent:true},null,NOW).label,"Market closed");
  assert.equal(presentHomeMarket("NIFTY50",{quote:{...q,observedAt:NOW-61000},recent:true},null,NOW).label,"Last available quote");
  assert.equal(presentHomeMarket("NIFTY50",{quote:q,recent:false},null,NOW).label,"Last available quote");
  assert.equal(presentHomeMarket("NIFTY50",{quote:{...q,provider:"yahoo-chart"},recent:true},null,NOW).live,false);
  assert.equal(presentHomeMarket("NIFTY50",{quote:{...q,marketState:"UNKNOWN"},recent:true},null,NOW).live,false);
});
test("REST merges only distinct newer observations and retains verified previous samples on empty response", () => {
  const first=parsed(raw({quoteUpdatedAt:at(-3000)}));
  const second=parsed(raw({quoteUpdatedAt:at(-1000),rawValue:25281}));
  const both=mergeHomeQuotes(first,second);
  assert.deepEqual(both["^NSEI"].history,[{at:NOW-3000,value:25280.4},{at:NOW-1000,value:25281}]);
  assert.deepEqual(mergeHomeQuotes(both,first),both);
  assert.deepEqual(mergeHomeQuotes(both,second),both);
  assert.deepEqual(mergeHomeQuotes(both,{}),both);
});
test("old history resets on a provider switch and long gap; equal timestamps prefer higher provider", () => {
  const first=parsed(raw({quoteUpdatedAt:at(-360000)}));
  const newer=parsed(raw());
  assert.equal(mergeHomeQuotes(first,newer)["^NSEI"].history.length,1);
  const switched=parsed(raw({provider:"dhan-live"}));
  assert.equal(mergeHomeQuotes(newer,switched)["^NSEI"].provider,"dhan-live");
  assert.equal(mergeHomeQuotes(switched,newer)["^NSEI"].provider,"dhan-live");
  assert.equal(mergeHomeQuotes(first,switched)["^NSEI"].history.length,1);
});
test("chart only contains valid ordered distinct real observations at or before the selected quote", () => {
  const q=quote({history:[
    {at:NOW-5000,value:25000},{at:NOW-4000,value:0},{at:NOW-5000,value:25001},
    {at:NOW+1000,value:26000},{at:NOW-1000,value:1},
  ]});
  assert.deepEqual(homeHistory(q,NOW),[{at:NOW-5000,value:25001},{at:NOW-1000,value:25280.4}]);
  assert.equal(homeHistory({...q,history:[]},NOW).length,1);
});
test("invalid live quote cannot replace verified REST snapshot", () => {
  for (const bad of [quote({provider:"fallback"}),quote({value:0}),quote({observedAt:NOW+6000})]) {
    const snap=presentHomeMarket("NIFTY50",{quote:bad,recent:true},quote({provider:"yahoo-chart",value:25279}),NOW);
    assert.equal(snap.priceLabel,"25,279.00");
    assert.equal(snap.live,false);
  }
});

test("home lists only the four supported indices, with no illustrative crypto card", () => {
  assert.deepEqual(HOME_MARKET_INSTRUMENTS.map(homeMarketCode), ["NIFTY50", "BANKNIFTY", "SENSEX", "NIFTYMIDCAP100"]);
  assert.equal(new Set(HOME_MARKET_INSTRUMENTS.map(m => m.id)).size, 4);
  assert.ok(HOME_MARKET_INSTRUMENTS.every(m => !("price" in m) && !("history" in m)));
});
