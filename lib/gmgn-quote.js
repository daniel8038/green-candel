import { NATIVE_MINT, sameAddress } from "./gmgn-url.js";

function num(v) {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  if (!Number.isFinite(n) || n <= 0 || n > 1e12) return null;
  return n;
}

function pickUsd(obj) {
  if (!obj || typeof obj !== "object") return null;
  if (obj.price && typeof obj.price === "object") {
    const nested = num(obj.price.price ?? obj.price.usd ?? obj.price.value ?? obj.price.price_usd);
    if (nested) return nested;
  }
  // WS short keys: pu = price_usd, p = price
  const direct = num(
    obj.price_usd ?? obj.usd_price ?? obj.usdPrice ?? obj.current_price ?? obj.pu ?? obj.p
  );
  if (direct) return direct;
  if (Object.prototype.hasOwnProperty.call(obj, "price") && typeof obj.price !== "object") {
    return num(obj.price);
  }
  return null;
}

function pickSafety(obj) {
  if (obj.is_honeypot === true || obj.honeypot === 1 || obj.honeypot === true) return "risk";
  if (obj.is_honeypot === false || obj.honeypot === 0) return "safe";
  return null;
}

function pickAddress(obj) {
  const raw =
    obj.address ||
    obj.token_address ||
    obj.tokenAddress ||
    obj.base_address ||
    obj.mint ||
    obj.token_address_hash ||
    ((obj.pu != null || obj.price_usd != null || obj.price != null) && obj.a) ||
    null;
  return raw ? String(raw) : null;
}

function nestedToken(obj) {
  const n = obj?.token || obj?.base || obj?.base_token || obj?.token_info;
  return n && typeof n === "object" ? n : null;
}

function pickSymbol(obj) {
  if (!obj || typeof obj !== "object") return null;
  const nested = nestedToken(obj);
  const raw =
    obj.symbol ||
    obj.base_symbol ||
    obj.token_symbol ||
    obj.symbol_name ||
    nested?.symbol ||
    nested?.token_symbol ||
    null;
  if (raw == null) return null;
  const s = String(raw).trim();
  return s || null;
}

function pickName(obj) {
  if (!obj || typeof obj !== "object") return null;
  const nested = nestedToken(obj);
  const raw = obj.name || obj.token_name || obj.base_name || nested?.name || nested?.token_name || null;
  if (raw == null) return null;
  const s = String(raw).trim();
  return s || null;
}

/**
 * Walk GMGN JSON and collect token quotes + native USD hints.
 * @param {any} root
 */
export function extractQuotes(root) {
  /** @type {Array<{address:string,symbol:string|null,name:string|null,priceUsd:number,quoteSymbol:string|null,safety:string|null,solPrice:number|null,bnbPrice:number|null}>} */
  const found = [];
  const seen = new Set();
  const stack = [root];
  let steps = 0;

  while (stack.length && steps < 15000) {
    const cur = stack.pop();
    steps += 1;
    if (!cur || typeof cur !== "object") continue;
    if (seen.has(cur)) continue;
    seen.add(cur);

    if (Array.isArray(cur)) {
      for (let i = 0; i < cur.length; i += 1) stack.push(cur[i]);
      continue;
    }

    if (cur.channel && cur.data) stack.push(cur.data);

    const solPrice = num(cur.sol_price ?? cur.solPrice);
    const bnbPrice = num(cur.bnb_price ?? cur.bnbPrice);
    const address = pickAddress(cur);
    const priceUsd = pickUsd(cur);
    const symbol = pickSymbol(cur);
    const name = pickName(cur);

    if (address && priceUsd) {
      found.push({
        address,
        symbol,
        name,
        priceUsd,
        quoteSymbol: cur.pool?.quote_symbol || cur.quote_symbol || null,
        safety: pickSafety(cur),
        solPrice,
        bnbPrice,
      });
    } else if (address && (symbol || name)) {
      found.push({
        address,
        symbol,
        name,
        priceUsd: 0,
        quoteSymbol: null,
        safety: pickSafety(cur),
        solPrice,
        bnbPrice,
      });
    } else if (solPrice || bnbPrice) {
      found.push({
        address: "",
        symbol: null,
        name: null,
        priceUsd: 0,
        quoteSymbol: null,
        safety: null,
        solPrice,
        bnbPrice,
      });
    }

    for (const key of Object.keys(cur)) {
      const v = cur[key];
      if (v && typeof v === "object") stack.push(v);
    }
  }

  return found;
}

export function buildTokenQuote(ctx, hit, nativeUsdMap, quotedAt = Date.now()) {
  const isNative = sameAddress(hit.address, NATIVE_MINT[ctx.chain]);
  const nUsd = nativeUsdMap?.[ctx.chain] || hit.solPrice || hit.bnbPrice || null;
  return {
    chain: ctx.chain,
    address: ctx.address,
    tradeable: !!ctx.tradeable,
    symbol: hit.symbol,
    name: hit.name,
    priceUsd: hit.priceUsd,
    priceNative: isNative ? 1 : nUsd ? hit.priceUsd / nUsd : null,
    nativeUsd: nUsd,
    safety: hit.safety,
    quotedAt,
    source: "gmgn",
  };
}

export { NATIVE_MINT, sameAddress };
