(() => {
  const HOST_ID = "gmgn-paper-host";
  const STYLE_ID = "gmgn-paper-style";
  if (window.__GMGN_PAPER_UI__) return;
  window.__GMGN_PAPER_UI__ = true;

  const CSS = `
#${HOST_ID}{position:fixed!important;top:100px!important;right:12px!important;width:400px!important;z-index:2147483647!important;display:block!important;box-sizing:border-box!important;background:#10141a!important;color:#f5f7fb!important;border:1px solid #2f3b4a!important;border-radius:12px!important;box-shadow:0 18px 48px rgba(0,0,0,.55)!important;font:12px/1.35 "Segoe UI","PingFang SC",sans-serif!important;overflow:auto!important;max-height:calc(100vh - 110px)!important;pointer-events:auto!important}
#${HOST_ID} *{box-sizing:border-box!important}
#${HOST_ID}.away{display:none!important}
#${HOST_ID}.off{width:48px!important;height:48px!important;border-radius:50%!important;overflow:hidden!important;padding:0!important}
#${HOST_ID} .bar{display:flex!important;align-items:center!important;gap:4px!important;padding:4px 6px!important;border-bottom:1px solid #243041!important;min-height:0!important;user-select:none!important;touch-action:none!important}
#${HOST_ID} .grip{flex:1!important;cursor:grab!important;color:#8b98a8!important;font-size:11px!important;line-height:1!important;display:inline-flex!important;align-items:center!important;gap:4px!important;padding:2px 0!important}
#${HOST_ID} .grip:active{cursor:grabbing!important}
#${HOST_ID} .grip svg{width:12px!important;height:12px!important;color:#3dd68c!important;flex:none!important;display:block!important}
#${HOST_ID} .icon{width:22px!important;height:22px!important;border-radius:6px!important;border:1px solid #2f3b4a!important;background:#18202a!important;color:#f5f7fb!important;cursor:pointer!important;flex:none!important;font-size:12px!important;line-height:1!important;padding:0!important}
#${HOST_ID} .meta{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px!important;margin-bottom:8px!important}
#${HOST_ID} .meta .cell{background:#0e1319!important;border:1px solid #2a3340!important;border-radius:8px!important;padding:6px 8px!important}
#${HOST_ID} .meta .k{color:#8b98a8!important;font-size:10px!important}
#${HOST_ID} .meta .v{color:#f5f7fb!important;font-family:ui-monospace,Menlo,Consolas,monospace!important;font-weight:700!important;margin-top:2px!important}
#${HOST_ID} .body{padding:10px!important;display:flex!important;flex-direction:column!important;gap:8px!important}
#${HOST_ID} .card{background:#171d26!important;border:1px solid #2a3340!important;border-radius:10px!important;padding:8px!important}
#${HOST_ID} .row{display:flex!important;align-items:center!important;justify-content:space-between!important;margin-bottom:8px!important}
#${HOST_ID} .buy{color:#3dd68c!important;font-weight:750!important}
#${HOST_ID} .sell{color:#ff5d67!important;font-weight:750!important}
#${HOST_ID} .p{border:0!important;background:transparent!important;color:#8b98a8!important;cursor:pointer!important;padding:2px 6px!important}
#${HOST_ID} .p.on{color:#f5f7fb!important;background:#243140!important;border-radius:4px!important}
#${HOST_ID} .mono{font-family:ui-monospace,Menlo,Consolas,monospace!important}
#${HOST_ID} .grid{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important}
#${HOST_ID} .grid button{height:36px!important;border-radius:8px!important;background:transparent!important;cursor:pointer!important;font-weight:750!important;font-family:ui-monospace,Menlo,Consolas,monospace!important}
#${HOST_ID} .grid.b button{border:1px solid #3dd68c!important;color:#3dd68c!important}
#${HOST_ID} .grid.s button{border:1px solid #ff5d67!important;color:#ff5d67!important}
#${HOST_ID} .grid button:disabled{opacity:.4!important;cursor:not-allowed!important}
#${HOST_ID} .cfg{display:flex!important;gap:8px!important;align-items:center!important;margin-top:8px!important;color:#9aa6b5!important;flex-wrap:wrap!important}
#${HOST_ID} .cfg button{border:0!important;background:transparent!important;color:inherit!important;cursor:pointer!important;padding:0!important}
#${HOST_ID} .cfg b{color:#f5f7fb!important}
#${HOST_ID} .link{margin-left:auto!important;border:0!important;background:transparent!important;color:#ff5d67!important;cursor:pointer!important;font-weight:750!important}
#${HOST_ID} .adv{display:flex!important;gap:6px!important;margin-top:8px!important}
#${HOST_ID} .adv input{flex:1!important;background:#0e1319!important;border:1px solid #2f3b4a!important;color:#f5f7fb!important;border-radius:7px!important;padding:7px!important}
#${HOST_ID} .go{border:0!important;border-radius:7px!important;background:#3dd68c!important;color:#062214!important;font-weight:750!important;padding:0 12px!important;cursor:pointer!important}
#${HOST_ID} .stats{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:4px!important;text-align:center!important}
#${HOST_ID} .k{color:#8b98a8!important;font-size:10px!important}
#${HOST_ID} .v{color:#f5f7fb!important;font-family:ui-monospace,Menlo,Consolas,monospace!important;font-weight:700!important;margin-top:2px!important}
#${HOST_ID} .v.up{color:#3dd68c!important}
#${HOST_ID} .v.down{color:#ff5d67!important}
#${HOST_ID} .note{color:#e7b008!important;font-size:12px!important}
#${HOST_ID} .toast{margin:0 10px 10px!important;background:#1c2633!important;border-radius:8px!important;padding:8px!important}
#${HOST_ID} .toast.bad{color:#ffb4b8!important}
#${HOST_ID} .toast.ok{color:#b6f3d4!important}
#${HOST_ID} .fab{width:48px!important;height:48px!important;border:0!important;padding:0!important;background:#10141a!important;color:#3dd68c!important;cursor:grab!important;align-items:center!important;justify-content:center!important;touch-action:none!important;user-select:none!important}
#${HOST_ID} .fab:active{cursor:grabbing!important}
#${HOST_ID} .fab svg{display:block!important;width:22px!important;height:22px!important;pointer-events:none!important}
`;

  const DEFAULTS = {
    buyProfile: "P1",
    sellProfile: "P1",
    autoPopup: true,
    initialUsd: 500,
    presets: {
      buy: {
        P1: { amounts: [25, 50, 75, 100], gas: 0, bribe: 0 },
        P2: { amounts: [25, 50, 75, 100], gas: 0, bribe: 0 },
        P3: { amounts: [25, 50, 75, 100], gas: 0, bribe: 0 },
      },
      sell: {
        P1: { percents: [25, 50, 75, 100], gas: 0, bribe: 0 },
        P2: { percents: [10, 25, 50, 100], gas: 0, bribe: 0 },
        P3: { percents: [25, 50, 75, 100], gas: 0, bribe: 0 },
      },
    },
  };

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
    if (host) {
      if (!host.querySelector("#btnPos")) {
        const setBtn = host.querySelector("#btnSet");
        const posBtn = document.createElement("button");
        posBtn.className = "icon";
        posBtn.id = "btnPos";
        posBtn.type = "button";
        posBtn.title = "打开持仓";
        posBtn.textContent = "仓";
        if (setBtn?.parentNode) setBtn.parentNode.insertBefore(posBtn, setBtn);
      }
      return host;
    }
    host = document.createElement("div");
    host.id = HOST_ID;
    host.innerHTML = `
      <button class="fab" id="fab" type="button" style="display:none" title="绿蜡烛" aria-label="绿蜡烛">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="11" y="2" width="2" height="20" rx="1" fill="currentColor"/>
          <rect x="8" y="6" width="8" height="11" rx="1" fill="currentColor"/>
        </svg>
      </button>
      <div id="panel">
        <div class="bar" id="drag">
          <div class="grip" id="grip" title="拖动">
            拖动
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="11" y="2" width="2" height="20" rx="1" fill="currentColor"/>
              <rect x="8" y="6" width="8" height="11" rx="1" fill="currentColor"/>
            </svg>
          </div>
          <button class="icon" id="btnPos" type="button" title="打开持仓">仓</button>
          <button class="icon" id="btnSet" type="button" title="打开扩展配置">⚙</button>
          <button class="icon" id="btnHide" type="button">✕</button>
        </div>
        <div class="body" id="main">
          <div class="note" id="note" style="display:none"></div>
          <div class="meta">
            <div class="cell"><div class="k">成本价</div><div class="v" id="costPx">—</div></div>
            <div class="cell"><div class="k">卖出价</div><div class="v" id="sellPx">—</div></div>
          </div>
          <div class="card">
            <div class="row">
              <div><span class="buy">买入</span>
                <button class="p on" data-side="buy" data-p="P1" type="button">P1</button>
                <button class="p" data-side="buy" data-p="P2" type="button">P2</button>
                <button class="p" data-side="buy" data-p="P3" type="button">P3</button>
              </div>
              <div class="mono" id="bal">$0</div>
            </div>
            <div class="grid b" id="buys"></div>
            <div class="cfg">
              <button type="button" id="buyGas">Gas <b>0</b></button>
              <button type="button" id="buyTip">小费 <b>0</b></button>
            </div>
          </div>
          <div class="card">
            <div class="row">
              <div><span class="sell">卖出</span>
                <button class="p on" data-side="sell" data-p="P1" type="button">P1</button>
                <button class="p" data-side="sell" data-p="P2" type="button">P2</button>
                <button class="p" data-side="sell" data-p="P3" type="button">P3</button>
              </div>
              <div class="mono" id="pos">0 / 0</div>
            </div>
            <div class="grid s" id="sells"></div>
            <div class="cfg">
              <button type="button" id="sellGas">Gas <b>0</b></button>
              <button type="button" id="sellTip">小费 <b>0</b></button>
              <button class="link" id="be" type="button">回本</button>
            </div>
          </div>
          <div class="stats">
            <div><div class="k">余额</div><div class="v" id="sBal">—</div></div>
            <div><div class="k">持仓</div><div class="v" id="sPos">—</div></div>
            <div><div class="k">利润</div><div class="v" id="sPnl">—</div></div>
            <div><div class="k">涨跌</div><div class="v" id="sPct">—</div></div>
          </div>
        </div>
        <div class="toast" id="toast" style="display:none"></div>
      </div>`;
    document.documentElement.appendChild(host);
    return host;
  }

  ensureStyle();
  const host = ensureHost();
  const $ = (id) => host.querySelector("#" + id);

  const state = {
    ctx: null,
    quote: null,
    account: null,
    position: null,
    trades: [],
    tokenPnl: null,
    settings: structuredClone(DEFAULTS),
    buyProfile: "P1",
    sellProfile: "P1",
    busy: false,
    open: true,
    closedByUser: false,
    hookOk: false,
    hookAt: 0,
  };

  const ALIAS = { sol: "sol", solana: "sol", bsc: "bsc", binance: "bsc" };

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
        insufficient_balance: "余额不足",
        no_position: "暂无持仓",
        insufficient_tokens: "持仓不足",
        chain_not_tradeable: "这条链还不能练习",
        gas_too_high: "Gas 或小费过高",
        bad_price: "价格无效",
        invalid_price_usd: "缺少美元价",
        trade_in_flight: "上一笔还在处理",
        already_in_position: "已有持仓，请先卖出",
      }[code] ||
      code ||
      "失败"
    );
  }

  function fmt(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    if (v === 0) return "0";
    if (Math.abs(v) >= 1) return v.toFixed(4);
    if (Math.abs(v) >= 0.0001) return v.toFixed(6);
    return v.toPrecision(3);
  }

  const SUB_DIGITS = "₀₁₂₃₄₅₆₇₈₉";
  function toSub(n) {
    return String(n)
      .split("")
      .map((d) => SUB_DIGITS[d] || d)
      .join("");
  }

  /** GMGN 风格：$0.0₄259，不用科学计数法 */
  function fmtUsd(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    if (v === 0) return "$0";
    const sign = v < 0 ? "-" : "";
    const abs = Math.abs(v);
    if (abs >= 1)
      return `${sign}$${abs >= 1000 ? abs.toFixed(2) : abs.toFixed(4)}`;

    // 固定小数展开，数前导 0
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
    // 仍很小但 zeros < 3 的兜底：继续下标
    if (m) {
      const zeros = m[1].length;
      const sig = m[2].slice(0, 4);
      return `${sign}$0.0${toSub(Math.max(zeros, 1))}${sig}`;
    }
    return `${sign}$${abs}`;
  }

  function readCtx() {
    const parts = location.pathname.split("/").filter(Boolean);
    const i = parts.indexOf("token");
    if (i < 1 || !parts[i + 1]) return { kind: "other" };
    const chain =
      ALIAS[parts[i - 1].toLowerCase()] || parts[i - 1].toLowerCase();
    return {
      kind: "token",
      chain,
      address: parts[i + 1].split("?")[0].split("#")[0],
      tradeable: chain === "sol" || chain === "bsc",
    };
  }

  function balUsd() {
    return Number(state.account?.balances?.usd || 0);
  }

  function buyCfg() {
    return (
      state.settings.presets.buy[state.buyProfile] || DEFAULTS.presets.buy.P1
    );
  }
  function sellCfg() {
    return (
      state.settings.presets.sell[state.sellProfile] || DEFAULTS.presets.sell.P1
    );
  }

  const QUOTE_FRESH_MS = 3000;
  const QUOTE_MAX_AGE_MS = 8000;

  function quoteAge() {
    if (!state.quote?.quotedAt) return Infinity;
    return Date.now() - state.quote.quotedAt;
  }

  function fresh() {
    return !!(
      state.quote &&
      state.quote.priceUsd > 0 &&
      quoteAge() <= QUOTE_MAX_AGE_MS
    );
  }

  function onTokenPage() {
    return state.ctx?.kind === "token";
  }

  /** 仅代币详情页显示；收起时只剩绿蜡烛，非代币页整壳隐藏 */
  function setOpen(open) {
    if (!onTokenPage()) {
      state.open = false;
      host.classList.add("away");
      host.classList.remove("off");
      $("panel").style.setProperty("display", "none", "important");
      $("fab").style.setProperty("display", "none", "important");
      return;
    }
    host.classList.remove("away");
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

  function hasPosition() {
    return !!(state.position && state.position.amount > 1e-12);
  }

  function fmtPct(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    const sign = v > 0 ? "+" : v < 0 ? "" : "";
    return `${sign}${v.toFixed(2)}%`;
  }

  let buyAmountsKey = "";
  let sellPercentsKey = "";

  function paintButtons() {
    const canTrade = state.ctx?.tradeable && fresh() && !state.busy;
    const canBuy = canTrade && !hasPosition();
    const canSell = canTrade && hasPosition();
    const raw = buyCfg().amounts;
    const amounts = Array.isArray(raw) ? raw : DEFAULTS.presets.buy.P1.amounts;
    const percents = sellCfg().percents;
    const nextBuyKey = amounts.join(",");
    const nextSellKey = percents.join(",");

    // 行情频繁 render 时不要拆掉按钮节点，否则点击会点空
    const buys = $("buys");
    if (buyAmountsKey !== nextBuyKey || buys.childElementCount !== amounts.length) {
      buyAmountsKey = nextBuyKey;
      buys.innerHTML = amounts
        .map((n) => `<button type="button" data-amt="${n}">$${n}</button>`)
        .join("");
    }
    buys.querySelectorAll("button").forEach((b) => {
      b.disabled = !canBuy;
    });

    const sells = $("sells");
    if (
      sellPercentsKey !== nextSellKey ||
      sells.childElementCount !== percents.length
    ) {
      sellPercentsKey = nextSellKey;
      sells.innerHTML = percents
        .map((n) => `<button type="button" data-pct="${n}">${n}%</button>`)
        .join("");
    }
    sells.querySelectorAll("button").forEach((b) => {
      b.disabled = !canSell;
    });

    $("buyGas").innerHTML = `Gas <b>${buyCfg().gas}</b>`;
    $("buyTip").innerHTML = `小费 <b>${buyCfg().bribe}</b>`;
    $("sellGas").innerHTML = `Gas <b>${sellCfg().gas}</b>`;
    $("sellTip").innerHTML = `小费 <b>${sellCfg().bribe}</b>`;
    host.querySelectorAll(".p").forEach((btn) => {
      const on =
        btn.dataset.side === "buy"
          ? state.buyProfile === btn.dataset.p
          : state.sellProfile === btn.dataset.p;
      btn.classList.toggle("on", on);
    });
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
    const chain =
      state.ctx?.kind === "token" ? state.ctx.chain.toUpperCase() : "";

    $("bal").textContent = fmtUsd(balUsd());
    const qty = state.position?.amount || 0;
    const valueUsd = state.quote?.priceUsd ? qty * state.quote.priceUsd : 0;
    $("pos").textContent = hasPosition()
      ? `${fmt(qty)} / ${fmtUsd(valueUsd)}`
      : "无持仓";

    $("costPx").textContent =
      hasPosition() && state.position.avgPriceUsd > 0
        ? fmtUsd(state.position.avgPriceUsd)
        : "—";
    // 卖出价 = 本币最近一笔真实卖出成交价；没卖过不显示
    const tokenKey =
      state.ctx?.kind === "token"
        ? `${state.ctx.chain}:${state.ctx.address}`
        : "";
    const lastSell = (state.trades || []).find(
      (t) => t.side === "sell" && t.tokenKey === tokenKey,
    );
    const sellMark = lastSell?.priceUsd || lastSell?.execPriceUsd;
    $("sellPx").textContent = sellMark > 0 ? fmtUsd(sellMark) : "—";

    const note = $("note");
    if (state.ctx?.kind === "token" && !state.ctx.tradeable) {
      note.style.display = "block";
      note.textContent = `当前是 ${chain}，仅 SOL / BSC 可练习`;
    } else if (!state.hookOk && state.ctx?.kind === "token" && !state.quote) {
      note.style.display = "block";
      note.textContent = "行情桥未就绪，禁止成交";
    } else if (state.quote && !fresh() && state.ctx?.tradeable) {
      note.style.display = "block";
      note.textContent = "行情中断，暂停成交";
    } else if (hasPosition()) {
      note.style.display = "block";
      note.textContent = "已有持仓，卖出后才能再买";
    } else note.style.display = "none";

    $("sBal").textContent = fmtUsd(balUsd());
    $("sPos").textContent = hasPosition() ? fmtUsd(valueUsd) : "—";

    // 利润 = token_pnl 累计已实现 + 当前持仓未实现（不依赖扫 trades）
    const realizedHist = Number(state.tokenPnl?.realizedPnlUsd || 0);
    let unrealized = 0;
    let pct = null;
    if (
      hasPosition() &&
      state.quote?.priceUsd > 0 &&
      state.position.avgPriceUsd > 0
    ) {
      const avg = state.position.avgPriceUsd;
      const px = state.quote.priceUsd;
      unrealized = state.position.amount * (px - avg);
      pct = ((px - avg) / avg) * 100;
    }
    const pnl = realizedHist + unrealized;
    const pnlEl = $("sPnl");
    const pctEl = $("sPct");
    if (realizedHist !== 0 || hasPosition()) {
      pnlEl.textContent = `${pnl >= 0 ? "+" : "-"}${fmtUsd(Math.abs(pnl))}`;
      pnlEl.className = "v " + (pnl > 0 ? "up" : pnl < 0 ? "down" : "");
    } else {
      pnlEl.textContent = "—";
      pnlEl.className = "v";
    }
    if (pct != null) {
      pctEl.textContent = fmtPct(pct);
      pctEl.className = "v " + (pct > 0 ? "up" : pct < 0 ? "down" : "");
    } else {
      pctEl.textContent = "—";
      pctEl.className = "v";
    }
    paintButtons();
  }

  async function refreshBook() {
    const ctx = state.ctx?.kind === "token" ? state.ctx : null;
    try {
      const res = await api("GET_SNAPSHOT", {
        chain: ctx?.chain,
        address: ctx?.address,
      });
      if (!res?.ok) throw new Error(res?.error || "snapshot_failed");
      state.account = res.account;
      state.position = res.position || null;
      state.trades = res.trades || [];
      state.tokenPnl = res.tokenPnl || null;
      state.settings = { ...DEFAULTS, ...(res.settings || {}) };
      if (!state.settings.presets) state.settings.presets = DEFAULTS.presets;
      state.buyProfile = state.settings.buyProfile || "P1";
      state.sellProfile = state.settings.sellProfile || "P1";
    } catch (err) {
      toast(String(err.message || err), true);
    }
    render();
  }

  function applyRoute() {
    if (drag) return;
    const next = readCtx();
    const prev =
      state.ctx?.kind === "token"
        ? `${state.ctx.chain}:${state.ctx.address}`
        : "";
    const now = next.kind === "token" ? `${next.chain}:${next.address}` : "";
    state.ctx = next;
    if (prev !== now) {
      state.quote = null;
      state.position = null;
      state.trades = [];
      state.tokenPnl = null;
    }
    if (next.kind !== "token") {
      setOpen(false);
      return;
    }
    if (!state.closedByUser && state.settings.autoPopup !== false)
      setOpen(true);
    else setOpen(false);
    render();
    refreshBook();
    if (window.gmgnPaperBridge) window.gmgnPaperBridge.requestRefresh();
    else window.postMessage({ source: "gmgn-paper", type: "REFRESH" }, "*");
  }

  function scrapeTokenMeta() {
    try {
      const title = String(document.title || "");
      // e.g. "PEPE ($0.00xxxx) · GMGN" / "PEPE | GMGN"
      const head = title.split(/[·|]/)[0] || "";
      const sym = head.replace(/\([^)]*\)/g, "").trim();
      if (sym && sym.length <= 32 && !/^gmgn$/i.test(sym)) {
        return { symbol: sym, name: sym };
      }
    } catch {
      /* ignore */
    }
    return { symbol: null, name: null };
  }

  function orderParams(extra) {
    const scraped = scrapeTokenMeta();
    const symbol = state.quote?.symbol || scraped.symbol || null;
    const name = state.quote?.name || scraped.name || symbol || null;
    return {
      chain: state.ctx.chain,
      address: state.ctx.address,
      symbol,
      name,
      priceNative: state.quote.priceNative,
      priceUsd: state.quote.priceUsd,
      quotedAt: state.quote.quotedAt,
      ...extra,
    };
  }

  /** PRD: ≤3s 直接成交；3–8s 等新价；>8s 拒单 */
  async function waitFreshQuote() {
    if (!state.quote || !(state.quote.priceUsd > 0))
      throw new Error("stale_quote");
    let age = quoteAge();
    if (age > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
    if (age <= QUOTE_FRESH_MS) return state.quote;

    const seenAt = state.quote.quotedAt;
    const deadline = seenAt + QUOTE_MAX_AGE_MS;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 200));
      if (!state.quote || !(state.quote.priceUsd > 0)) continue;
      if (
        state.quote.quotedAt > seenAt &&
        Date.now() - state.quote.quotedAt <= QUOTE_MAX_AGE_MS
      ) {
        return state.quote;
      }
      if (quoteAge() > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
    }
    throw new Error("stale_quote");
  }

  async function quickBuy(amount) {
    if (!state.ctx?.tradeable) return toast("这条链还不能练习", true);
    if (hasPosition()) return toast("已有持仓，请先卖出", true);
    state.busy = true;
    render();
    try {
      await waitFreshQuote();
      const cfg = buyCfg();
      const res = await api("BUY", {
        params: orderParams({
          usdAmount: amount,
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceUsd: state.quote.priceUsd,
          priceNative: state.quote.priceNative,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "buy_failed");
      await refreshBook();
      window.dispatchEvent(new CustomEvent("gmgn-paper-book-changed"));
      toast(`买入 $${amount}`);
    } catch (err) {
      toast(errText(String(err.message || err)), true);
    } finally {
      state.busy = false;
      render();
    }
  }

  async function quickSell(pct) {
    if (!state.ctx?.tradeable) return toast("这条链还不能练习", true);
    if (!state.position?.amount) return toast("暂无持仓", true);
    state.busy = true;
    render();
    try {
      await waitFreshQuote();
      const cfg = sellCfg();
      const held = Number(state.position.amount);
      // 100% 直接用持仓量，避免 (amount*100)/100 浮点略超触发持仓不足
      const tokenAmount = pct >= 100 ? held : (held * pct) / 100;
      const res = await api("SELL", {
        params: orderParams({
          tokenAmount,
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceNative: state.quote.priceNative,
          priceUsd: state.quote.priceUsd,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "sell_failed");
      await refreshBook();
      window.dispatchEvent(new CustomEvent("gmgn-paper-book-changed"));
      toast(`卖出 ${pct}%`);
    } catch (err) {
      toast(errText(String(err.message || err)), true);
    } finally {
      state.busy = false;
      render();
    }
  }

  async function editNum(side, field, label) {
    const cfg = side === "buy" ? buyCfg() : sellCfg();
    const raw = prompt(label, String(cfg[field]));
    if (raw == null) return;
    const val = Number(raw);
    if (!Number.isFinite(val) || val < 0) return toast("无效数值", true);
    cfg[field] = val;
    const res = await api("SAVE_SETTINGS", {
      patch: {
        presets: state.settings.presets,
        buyProfile: state.buyProfile,
        sellProfile: state.sellProfile,
      },
    });
    if (res?.ok) state.settings = { ...DEFAULTS, ...res.settings };
    render();
  }

  $("btnHide").onclick = () => {
    state.closedByUser = true;
    setOpen(false);
  };
  const btnPos = $("btnPos");
  if (btnPos) {
    btnPos.onclick = () => {
      window.dispatchEvent(new CustomEvent("gmgn-paper-pos-open"));
    };
  }
  $("btnSet").onclick = () => {
    chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" }).catch(() => {
      chrome.runtime.openOptionsPage?.();
    });
  };
  $("buyGas").onclick = () => editNum("buy", "gas", "买入 Gas");
  $("buyTip").onclick = () => editNum("buy", "bribe", "买入小费");
  $("sellGas").onclick = () => editNum("sell", "gas", "卖出 Gas");
  $("sellTip").onclick = () => editNum("sell", "bribe", "卖出小费");
  $("be").onclick = async () => {
    if (!state.position?.amount) return toast("暂无持仓", true);
    state.busy = true;
    try {
      await waitFreshQuote();
      const cfg = sellCfg();
      const res = await api("BREAKEVEN", {
        params: orderParams({
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceNative: state.quote.priceNative,
          priceUsd: state.quote.priceUsd,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "fail");
      await refreshBook();
      window.dispatchEvent(new CustomEvent("gmgn-paper-book-changed"));
      toast("已按回本卖出");
    } catch (err) {
      toast(errText(String(err.message || err)), true);
    } finally {
      state.busy = false;
      render();
    }
  };

  // 委托点击：行情刷新只改 disabled，不拆按钮，避免点空
  $("buys").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-amt]");
    if (!btn || btn.disabled || !$("buys").contains(btn)) return;
    e.preventDefault();
    quickBuy(Number(btn.dataset.amt));
  });
  $("sells").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-pct]");
    if (!btn || btn.disabled || !$("sells").contains(btn)) return;
    e.preventDefault();
    quickSell(Number(btn.dataset.pct));
  });

  host.querySelectorAll(".p").forEach((btn) => {
    btn.onclick = async () => {
      if (btn.dataset.side === "buy") state.buyProfile = btn.dataset.p;
      else state.sellProfile = btn.dataset.p;
      const res = await api("SAVE_SETTINGS", {
        patch: { buyProfile: state.buyProfile, sellProfile: state.sellProfile },
      });
      if (res?.ok) state.settings = { ...DEFAULTS, ...res.settings };
      render();
    };
  });

  /** @type {{x:number,y:number,pointerId:number,moved:boolean,fromFab:boolean}|null} */
  let drag = null;

  function placeHost(clientX, clientY, offsetX, offsetY) {
    const maxX = Math.max(8, window.innerWidth - host.offsetWidth - 8);
    const maxY = Math.max(8, window.innerHeight - 48);
    const left = Math.min(maxX, Math.max(8, clientX - offsetX));
    const top = Math.min(maxY, Math.max(8, clientY - offsetY));
    host.style.setProperty("right", "auto", "important");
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
      setOpen(true);
      applyRoute();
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
    if (!q || state.ctx?.kind !== "token" || q.chain !== state.ctx.chain)
      return;
    const addr = state.ctx.address;
    const same = addr.startsWith("0x")
      ? String(q.address).toLowerCase() === addr.toLowerCase()
      : q.address === addr;
    if (!same) return;
    const prev = state.quote;
    // Price ticks often omit symbol/name — keep last known meta
    state.quote = {
      ...q,
      symbol: q.symbol || prev?.symbol || null,
      name: q.name || prev?.name || q.symbol || prev?.symbol || null,
    };
    state.hookOk = true;
    scheduleRender();
  });
  window.addEventListener("gmgn-paper-hook", (ev) => {
    state.hookOk = !!ev.detail?.ok;
    state.hookAt = ev.detail?.at || Date.now();
    scheduleRender();
  });

  window.addEventListener("gmgn-paper-book-changed", () => {
    if (state.busy) return;
    refreshBook();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "PANEL_SHOW") {
      state.ctx = readCtx();
      if (!onTokenPage()) {
        setOpen(false);
        sendResponse({ ok: false, error: "not_token_page" });
        return true;
      }
      state.closedByUser = false;
      setOpen(true);
      applyRoute();
      sendResponse({ ok: true });
      return true;
    }
    if (msg?.type === "PANEL_TOGGLE") {
      state.ctx = readCtx();
      if (!onTokenPage()) {
        setOpen(false);
        sendResponse({ ok: false, error: "not_token_page" });
        return true;
      }
      state.closedByUser = state.open;
      setOpen(!state.open);
      if (state.open) applyRoute();
      sendResponse({ ok: true });
      return true;
    }
    if (msg?.type === "BOOK_REFRESH") {
      // 选项页重置/改余额后：清掉内存里的旧持仓，否则买入键会一直 disabled
      state.busy = false;
      state.position = null;
      state.trades = [];
      state.tokenPnl = null;
      refreshBook()
        .then(() => sendResponse({ ok: true }))
        .catch((err) =>
          sendResponse({ ok: false, error: String(err?.message || err) }),
        );
      return true;
    }
    return false;
  });

  ["pushState", "replaceState"].forEach((name) => {
    const raw = history[name];
    history[name] = function patched(...args) {
      const ret = raw.apply(this, args);
      queueMicrotask(applyRoute);
      return ret;
    };
  });
  window.addEventListener("popstate", applyRoute);

  new MutationObserver(() => {
    if (!host.isConnected) document.documentElement.appendChild(host);
    if (!document.getElementById(STYLE_ID)) ensureStyle();
  }).observe(document.documentElement, { childList: true, subtree: true });

  setInterval(() => {
    const next = readCtx();
    const prev =
      state.ctx?.kind === "token"
        ? `${state.ctx.chain}:${state.ctx.address}`
        : "";
    const now = next.kind === "token" ? `${next.chain}:${next.address}` : "";
    if (prev !== now) applyRoute();
    else if (state.open) scheduleRender();
  }, 1000);

  state.ctx = readCtx();
  setOpen(false);
  applyRoute();
})();
