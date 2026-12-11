(() => {
  const HOST_ID = "gmgn-paper-pos-host";
  const STYLE_ID = "gmgn-paper-pos-style";
  // 允许扩展热更新后重新挂载：旧节点先清掉
  if (window.__GMGN_PAPER_POS_UI__) {
    document.getElementById(HOST_ID)?.remove();
    document.getElementById(STYLE_ID)?.remove();
  }
  window.__GMGN_PAPER_POS_UI__ = true;

  const CSS = `
#${HOST_ID}{position:fixed!important;left:12px!important;top:100px!important;bottom:auto!important;right:auto!important;width:300px!important;z-index:2147483646!important;display:block!important;box-sizing:border-box!important;background:#10141a!important;color:#f5f7fb!important;border:1px solid #2f3b4a!important;border-radius:12px!important;box-shadow:0 18px 48px rgba(0,0,0,.55)!important;font:12px/1.35 "Segoe UI","PingFang SC",sans-serif!important;overflow:hidden!important;max-height:min(420px,calc(100vh - 24px))!important;pointer-events:auto!important}
#${HOST_ID} *{box-sizing:border-box!important}
#${HOST_ID}.off{width:48px!important;height:48px!important;border-radius:50%!important;overflow:visible!important;padding:0!important;max-height:none!important;border:2px solid #3dd68c!important;box-shadow:0 10px 28px rgba(61,214,140,.35)!important;background:#10141a!important}
#${HOST_ID} .bar{display:flex!important;align-items:center!important;gap:6px!important;padding:6px 8px!important;border-bottom:1px solid #243041!important;user-select:none!important;touch-action:none!important}
#${HOST_ID} .grip{flex:1!important;cursor:grab!important;color:#8b98a8!important;font-size:11px!important;line-height:1!important;display:inline-flex!important;align-items:center!important;gap:4px!important;padding:2px 0!important}
#${HOST_ID} .grip:active{cursor:grabbing!important}
#${HOST_ID} .grip b{color:#f5f7fb!important;font-weight:700!important}
#${HOST_ID} .chains{display:inline-flex!important;gap:2px!important;background:#0e1319!important;border:1px solid #2a3340!important;border-radius:6px!important;padding:2px!important}
#${HOST_ID} .chains button{border:0!important;background:transparent!important;color:#8b98a8!important;cursor:pointer!important;padding:3px 7px!important;border-radius:4px!important;font-size:11px!important;font-weight:700!important;line-height:1!important}
#${HOST_ID} .chains button.on{background:#243140!important;color:#f5f7fb!important}
#${HOST_ID} .icon{width:22px!important;height:22px!important;border-radius:6px!important;border:1px solid #2f3b4a!important;background:#18202a!important;color:#f5f7fb!important;cursor:pointer!important;flex:none!important;font-size:12px!important;line-height:1!important;padding:0!important}
#${HOST_ID} .body{padding:6px!important;overflow:auto!important;max-height:360px!important}
#${HOST_ID} .empty{color:#8b98a8!important;text-align:center!important;padding:18px 8px!important}
#${HOST_ID} .row{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) auto!important;gap:6px!important;align-items:center!important;padding:8px!important;border-radius:8px!important;background:#171d26!important;border:1px solid #2a3340!important;margin-bottom:6px!important}
#${HOST_ID} .row:last-child{margin-bottom:0!important}
#${HOST_ID} .name{border:0!important;background:transparent!important;color:#f5f7fb!important;cursor:pointer!important;padding:0!important;font-weight:700!important;font-size:12px!important;text-align:left!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;max-width:100%!important}
#${HOST_ID} .name:hover{color:#3dd68c!important;text-decoration:underline!important}
#${HOST_ID} .sub{color:#8b98a8!important;font-size:10px!important;margin-top:2px!important;font-family:ui-monospace,Menlo,Consolas,monospace!important}
#${HOST_ID} .pnl{text-align:right!important;font-family:ui-monospace,Menlo,Consolas,monospace!important;font-weight:700!important;line-height:1.25!important}
#${HOST_ID} .pnl .pct{display:block!important;font-size:10px!important;font-weight:650!important;margin-top:1px!important}
#${HOST_ID} .up{color:#3dd68c!important}
#${HOST_ID} .down{color:#ff5d67!important}
#${HOST_ID} .muted{color:#8b98a8!important}
#${HOST_ID} .sell{height:28px!important;min-width:40px!important;border-radius:7px!important;border:1px solid #ff5d67!important;background:transparent!important;color:#ff5d67!important;cursor:pointer!important;font-weight:750!important;padding:0 8px!important;font-size:11px!important}
#${HOST_ID} .sell:disabled{opacity:.4!important;cursor:not-allowed!important}
#${HOST_ID} .toast{margin:0 6px 6px!important;background:#1c2633!important;border-radius:8px!important;padding:7px 8px!important;font-size:11px!important}
#${HOST_ID} .toast.bad{color:#ffb4b8!important}
#${HOST_ID} .toast.ok{color:#b6f3d4!important}
#${HOST_ID} .fab{width:48px!important;height:48px!important;border:0!important;padding:0!important;background:#10141a!important;color:#3dd68c!important;cursor:grab!important;align-items:center!important;justify-content:center!important;touch-action:none!important;user-select:none!important;position:relative!important;border-radius:50%!important;font-weight:800!important;font-size:14px!important}
#${HOST_ID} .fab:active{cursor:grabbing!important}
#${HOST_ID} .fab-label{pointer-events:none!important;letter-spacing:0!important}
#${HOST_ID} .badge{position:absolute!important;top:-4px!important;right:-4px!important;min-width:18px!important;height:18px!important;padding:0 4px!important;border-radius:9px!important;background:#3dd68c!important;color:#062214!important;font-size:10px!important;font-weight:800!important;line-height:18px!important;text-align:center!important;pointer-events:none!important;border:2px solid #10141a!important}
#${HOST_ID} .badge.zero{background:#2f3b4a!important;color:#c5ced8!important}
`;

  const QUOTE_FRESH_MS = 3000;
  const QUOTE_MAX_AGE_MS = 8000;
  const ALIAS = { sol: "sol", solana: "sol", bsc: "bsc", binance: "bsc" };

  function ensureStyle() {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = CSS;
  }

  function ensureHost() {
    let host = document.getElementById(HOST_ID);
    if (host) return host;
    host = document.createElement("div");
    host.id = HOST_ID;
    host.className = "off";
    host.innerHTML = `
      <button class="fab" id="fab" type="button" title="持仓" aria-label="持仓" style="display:flex">
        <span class="fab-label">仓</span>
        <span class="badge zero" id="badge">0</span>
      </button>
      <div id="panel" style="display:none">
        <div class="bar" id="drag">
          <div class="grip" id="grip" title="拖动"><b>持仓</b></div>
          <div class="chains" id="chains">
            <button type="button" data-chain="sol" class="on">SOL</button>
            <button type="button" data-chain="bsc">BSC</button>
          </div>
          <button class="icon" id="btnHide" type="button" title="收起">✕</button>
        </div>
        <div class="body" id="list"></div>
        <div class="toast" id="toast" style="display:none"></div>
      </div>`;
    document.documentElement.appendChild(host);
    return host;
  }

  ensureStyle();
  const host = ensureHost();
  const $ = (id) => host.querySelector("#" + id);

  const state = {
    open: false,
    chain: "sol",
    positions: [],
    /** @type {Record<string, any>} */
    quotes: {},
    busyKey: "",
    closedByUser: true,
  };

  function api(type, extra = {}) {
    return chrome.runtime.sendMessage({ type, ...extra });
  }

  function toast(text, bad) {
    const el = $("toast");
    el.style.display = "block";
    el.textContent = text;
    el.className = "toast " + (bad ? "bad" : "ok");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.style.display = "none";
    }, 2200);
  }

  function errText(code) {
    return (
      {
        stale_quote: "行情中断，未成交",
        no_position: "暂无持仓",
        insufficient_tokens: "持仓不足",
        chain_not_tradeable: "这条链还不能练习",
        gas_too_high: "Gas 或小费过高",
        bad_price: "价格无效",
        trade_in_flight: "上一笔还在处理",
      }[code] ||
      code ||
      "失败"
    );
  }

  const SUB_DIGITS = "₀₁₂₃₄₅₆₇₈₉";
  function toSub(n) {
    return String(n)
      .split("")
      .map((d) => SUB_DIGITS[d] || d)
      .join("");
  }

  function fmtUsd(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    if (v === 0) return "$0";
    const sign = v < 0 ? "-" : "";
    const abs = Math.abs(v);
    if (abs >= 1)
      return `${sign}$${abs >= 1000 ? abs.toFixed(2) : abs.toFixed(4)}`;
    let plain = abs.toFixed(18).replace(/0+$/, "");
    if (!plain.includes(".")) plain += ".";
    const m = plain.match(/^0\.(0*)([1-9]\d*)/);
    if (m) {
      const zeros = m[1].length;
      const sig = m[2].slice(0, 4);
      if (zeros >= 3) return `${sign}$0.0${toSub(zeros)}${sig}`;
    }
    if (abs >= 0.01) return `${sign}$${abs.toFixed(4)}`;
    if (abs >= 0.0001) return `${sign}$${abs.toFixed(6)}`;
    if (m) {
      const zeros = m[1].length;
      const sig = m[2].slice(0, 4);
      return `${sign}$0.0${toSub(Math.max(zeros, 1))}${sig}`;
    }
    return `${sign}$${abs}`;
  }

  function fmtPct(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    const sign = v > 0 ? "+" : "";
    return `${sign}${v.toFixed(2)}%`;
  }

  function readCtx() {
    try {
      const parts = location.pathname.split("/").filter(Boolean);
      const i = parts.indexOf("token");
      if (i < 1 || !parts[i + 1]) return { kind: "other" };
      const chain =
        ALIAS[parts[i - 1].toLowerCase()] || parts[i - 1].toLowerCase();
      return {
        kind: "token",
        chain,
        address: parts[i + 1].split("?")[0].split("#")[0],
      };
    } catch {
      return { kind: "other" };
    }
  }

  function posKey(p) {
    return p?.id || `${p?.chain}:${p?.address}`;
  }

  function quoteKey(chain, address) {
    const addr = String(address || "");
    return `${chain}:${/^0x/i.test(addr) ? addr.toLowerCase() : addr}`;
  }

  function getQuote(p) {
    return state.quotes[quoteKey(p.chain, p.address)] || null;
  }

  function quoteAge(q) {
    if (!q?.quotedAt) return Infinity;
    return Date.now() - q.quotedAt;
  }

  function quoteFresh(q) {
    return !!(q && q.priceUsd > 0 && quoteAge(q) <= QUOTE_MAX_AGE_MS);
  }

  function filtered() {
    return (state.positions || []).filter(
      (p) => p && p.chain === state.chain && Number(p.amount) > 1e-12,
    );
  }

  function totalOpenCount() {
    return (state.positions || []).filter((p) => Number(p.amount) > 1e-12)
      .length;
  }

  function setOpen(open) {
    state.open = !!open;
    host.classList.toggle("off", !state.open);
    $("panel").style.setProperty(
      "display",
      state.open ? "block" : "none",
      "important",
    );
    $("fab").style.setProperty(
      "display",
      state.open ? "none" : "flex",
      "important",
    );
  }

  function syncWatch() {
    const byChain = { sol: [], bsc: [] };
    for (const p of state.positions || []) {
      if (!p || !(Number(p.amount) > 1e-12)) continue;
      if (p.chain === "sol" || p.chain === "bsc") byChain[p.chain].push(p.address);
    }
    if (window.gmgnPaperBridge?.watchQuotes) {
      window.gmgnPaperBridge.watchQuotes(byChain);
    } else {
      window.postMessage(
        { source: "gmgn-paper", type: "WATCH_QUOTES", payload: { byChain } },
        "*",
      );
    }
  }

  function pullChainQuotes() {
    const addrs = filtered().map((p) => p.address);
    if (!addrs.length) return;
    if (window.gmgnPaperBridge?.pullQuotes) {
      window.gmgnPaperBridge.pullQuotes(state.chain, addrs);
    } else {
      window.postMessage(
        {
          source: "gmgn-paper",
          type: "PULL_QUOTES",
          payload: { chain: state.chain, addresses: addrs },
        },
        "*",
      );
    }
  }

  function paintBadge() {
    const n = totalOpenCount();
    const badge = $("badge");
    badge.textContent = String(n);
    badge.classList.toggle("zero", n === 0);
  }

  function paintChains() {
    host.querySelectorAll("#chains button").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.chain === state.chain);
    });
  }

  function rowHtml(p) {
    const q = getQuote(p);
    const key = posKey(p);
    const symbol = p.symbol || p.name || "TOKEN";
    const avg = Number(p.avgPriceUsd) || 0;
    const px = q?.priceUsd > 0 ? Number(q.priceUsd) : NaN;
    const value = Number.isFinite(px) ? Number(p.amount) * px : NaN;
    let pnl = null;
    let pct = null;
    if (Number.isFinite(px) && avg > 0) {
      pnl = Number(p.amount) * (px - avg);
      pct = ((px - avg) / avg) * 100;
    }
    const pnlClass =
      pnl == null ? "muted" : pnl > 0 ? "up" : pnl < 0 ? "down" : "muted";
    const pnlText =
      pnl == null
        ? "—"
        : `${pnl >= 0 ? "+" : "-"}${fmtUsd(Math.abs(pnl))}`;
    const pctText = pct == null ? "" : fmtPct(pct);
    const balText = Number.isFinite(value) ? fmtUsd(value) : "—";
    const canSell = quoteFresh(q) && state.busyKey !== key;
    return `<div class="row" data-key="${key}">
      <div>
        <button class="name" type="button" data-open="${key}" title="打开 GMGN 详情">${escapeHtml(symbol)}</button>
        <div class="sub">${balText}</div>
      </div>
      <div class="pnl ${pnlClass}">${pnlText}${pctText ? `<span class="pct">${pctText}</span>` : ""}</div>
      <button class="sell" type="button" data-sell="${key}" ${canSell ? "" : "disabled"}>卖</button>
    </div>`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let renderScheduled = false;
  function scheduleRender() {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => {
      renderScheduled = false;
      render();
    });
  }

  function render() {
    paintBadge();
    paintChains();
    if (!state.open) return;
    const rows = filtered();
    const list = $("list");
    if (!rows.length) {
      list.innerHTML = `<div class="empty">当前 ${state.chain.toUpperCase()} 无持仓</div>`;
      return;
    }
    list.innerHTML = rows
      .slice()
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .map(rowHtml)
      .join("");
  }

  async function refreshBook() {
    try {
      const res = await api("GET_SNAPSHOT", {});
      if (!res?.ok) throw new Error(res?.error || "snapshot_failed");
      state.positions = (res.positions || []).filter(
        (p) => Number(p?.amount) > 1e-12,
      );
      syncWatch();
      if (state.open) pullChainQuotes();
    } catch (err) {
      if (state.open) toast(String(err.message || err), true);
    }
    render();
  }

  function preferChainFromRoute() {
    const ctx = readCtx();
    if (ctx.kind === "token" && (ctx.chain === "sol" || ctx.chain === "bsc")) {
      state.chain = ctx.chain;
    }
  }

  function openToken(p) {
    const url = `https://gmgn.ai/${p.chain}/token/${p.address}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function findPos(key) {
    return (state.positions || []).find((p) => posKey(p) === key);
  }

  async function waitQuote(p) {
    const key = quoteKey(p.chain, p.address);
    const existing = state.quotes[key];
    if (existing && existing.priceUsd > 0 && quoteAge(existing) <= QUOTE_FRESH_MS) {
      return existing;
    }
    if (window.gmgnPaperBridge?.pullQuotes) {
      window.gmgnPaperBridge.pullQuotes(p.chain, [p.address]);
    } else {
      window.postMessage(
        {
          source: "gmgn-paper",
          type: "PULL_QUOTES",
          payload: { chain: p.chain, addresses: [p.address] },
        },
        "*",
      );
    }

    const deadline = Date.now() + QUOTE_MAX_AGE_MS;
    let seenAt = existing?.quotedAt || 0;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 200));
      const q = state.quotes[key];
      if (!q || !(q.priceUsd > 0)) continue;
      const age = quoteAge(q);
      if (age <= QUOTE_FRESH_MS) return q;
      if (q.quotedAt > seenAt && age <= QUOTE_MAX_AGE_MS) return q;
      if (age > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
      seenAt = Math.max(seenAt, q.quotedAt || 0);
    }
    throw new Error("stale_quote");
  }

  async function quickSell(key) {
    const p = findPos(key);
    if (!p) return toast("暂无持仓", true);
    state.busyKey = key;
    render();
    try {
      const q = await waitQuote(p);
      const res = await api("SELL", {
        params: {
          chain: p.chain,
          address: p.address,
          symbol: q.symbol || p.symbol,
          name: q.name || p.name,
          tokenAmount: p.amount,
          priceUsd: q.priceUsd,
          priceNative: q.priceNative,
          quotedAt: q.quotedAt,
          gas: 0,
          bribe: 0,
        },
      });
      if (!res?.ok) throw new Error(res?.error || "sell_failed");
      await refreshBook();
      window.dispatchEvent(new CustomEvent("gmgn-paper-book-changed"));
      toast(`已卖出 ${p.symbol || "TOKEN"}`);
    } catch (err) {
      toast(errText(String(err.message || err)), true);
    } finally {
      state.busyKey = "";
      render();
    }
  }

  $("btnHide").onclick = () => {
    state.closedByUser = true;
    setOpen(false);
    render();
  };

  host.querySelectorAll("#chains button").forEach((btn) => {
    btn.onclick = () => {
      state.chain = btn.dataset.chain;
      paintChains();
      pullChainQuotes();
      render();
    };
  });

  $("list").addEventListener("click", (e) => {
    const openBtn = e.target.closest("button[data-open]");
    if (openBtn && $("list").contains(openBtn)) {
      const p = findPos(openBtn.dataset.open);
      if (p) openToken(p);
      return;
    }
    const sellBtn = e.target.closest("button[data-sell]");
    if (sellBtn && !sellBtn.disabled && $("list").contains(sellBtn)) {
      quickSell(sellBtn.dataset.sell);
    }
  });

  /** @type {{x:number,y:number,pointerId:number,moved:boolean,fromFab:boolean,sx:number,sy:number}|null} */
  let drag = null;

  function placeHost(clientX, clientY, offsetX, offsetY) {
    const maxX = Math.max(8, window.innerWidth - host.offsetWidth - 8);
    const maxY = Math.max(8, window.innerHeight - host.offsetHeight - 8);
    const left = Math.min(maxX, Math.max(8, clientX - offsetX));
    const top = Math.min(maxY, Math.max(8, clientY - offsetY));
    host.style.setProperty("right", "auto", "important");
    host.style.setProperty("bottom", "auto", "important");
    host.style.setProperty("left", `${left}px`, "important");
    host.style.setProperty("top", `${top}px`, "important");
  }

  function onDragPointerDown(e, fromFab) {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = host.getBoundingClientRect();
    drag = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pointerId: e.pointerId,
      moved: false,
      fromFab: !!fromFab,
      sx: e.clientX,
      sy: e.clientY,
    };
    placeHost(e.clientX, e.clientY, drag.x, drag.y);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }

  function onDragPointerMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (
      Math.abs(e.clientX - drag.sx) > 3 ||
      Math.abs(e.clientY - drag.sy) > 3
    ) {
      drag.moved = true;
    }
    if (!drag.moved && drag.fromFab) return;
    e.preventDefault();
    placeHost(e.clientX, e.clientY, drag.x, drag.y);
  }

  function onDragPointerUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const wasFabTap = drag.fromFab && !drag.moved;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    drag = null;
    if (wasFabTap) {
      state.closedByUser = false;
      preferChainFromRoute();
      setOpen(true);
      refreshBook();
    }
  }

  for (const [id, fromFab] of [
    ["grip", false],
    ["fab", true],
  ]) {
    const el = $(id);
    el.addEventListener("pointerdown", (e) => onDragPointerDown(e, fromFab));
    el.addEventListener("pointermove", onDragPointerMove);
    el.addEventListener("pointerup", onDragPointerUp);
    el.addEventListener("pointercancel", onDragPointerUp);
  }

  window.addEventListener("gmgn-paper-quote", (ev) => {
    const q = ev.detail;
    if (!q?.chain || !q?.address || !(q.priceUsd > 0)) return;
    const key = quoteKey(q.chain, q.address);
    const prev = state.quotes[key];
    state.quotes[key] = {
      ...q,
      symbol: q.symbol || prev?.symbol || null,
      name: q.name || prev?.name || q.symbol || prev?.symbol || null,
    };
    if (state.open && q.chain === state.chain) scheduleRender();
  });

  window.addEventListener("gmgn-paper-book-changed", () => {
    if (state.busyKey) return;
    refreshBook();
  });

  function openPanel() {
    state.closedByUser = false;
    preferChainFromRoute();
    setOpen(true);
    refreshBook();
  }

  window.addEventListener("gmgn-paper-pos-open", () => openPanel());

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "POS_SHOW") {
      openPanel();
      sendResponse({ ok: true });
      return true;
    }
    if (msg?.type === "BOOK_REFRESH") {
      refreshBook()
        .then(() => sendResponse({ ok: true }))
        .catch((err) =>
          sendResponse({ ok: false, error: String(err?.message || err) }),
        );
      return true;
    }
    return false;
  });

  new MutationObserver(() => {
    if (!host.isConnected) document.documentElement.appendChild(host);
    if (!document.getElementById(STYLE_ID)) ensureStyle();
  }).observe(document.documentElement, { childList: true, subtree: true });

  setInterval(() => {
    if (state.open) {
      pullChainQuotes();
      scheduleRender();
    } else {
      paintBadge();
    }
  }, 3000);

  preferChainFromRoute();
  setOpen(false);
  refreshBook();
})();
