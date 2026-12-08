(() => {
  const HOST_ID = "gmgn-paper-host";
  const STYLE_ID = "gmgn-paper-style";
  if (window.__GMGN_PAPER_UI__) return;
  window.__GMGN_PAPER_UI__ = true;

  const CSS = `
#${HOST_ID}{position:fixed!important;top:100px!important;right:12px!important;width:400px!important;z-index:2147483647!important;display:block!important;box-sizing:border-box!important;background:#10141a!important;color:#f5f7fb!important;border:1px solid #2f3b4a!important;border-radius:12px!important;box-shadow:0 18px 48px rgba(0,0,0,.55)!important;font:12px/1.35 "Segoe UI","PingFang SC",sans-serif!important;overflow:auto!important;max-height:calc(100vh - 110px)!important;pointer-events:auto!important}
#${HOST_ID} *{box-sizing:border-box!important}
#${HOST_ID}.off{width:48px!important;height:48px!important;border-radius:50%!important;overflow:hidden!important;padding:0!important}
#${HOST_ID} .bar{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding:10px!important;border-bottom:1px solid #243041!important;cursor:move!important}
#${HOST_ID} .title{font-weight:750!important;color:#3dd68c!important;font-size:13px!important}
#${HOST_ID} .sub{color:#9aa6b5!important;font-size:11px!important;margin-top:2px!important;font-family:ui-monospace,Menlo,Consolas,monospace!important}
#${HOST_ID} .diag{color:#7f8b99!important;font-size:10px!important;margin-top:2px!important}
#${HOST_ID} .icon{width:26px!important;height:26px!important;border-radius:7px!important;border:1px solid #2f3b4a!important;background:#18202a!important;color:#f5f7fb!important;cursor:pointer!important}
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
#${HOST_ID} .fab{width:48px!important;height:48px!important;border:0!important;background:#10141a!important;color:#3dd68c!important;font-weight:800!important;cursor:pointer!important}
`;

  const DEFAULTS = {
    buyProfile: "P1",
    sellProfile: "P1",
    autoPopup: true,
    initialUsd: 500,
    presets: {
      buy: {
        P1: { amounts: [25, 50, 75, 100], slippagePct: 25, gas: 0, bribe: 0 },
        P2: { amounts: [25, 50, 75, 100], slippagePct: 15, gas: 0, bribe: 0 },
        P3: { amounts: [25, 50, 75, 100], slippagePct: 35, gas: 0, bribe: 0 },
      },
      sell: {
        P1: { percents: [25, 50, 75, 100], slippagePct: 20, gas: 0, bribe: 0 },
        P2: { percents: [10, 25, 50, 100], slippagePct: 15, gas: 0, bribe: 0 },
        P3: { percents: [25, 50, 75, 100], slippagePct: 30, gas: 0, bribe: 0 },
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
    if (host) return host;
    host = document.createElement("div");
    host.id = HOST_ID;
    host.innerHTML = `
      <button class="fab" id="fab" type="button" style="display:none">练</button>
      <div id="panel">
        <div class="bar" id="drag">
          <div>
            <div class="title" id="sym">练习盘</div>
            <div class="sub" id="px">等待 GMGN 行情</div>
            <div class="diag" id="diag">hook: —</div>
          </div>
          <div>
            <button class="icon" id="btnSet" type="button" title="打开扩展配置">⚙</button>
            <button class="icon" id="btnHide" type="button">✕</button>
          </div>
        </div>
        <div class="body" id="main">
          <div class="note" id="note" style="display:none"></div>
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
              <button type="button" id="buySlip">滑点 <b>25%</b></button>
              <button type="button" id="buyGas">Gas <b>0</b></button>
              <button type="button" id="buyTip">小费 <b>0</b></button>
              <label style="margin-left:auto;color:#9aa6b5"><input id="adv" type="checkbox"> 高级</label>
            </div>
            <div class="adv" id="advBox" style="display:none">
              <input id="customAmt" type="number" min="0" step="any" placeholder="自定义 USD">
              <button class="go" id="customBuy" type="button">买入</button>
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
              <button type="button" id="sellSlip">滑点 <b>20%</b></button>
              <button type="button" id="sellGas">Gas <b>0</b></button>
              <button type="button" id="sellTip">小费 <b>0</b></button>
              <button class="link" id="be" type="button">回本</button>
            </div>
          </div>
          <div class="stats">
            <div><div class="k">余额</div><div class="v" id="sBal">—</div></div>
            <div><div class="k">买入</div><div class="v" id="sBuy">—</div></div>
            <div><div class="k">卖出</div><div class="v" id="sSell">—</div></div>
            <div><div class="k">利润</div><div class="v" id="sPnl">—</div></div>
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
      }[code] || code || "失败"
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

  function fmtUsd(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return "—";
    if (v >= 1) return "$" + v.toFixed(4);
    if (v >= 0.0001) return "$" + v.toFixed(6);
    return "$" + v.toExponential(2);
  }

  function readCtx() {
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
  }

  function balUsd() {
    return Number(state.account?.balances?.usd || 0);
  }

  function buyCfg() {
    return state.settings.presets.buy[state.buyProfile] || DEFAULTS.presets.buy.P1;
  }
  function sellCfg() {
    return state.settings.presets.sell[state.sellProfile] || DEFAULTS.presets.sell.P1;
  }

  const QUOTE_FRESH_MS = 3000;
  const QUOTE_MAX_AGE_MS = 8000;

  function quoteAge() {
    if (!state.quote?.quotedAt) return Infinity;
    return Date.now() - state.quote.quotedAt;
  }

  function fresh() {
    return !!(state.quote && state.quote.priceUsd > 0 && quoteAge() <= QUOTE_MAX_AGE_MS);
  }

  function setOpen(open) {
    state.open = open;
    host.classList.toggle("off", !open);
    $("panel").style.display = open ? "block" : "none";
    $("fab").style.display = open ? "none" : "block";
  }

  function paintButtons() {
    const ok = state.ctx?.tradeable && fresh() && !state.busy;
    const raw = buyCfg().amounts;
    const amounts = Array.isArray(raw) ? raw : raw?.sol || DEFAULTS.presets.buy.P1.amounts;
    $("buys").innerHTML = amounts
      .map((n) => `<button type="button" data-amt="${n}" ${ok ? "" : "disabled"}>$${n}</button>`)
      .join("");
    $("buys").querySelectorAll("button").forEach((b) => {
      b.onclick = () => quickBuy(Number(b.dataset.amt));
    });
    $("sells").innerHTML = sellCfg()
      .percents.map((n) => `<button type="button" data-pct="${n}" ${ok ? "" : "disabled"}>${n}%</button>`)
      .join("");
    $("sells").querySelectorAll("button").forEach((b) => {
      b.onclick = () => quickSell(Number(b.dataset.pct));
    });
    $("buySlip").innerHTML = `滑点 <b>${buyCfg().slippagePct}%</b>`;
    $("buyGas").innerHTML = `Gas <b>${buyCfg().gas}</b>`;
    $("buyTip").innerHTML = `小费 <b>${buyCfg().bribe}</b>`;
    $("sellSlip").innerHTML = `滑点 <b>${sellCfg().slippagePct}%</b>`;
    $("sellGas").innerHTML = `Gas <b>${sellCfg().gas}</b>`;
    $("sellTip").innerHTML = `小费 <b>${sellCfg().bribe}</b>`;
    host.querySelectorAll(".p").forEach((btn) => {
      const on = btn.dataset.side === "buy" ? state.buyProfile === btn.dataset.p : state.sellProfile === btn.dataset.p;
      btn.classList.toggle("on", on);
    });
  }

  function render() {
    const sym = state.quote?.symbol || "练习盘";
    const chain = state.ctx?.kind === "token" ? state.ctx.chain.toUpperCase() : "";
    $("sym").textContent = chain ? `${sym} · ${chain}` : "练习盘";

    if (!state.ctx || state.ctx.kind !== "token") $("px").textContent = "打开代币页后可买卖";
    else if (!state.hookOk && !state.quote) $("px").textContent = "无法读取 GMGN 行情";
    else if (!state.quote) $("px").textContent = "正在读取 GMGN 价格";
    else {
      const age = Math.max(0, Math.round((Date.now() - state.quote.quotedAt) / 1000));
      $("px").textContent = `${fmtUsd(state.quote.priceUsd)} · ${age}s`;
    }

    const ageHook = state.hookAt ? Math.round((Date.now() - state.hookAt) / 1000) + "s" : "—";
    $("diag").textContent = `hook: ${state.hookOk ? "ok" : "off"} · ${ageHook} · U本位`;

    $("bal").textContent = fmtUsd(balUsd());
    const qty = state.position?.amount || 0;
    const valueUsd = state.quote?.priceUsd ? qty * state.quote.priceUsd : 0;
    $("pos").textContent = `${fmt(qty)} / ${fmtUsd(valueUsd)}`;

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
    } else note.style.display = "none";

    const key = state.ctx?.kind === "token" ? `${state.ctx.chain}:${state.ctx.address}` : "";
    const mine = (state.trades || []).filter((t) => t.tokenKey === key);
    const bought = mine.filter((t) => t.side === "buy").reduce((s, t) => s + (t.usdAmount || t.nativeAmount || 0), 0);
    const sold = mine.filter((t) => t.side === "sell").reduce((s, t) => s + (t.usdAmount || t.nativeAmount || 0), 0);
    $("sBal").textContent = fmtUsd(balUsd());
    $("sBuy").textContent = bought > 0 ? fmtUsd(bought) : "—";
    $("sSell").textContent = sold > 0 ? fmtUsd(sold) : "—";
    const pnlEl = $("sPnl");
    // 与 GMGN 前端一致：利润 = 数量×(现价USD − 均价USD) + 已实现价差
    if (state.position && state.quote?.priceUsd > 0 && state.position.avgPriceUsd > 0) {
      const unrealized =
        state.position.amount * (state.quote.priceUsd - state.position.avgPriceUsd);
      const pnl = unrealized + (state.position.realizedPnlUsd || 0);
      pnlEl.textContent = `${pnl >= 0 ? "+" : "-"}${fmtUsd(Math.abs(pnl))}`;
      pnlEl.className = "v " + (pnl > 0 ? "up" : pnl < 0 ? "down" : "");
    } else {
      pnlEl.textContent = "—";
      pnlEl.className = "v";
    }
    paintButtons();
  }

  async function refreshBook() {
    const ctx = state.ctx?.kind === "token" ? state.ctx : null;
    try {
      const res = await api("GET_SNAPSHOT", { chain: ctx?.chain, address: ctx?.address });
      if (!res?.ok) throw new Error(res?.error || "snapshot_failed");
      state.account = res.account;
      state.position = res.position || null;
      state.trades = res.trades || [];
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
    const next = readCtx();
    const prev = state.ctx?.kind === "token" ? `${state.ctx.chain}:${state.ctx.address}` : "";
    const now = next.kind === "token" ? `${next.chain}:${next.address}` : "";
    state.ctx = next;
    if (prev !== now) {
      state.quote = null;
      state.position = null;
      state.trades = [];
    }
    if (next.kind === "token" && !state.closedByUser && state.settings.autoPopup !== false) setOpen(true);
    render();
    refreshBook();
    if (window.gmgnPaperBridge) window.gmgnPaperBridge.requestRefresh();
    else window.postMessage({ source: "gmgn-paper", type: "REFRESH" }, "*");
  }

  function orderParams(extra) {
    return {
      chain: state.ctx.chain,
      address: state.ctx.address,
      symbol: state.quote.symbol,
      name: state.quote.name,
      priceNative: state.quote.priceNative,
      priceUsd: state.quote.priceUsd,
      quotedAt: state.quote.quotedAt,
      ...extra,
    };
  }

  /** PRD: ≤3s 直接成交；3–8s 等新价；>8s 拒单 */
  async function waitFreshQuote() {
    if (!state.quote || !(state.quote.priceUsd > 0)) throw new Error("stale_quote");
    let age = quoteAge();
    if (age > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
    if (age <= QUOTE_FRESH_MS) return state.quote;

    const seenAt = state.quote.quotedAt;
    const deadline = seenAt + QUOTE_MAX_AGE_MS;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 200));
      if (!state.quote || !(state.quote.priceUsd > 0)) continue;
      if (state.quote.quotedAt > seenAt && Date.now() - state.quote.quotedAt <= QUOTE_MAX_AGE_MS) {
        return state.quote;
      }
      if (quoteAge() > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
    }
    throw new Error("stale_quote");
  }

  async function quickBuy(amount) {
    if (!state.ctx?.tradeable) return toast("这条链还不能练习", true);
    state.busy = true;
    render();
    try {
      await waitFreshQuote();
      const cfg = buyCfg();
      const res = await api("BUY", {
        params: orderParams({
          usdAmount: amount,
          slippagePct: cfg.slippagePct,
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceUsd: state.quote.priceUsd,
          priceNative: state.quote.priceNative,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "buy_failed");
      await refreshBook();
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
      const res = await api("SELL", {
        params: orderParams({
          tokenAmount: (state.position.amount * pct) / 100,
          slippagePct: cfg.slippagePct,
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceNative: state.quote.priceNative,
          priceUsd: state.quote.priceUsd,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "sell_failed");
      await refreshBook();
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
      patch: { presets: state.settings.presets, buyProfile: state.buyProfile, sellProfile: state.sellProfile },
    });
    if (res?.ok) state.settings = { ...DEFAULTS, ...res.settings };
    render();
  }

  $("btnHide").onclick = () => {
    state.closedByUser = true;
    setOpen(false);
  };
  $("fab").onclick = () => {
    state.closedByUser = false;
    setOpen(true);
    applyRoute();
  };
  $("btnSet").onclick = () => {
    chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" }).catch(() => {
      chrome.runtime.openOptionsPage?.();
    });
  };
  $("adv").onchange = () => {
    $("advBox").style.display = $("adv").checked ? "flex" : "none";
  };
  $("customBuy").onclick = () => {
    const n = Number($("customAmt").value);
    if (!(n > 0)) return toast("输入数量", true);
    quickBuy(n);
  };
  $("buySlip").onclick = () => editNum("buy", "slippagePct", "买入滑点 %");
  $("buyGas").onclick = () => editNum("buy", "gas", "买入 Gas");
  $("buyTip").onclick = () => editNum("buy", "bribe", "买入小费");
  $("sellSlip").onclick = () => editNum("sell", "slippagePct", "卖出滑点 %");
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
          slippagePct: cfg.slippagePct,
          gas: cfg.gas,
          bribe: cfg.bribe,
          quotedAt: state.quote.quotedAt,
          priceNative: state.quote.priceNative,
          priceUsd: state.quote.priceUsd,
        }),
      });
      if (!res?.ok) throw new Error(res?.error || "fail");
      await refreshBook();
      toast("已按回本卖出");
    } catch (err) {
      toast(errText(String(err.message || err)), true);
    } finally {
      state.busy = false;
      render();
    }
  };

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

  let drag = null;
  $("drag").addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) return;
    const rect = host.getBoundingClientRect();
    drag = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    host.style.setProperty("right", "auto", "important");
    host.style.setProperty("left", rect.left + "px", "important");
    host.style.setProperty("top", rect.top + "px", "important");
  });
  window.addEventListener("mousemove", (e) => {
    if (!drag) return;
    host.style.setProperty("left", Math.max(8, e.clientX - drag.x) + "px", "important");
    host.style.setProperty("top", Math.max(8, e.clientY - drag.y) + "px", "important");
  });
  window.addEventListener("mouseup", () => {
    drag = null;
  });

  window.addEventListener("gmgn-paper-quote", (ev) => {
    const q = ev.detail;
    if (!q || state.ctx?.kind !== "token" || q.chain !== state.ctx.chain) return;
    const addr = state.ctx.address;
    const same = addr.startsWith("0x") ? String(q.address).toLowerCase() === addr.toLowerCase() : q.address === addr;
    if (!same) return;
    state.quote = q;
    state.hookOk = true;
    render();
  });
  window.addEventListener("gmgn-paper-hook", (ev) => {
    state.hookOk = !!ev.detail?.ok;
    state.hookAt = ev.detail?.at || Date.now();
    render();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "PANEL_SHOW") {
      state.closedByUser = false;
      setOpen(true);
      applyRoute();
      sendResponse({ ok: true });
      return true;
    }
    if (msg?.type === "PANEL_TOGGLE") {
      state.closedByUser = state.open;
      setOpen(!state.open);
      if (state.open) applyRoute();
      sendResponse({ ok: true });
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
    const prev = state.ctx?.kind === "token" ? `${state.ctx.chain}:${state.ctx.address}` : "";
    const now = next.kind === "token" ? `${next.chain}:${next.address}` : "";
    if (prev !== now) applyRoute();
    else if (state.open) render();
  }, 1000);

  setOpen(true);
  render();
  applyRoute();
})();
