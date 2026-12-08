/** Single source for GMGN URL / chain helpers. */

export const NATIVE_MINT = {
  sol: "So11111111111111111111111111111111111111112",
  bsc: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
};

export const CHAIN_ALIAS = {
  sol: "sol",
  solana: "sol",
  bsc: "bsc",
  binance: "bsc",
};

export const TRADEABLE = new Set(["sol", "bsc"]);

export function sameAddress(a, b) {
  if (!a || !b) return false;
  const as = String(a);
  const bs = String(b);
  if (/^0x/i.test(as) || /^0x/i.test(bs)) return as.toLowerCase() === bs.toLowerCase();
  return as === bs;
}

export function nativeSymbol(chain) {
  if (chain === "bsc") return "BNB";
  if (chain === "sol") return "SOL";
  return String(chain || "").toUpperCase();
}

export function nativeMint(chain) {
  return NATIVE_MINT[chain] || null;
}

export function posKey(chain, address) {
  return `${chain}:${address}`;
}

/**
 * @param {string} href
 * @returns {{ kind: 'token'|'other', chain?: string, address?: string, tradeable?: boolean }|null}
 */
export function readGmgnLocation(href) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "gmgn.ai") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const tokenIdx = parts.indexOf("token");
  if (tokenIdx < 1 || !parts[tokenIdx + 1]) return { kind: "other" };
  const chain = CHAIN_ALIAS[parts[tokenIdx - 1].toLowerCase()] || parts[tokenIdx - 1].toLowerCase();
  const address = parts[tokenIdx + 1].split("?")[0].split("#")[0];
  return {
    kind: "token",
    chain,
    address,
    tradeable: TRADEABLE.has(chain),
  };
}
