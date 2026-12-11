/**
 * Pure-function fixture smoke (no browser).
 * Run: node scripts/smoke.mjs
 */
import { readGmgnLocation, posKey, sameAddress, NATIVE_MINT } from "../lib/gmgn-url.js";
import { extractQuotes, buildTokenQuote } from "../lib/gmgn-quote.js";
import {
  assertFresh,
  quoteAgeMs,
  QUOTE_FRESH_MS,
  QUOTE_MAX_AGE_MS,
  TOTAL_FEE_BPS,
} from "../lib/engine.js";

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error("FAIL:", msg);
  } else {
    console.log("ok:", msg);
  }
}

// --- gmgn-url ---
{
  const sol = readGmgnLocation("https://gmgn.ai/sol/token/So11111111111111111111111111111111111111112");
  assert(sol?.kind === "token" && sol.chain === "sol" && sol.tradeable, "parse SOL token URL");
  const bsc = readGmgnLocation("https://www.gmgn.ai/bsc/token/0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c");
  assert(bsc?.kind === "token" && bsc.chain === "bsc" && bsc.tradeable, "parse BSC token URL");
  const base = readGmgnLocation("https://gmgn.ai/base/token/0xabc");
  assert(base?.kind === "token" && base.tradeable === false, "Base not tradeable");
  assert(posKey("sol", "Abc") === "sol:Abc", "posKey");
  assert(sameAddress("0xAbC", "0xabc"), "EVM address case-insensitive");
}

// --- gmgn-quote ---
{
  const payload = {
    data: {
      token: {
        address: "TokenMint111",
        symbol: "FOO",
        name: "Foo",
        price: { price: 0.05 },
        sol_price: 150,
      },
    },
  };
  const hits = extractQuotes(payload);
  assert(hits.some((h) => h.address === "TokenMint111" && h.priceUsd === 0.05), "extract nested price.price");
  assert(hits.some((h) => h.solPrice === 150), "extract sol_price");

  const flat = extractQuotes({ address: "X", price_usd: "1.2", symbol: "X" });
  assert(flat[0]?.priceUsd === 1.2, "extract price_usd string");

  const short = extractQuotes({ channel: "token_activity", data: [{ a: "TokA", pu: "0.42", symbol: "A" }] });
  assert(short.some((h) => h.address === "TokA" && h.priceUsd === 0.42), "extract WS short keys pu/a");

  const windowInfo = extractQuotes({
    code: 0,
    data: [{ address: "TokB", symbol: "B", price: { price: "0.01" } }],
  });
  assert(windowInfo.some((h) => h.address === "TokB" && h.priceUsd === 0.01), "extract mutil_window price.price");

  const nestedMeta = extractQuotes({
    data: {
      address: "TokC",
      price_usd: 0.2,
      token: { symbol: "CAT", name: "Cat Coin" },
    },
  });
  assert(
    nestedMeta.some((h) => h.address === "TokC" && h.symbol === "CAT" && h.name === "Cat Coin"),
    "extract nested token.symbol/name",
  );

  const metaOnly = extractQuotes({
    data: { address: "TokD", symbol: "DOG", name: "Dog" },
  });
  assert(
    metaOnly.some((h) => h.address === "TokD" && h.symbol === "DOG" && !(h.priceUsd > 0)),
    "extract meta-only symbol without price",
  );

  const q = buildTokenQuote(
    { chain: "sol", address: "TokenMint111", tradeable: true },
    { address: "TokenMint111", symbol: "FOO", name: "Foo", priceUsd: 0.05, safety: null, solPrice: 150, bnbPrice: null },
    { sol: 150, bsc: null },
    12345
  );
  assert(q.priceNative === 0.05 / 150 && q.quotedAt === 12345 && q.source === "gmgn", "buildTokenQuote native");

  const nativeQ = buildTokenQuote(
    { chain: "sol", address: NATIVE_MINT.sol, tradeable: true },
    { address: NATIVE_MINT.sol, symbol: "SOL", name: "Sol", priceUsd: 150, safety: null, solPrice: 150, bnbPrice: null },
    { sol: 150 },
    1
  );
  assert(nativeQ.priceNative === 1, "native mint priceNative=1");
}

// --- engine freshness / fee constants ---
{
  const now = 1_000_000;
  assert(quoteAgeMs(now - 1000, now) === 1000, "quoteAgeMs");
  assert(assertFresh(now - 2000, now) === 2000, "assertFresh ≤3s");
  assert(assertFresh(now - 5000, now) === 5000, "assertFresh 3–8s still allowed at engine");
  let threw = false;
  try {
    assertFresh(now - 9000, now);
  } catch (e) {
    threw = e.message === "stale_quote";
  }
  assert(threw, "assertFresh >8s rejects");
  assert(QUOTE_FRESH_MS === 3000 && QUOTE_MAX_AGE_MS === 8000, "PRD timing constants");
  assert(TOTAL_FEE_BPS === 0, "no trading fee");
}

if (failed) {
  console.error(`\n${failed} fixture(s) failed`);
  process.exit(1);
}
console.log("\nall fixtures passed");
