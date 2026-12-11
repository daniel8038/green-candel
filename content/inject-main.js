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

  function pickSymbol(obj) {
    if (!obj || typeof obj !== "object") return null;
    const nested = obj.token || obj.base || obj.base_token || obj.token_info;
    const raw =
      obj.symbol ||
      obj.base_symbol ||
      obj.token_symbol ||
      obj.symbol_name ||
      (nested && typeof nested === "object" && (nested.symbol || nested.token_symbol)) ||
      null;
    if (raw == null) return null;
    const s = String(raw).trim();
    return s || null;
  }

  function pickName(obj) {
    if (!obj || typeof obj !== "object") return null;
    const nested = obj.token || obj.base || obj.base_token || obj.token_info;
    const raw =
      obj.name ||
      obj.token_name ||
      obj.base_name ||
      (nested && typeof nested === "object" && (nested.name || nested.token_name)) ||
      null;
    if (raw == null) return null;
    const s = String(raw).trim();
    return s || null;
  }

  function pickSafety(obj) {
    if (obj.is_honeypot === true || obj.honeypot === 1 || obj.honeypot === true) return "risk";
    if (obj.is_honeypot === false || obj.honeypot === 0) return "safe";
    return null;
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
      const symbol = pickSymbol(cur);
      const name = pickName(cur);
      const safety = pickSafety(cur);
      if (address && priceUsd) {
        found.push({
          address,
          symbol,
          name,
          priceUsd,
          safety,
          solPrice,
          bnbPrice,
        });
      } else if (address && (symbol || name)) {
        // Meta-only: later merge onto price ticks that omit symbol/name
        found.push({
          address,
          symbol,
          name,
          priceUsd: 0,
          safety,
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

  function addrKey(a) {
    const s = String(a || "");
    return /^0x/i.test(s) ? s.toLowerCase() : s;
  }

  function mergeHit(base, extra) {
    if (!extra) return base;
    if (!base) return { ...extra };
    return {
      ...base,
      ...extra,
      symbol: extra.symbol || base.symbol || null,
      name: extra.name || base.name || null,
      safety: extra.safety || base.safety || null,
      priceUsd: extra.priceUsd > 0 ? extra.priceUsd : base.priceUsd || 0,
      solPrice: extra.solPrice || base.solPrice || null,
      bnbPrice: extra.bnbPrice || base.bnbPrice || null,
      address: extra.address || base.address,
    };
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
  /** @type {Record<string, Set<string>>} */
  const watchByChain = { sol: new Set(), bsc: new Set() };
  let lastWatchPullAt = 0;
  let watchPullBusy = false;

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

  function publishQuote(chain, address, hit, at) {
    const isNative = sameAddr(hit.address, NATIVE[chain]);
    const nUsd = nativeUsd[chain];
    post("QUOTE", {
      chain,
      address,
      tradeable: chain === "sol" || chain === "bsc",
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

  function publish(ctx, hit, at) {
    publishQuote(ctx.chain, ctx.address, hit, at);
  }

  function watchedHit(chain, address) {
    const set = watchByChain[chain];
    if (!set || !set.size) return false;
    for (const a of set) {
      if (sameAddr(a, address)) return true;
    }
    return false;
  }

  function consider(payload) {
    const list = extractQuotes(payload);
    if (!list.length) return;
    const now = Date.now();
    let nativeChanged = false;

    /** @type {Map<string, any>} */
    const byAddr = new Map();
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
      if (!q.address) continue;
      const k = addrKey(q.address);
      byAddr.set(k, mergeHit(byAddr.get(k), q));
    }

    // Publish any watched position quotes found in this payload
    for (const chain of ["sol", "bsc"]) {
      if (!watchByChain[chain].size) continue;
      for (const q of byAddr.values()) {
        if (!q.address || !(q.priceUsd > 0)) continue;
        if (watchedHit(chain, q.address)) publishQuote(chain, q.address, q, now);
      }
    }

    const ctx = readCtx();
    if (!ctx || ctx.kind !== "token") return;
    const key = `${ctx.chain}:${ctx.address}`;
    let hit = byAddr.get(addrKey(ctx.address));
    if (hit && hit.priceUsd > 0) {
      // Price-only WS ticks must not wipe symbol/name learned earlier
      if (lastHit && lastKey === key) hit = mergeHit(lastHit, hit);
      lastHit = hit;
      lastKey = key;
      lastHit._at = now;
      publish(ctx, lastHit, now);
      return;
    }
    // Meta-only update: keep price, fill missing symbol/name
    if (hit && lastHit && lastKey === key) {
      lastHit = mergeHit(lastHit, hit);
      publish(ctx, lastHit, lastHit._at || now);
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

  async function pullTokenInfo(chain, addresses) {
    const list = (addresses || []).filter(Boolean);
    if (!chain || !list.length) return;
    const q = resolvePageQuery();
    const mint = NATIVE[chain];
    const uniq = [];
    const seen = new Set();
    for (const a of list) {
      const key = /^0x/i.test(a) ? a.toLowerCase() : a;
      if (seen.has(key)) continue;
      seen.add(key);
      uniq.push(a);
    }
    if (mint && !uniq.some((a) => sameAddr(a, mint))) uniq.push(mint);
    const url = q ? `/api/v1/mutil_window_token_info?${q}` : `/api/v1/mutil_window_token_info`;
    const res = await origFetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ chain, addresses: uniq.slice(0, 40) }),
    });
    if (!res.ok) return;
    ingestText(await res.text());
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
      const watched = [...(watchByChain[ctx.chain] || [])];
      const addresses = [ctx.address, ...watched];
      await pullTokenInfo(ctx.chain, addresses);
    } catch {
      /* ignore — stay passive */
    } finally {
      pullBusy = false;
    }
  }

  /** Pull quotes for watched holdings (any GMGN page). */
  async function softPullWatched(force) {
    if (watchPullBusy) return;
    const now = Date.now();
    if (!force && now - lastWatchPullAt < 2500) return;
    lastWatchPullAt = now;
    watchPullBusy = true;
    try {
      for (const chain of ["sol", "bsc"]) {
        const addrs = [...watchByChain[chain]];
        if (!addrs.length) continue;
        await pullTokenInfo(chain, addrs);
      }
    } catch {
      /* ignore */
    } finally {
      watchPullBusy = false;
    }
  }

  function setWatch(payload) {
    const next = payload?.byChain || {};
    for (const chain of ["sol", "bsc"]) {
      const set = new Set();
      const arr = Array.isArray(next[chain]) ? next[chain] : [];
      for (const a of arr) {
        if (a) set.add(String(a));
      }
      watchByChain[chain] = set;
    }
  }

  window.addEventListener("message", (ev) => {
    if (ev.source !== window) return;
    const d = ev.data;
    if (!d || d.source !== "gmgn-paper") return;
    if (d.type === "REFRESH") {
      softPull();
      softPullWatched(true);
      return;
    }
    if (d.type === "WATCH_QUOTES") {
      setWatch(d.payload);
      softPullWatched(true);
      return;
    }
    if (d.type === "PULL_QUOTES") {
      const chain = d.payload?.chain;
      const addresses = d.payload?.addresses;
      if (chain && Array.isArray(addresses) && addresses.length) {
        if (watchByChain[chain]) {
          for (const a of addresses) if (a) watchByChain[chain].add(String(a));
        }
        pullTokenInfo(chain, addresses).catch(() => {});
      }
      return;
    }
  });

  post("HOOK_STATUS", { ok: true, at: Date.now() });
  softPull();
  setInterval(softPull, 2500);
  setInterval(() => softPullWatched(false), 3000);
})();
