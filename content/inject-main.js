/**
 * MAIN-world quote bridge.
 * - Only sniffs the page's own fetch/XHR/WS (no JWT, no private WSS login).
 * - Soft refresh uses the same same-origin APIs the logged-in page already calls:
 *   POST /api/v1/mutil_window_token_info
 */
(() => {
  if (window.__GMGN_PAPER_HOOK__) return;
  window.__GMGN_PAPER_HOOK__ = true;

  const NATIVE = {
    sol: "So11111111111111111111111111111111111111112",
    bsc: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
  };
  const ALIAS = { sol: "sol", solana: "sol", bsc: "bsc", binance: "bsc" };

  function sameAddr(a, b) {
    if (!a || !b) return false;
    const as = String(a);
    const bs = String(b);
    if (/^0x/i.test(as) || /^0x/i.test(bs)) return as.toLowerCase() === bs.toLowerCase();
    return as === bs;
  }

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
    // GMGN WS short keys: pu = price_usd
    const direct = num(
      obj.price_usd ?? obj.usd_price ?? obj.usdPrice ?? obj.current_price ?? obj.pu ?? obj.p
    );
    if (direct) return direct;
    if (Object.prototype.hasOwnProperty.call(obj, "price") && typeof obj.price !== "object") {
      return num(obj.price);
    }
    return null;
  }

  function pickAddr(obj) {
    const raw =
      obj.address ||
      obj.token_address ||
      obj.tokenAddress ||
      obj.base_address ||
      obj.mint ||
      // WS short key a = token_address (only trust when price-ish fields exist)
      ((obj.pu != null || obj.price_usd != null || obj.price != null) && obj.a) ||
      null;
    return raw ? String(raw) : null;
  }

  function extractQuotes(root) {
    const found = [];
    const seen = new Set();
    const stack = [root];
    let steps = 0;
    while (stack.length && steps < 20000) {
      const cur = stack.pop();
      steps += 1;
      if (!cur || typeof cur !== "object") continue;
      if (seen.has(cur)) continue;
      seen.add(cur);
      if (Array.isArray(cur)) {
        for (let i = 0; i < cur.length; i += 1) stack.push(cur[i]);
        continue;
      }

      // Unwrap common WS envelopes
      if (cur.channel && cur.data) stack.push(cur.data);

      const solPrice = num(cur.sol_price ?? cur.solPrice);
      const bnbPrice = num(cur.bnb_price ?? cur.bnbPrice);
      const address = pickAddr(cur);
      const priceUsd = pickUsd(cur);
      if (address && priceUsd) {
        found.push({
          address,
          symbol: cur.symbol || cur.base_symbol || cur.token_symbol || null,
          name: cur.name || cur.token_name || null,
          priceUsd,
          safety:
            cur.is_honeypot === true || cur.honeypot === 1 || cur.honeypot === true
              ? "risk"
              : cur.is_honeypot === false
                ? "safe"
                : null,
          solPrice,
          bnbPrice,
        });
      } else if (solPrice || bnbPrice) {
        found.push({
          address: "",
          symbol: null,
          name: null,
          priceUsd: 0,
          safety: null,
          solPrice,
          bnbPrice,
        });
      }
      for (const k of Object.keys(cur)) {
        const v = cur[k];
        if (v && typeof v === "object") stack.push(v);
      }
    }
    return found;
  }

  function readCtx() {
    try {
      const parts = location.pathname.split("/").filter(Boolean);
      const i = parts.indexOf("token");
      if (i < 1 || !parts[i + 1]) return { kind: "other" };
      const chain = ALIAS[parts[i - 1].toLowerCase()] || parts[i - 1].toLowerCase();
      return {
        kind: "token",
        chain,
        address: parts[i + 1].split("?")[0].split("#")[0],
        tradeable: chain === "sol" || chain === "bsc",
      };
    } catch {
      return { kind: "other" };
    }
  }

  function post(type, payload) {
    window.postMessage({ source: "gmgn-paper", type, payload }, "*");
  }

  const nativeUsd = { sol: null, bsc: null, solAt: 0, bscAt: 0 };
  let lastHit = null;
  let lastKey = "";
  let pageQuery = "";
  let lastPullAt = 0;
  let pullBusy = false;

  function rememberQuery(url) {
    try {
      const u = String(url || "");
      if (!u.includes("device_id=")) return;
      const q = u.split("?")[1];
      if (q) pageQuery = q;
    } catch {
      /* ignore */
    }
  }

  function publish(ctx, hit, at) {
    const isNative = sameAddr(hit.address, NATIVE[ctx.chain]);
    const nUsd = nativeUsd[ctx.chain];
    post("QUOTE", {
      chain: ctx.chain,
      address: ctx.address,
      tradeable: !!ctx.tradeable,
      symbol: hit.symbol,
      name: hit.name,
      priceUsd: hit.priceUsd,
      priceNative: isNative ? 1 : nUsd ? hit.priceUsd / nUsd : null,
      nativeUsd: nUsd,
      safety: hit.safety,
      quotedAt: at,
      source: "gmgn",
    });
  }

  function consider(payload) {
    const list = extractQuotes(payload);
    if (!list.length) return;
    const now = Date.now();
    let nativeChanged = false;
    for (const q of list) {
      if (q.solPrice) {
        nativeUsd.sol = q.solPrice;
        nativeUsd.solAt = now;
        nativeChanged = true;
      }
      if (q.bnbPrice) {
        nativeUsd.bsc = q.bnbPrice;
        nativeUsd.bscAt = now;
        nativeChanged = true;
      }
      if (q.address && q.priceUsd) {
        if (sameAddr(q.address, NATIVE.sol)) {
          nativeUsd.sol = q.priceUsd;
          nativeUsd.solAt = now;
          nativeChanged = true;
        }
        if (sameAddr(q.address, NATIVE.bsc)) {
          nativeUsd.bsc = q.priceUsd;
          nativeUsd.bscAt = now;
          nativeChanged = true;
        }
      }
    }

    const ctx = readCtx();
    if (!ctx || ctx.kind !== "token") return;
    const key = `${ctx.chain}:${ctx.address}`;
    const hit = list.find((q) => q.address && q.priceUsd && sameAddr(q.address, ctx.address));
    if (hit) {
      lastHit = hit;
      lastKey = key;
      lastHit._at = now;
      publish(ctx, lastHit, now);
      return;
    }
    // Native USD arrived later — republish last token quote with priceNative
    if (lastHit && lastKey === key && nativeChanged) {
      publish(ctx, lastHit, lastHit._at || now);
    }
  }

  function ingestText(text) {
    if (!text || text.length > 2500000) return;
    const t = text.trim();
    if (!t.startsWith("{") && !t.startsWith("[")) return;
    try {
      consider(JSON.parse(t));
    } catch {
      /* ignore */
    }
  }

  function ingestBinary(buf) {
    try {
      ingestText(new TextDecoder().decode(buf));
    } catch {
      /* ignore */
    }
  }

  const origFetch = window.fetch.bind(window);
  window.fetch = async function patchedFetch(input, init) {
    try {
      const url = typeof input === "string" ? input : input && input.url;
      rememberQuery(url);
    } catch {
      /* ignore */
    }
    const res = await origFetch(input, init);
    try {
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("json") || ct.includes("text") || ct === "") {
        res.clone().text().then(ingestText).catch(() => {});
      }
    } catch {
      /* ignore */
    }
    return res;
  };

  const xo = XMLHttpRequest.prototype.open;
  const xs = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__gmgnUrl = String(url || "");
    rememberQuery(this.__gmgnUrl);
    return xo.call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener("load", () => {
      try {
        if (this.responseType === "json" && this.response) consider(this.response);
        else if (!this.responseType || this.responseType === "" || this.responseType === "text") {
          ingestText(this.responseText || "");
        } else if (this.responseType === "arraybuffer" && this.response) {
          ingestBinary(this.response);
        }
      } catch {
        /* ignore */
      }
    });
    return xs.apply(this, args);
  };

  const OrigWS = window.WebSocket;
  function PatchedWS(url, protocols) {
    rememberQuery(String(url || ""));
    const ws = protocols !== undefined ? new OrigWS(url, protocols) : new OrigWS(url);
    ws.addEventListener("message", (ev) => {
      if (typeof ev.data === "string") ingestText(ev.data);
      else if (ev.data instanceof Blob) ev.data.text().then(ingestText).catch(() => {});
      else if (ev.data instanceof ArrayBuffer) ingestBinary(ev.data);
    });
    return ws;
  }
  PatchedWS.prototype = OrigWS.prototype;
  PatchedWS.CONNECTING = OrigWS.CONNECTING;
  PatchedWS.OPEN = OrigWS.OPEN;
  PatchedWS.CLOSING = OrigWS.CLOSING;
  PatchedWS.CLOSED = OrigWS.CLOSED;
  window.WebSocket = PatchedWS;

  function resolvePageQuery() {
    if (pageQuery) return pageQuery;
    try {
      const hit = performance
        .getEntriesByType("resource")
        .map((r) => r.name)
        .find((n) => typeof n === "string" && n.includes("device_id="));
      if (hit) rememberQuery(hit);
    } catch {
      /* ignore */
    }
    return pageQuery;
  }

  /** Soft refresh: same API the token page already uses. No JWT, cookies only. */
  async function softPull() {
    const ctx = readCtx();
    if (!ctx || ctx.kind !== "token") return;
    if (pullBusy) return;
    const now = Date.now();
    if (now - lastPullAt < 2200) return;
    lastPullAt = now;
    pullBusy = true;
    try {
      const q = resolvePageQuery();
      const mint = NATIVE[ctx.chain];
      const addresses = mint && !sameAddr(ctx.address, mint) ? [ctx.address, mint] : [ctx.address];
      const url = q ? `/api/v1/mutil_window_token_info?${q}` : `/api/v1/mutil_window_token_info`;
      const res = await origFetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ chain: ctx.chain, addresses }),
      });
      if (!res.ok) return;
      ingestText(await res.text());
    } catch {
      /* ignore — stay passive */
    } finally {
      pullBusy = false;
    }
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window) return;
    const d = ev.data;
    if (!d || d.source !== "gmgn-paper" || d.type !== "REFRESH") return;
    softPull();
  });

  post("HOOK_STATUS", { ok: true, at: Date.now() });
  softPull();
  setInterval(softPull, 2500);
})();
