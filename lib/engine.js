import {
  ensureAccount,
  getAccount,
  updateAccount,
  getPosition,
  putPosition,
  deletePosition,
  addTrade,
  getAllPositions,
  listTrades,
  resetAccount,
  getTokenPnl,
  addTokenPnlRealized,
} from "./db.js";
import { posKey as makePosKey } from "./gmgn-url.js";

/** 模拟盘不扣交易手续费；Gas/小费仍可选手动扣。 */
export const TOTAL_FEE_BPS = 0;
export const QUOTE_FRESH_MS = 3000;
export const QUOTE_MAX_AGE_MS = 8000;
export const TRADEABLE = new Set(["sol", "bsc"]);

let tradeInFlight = false;

function uid() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function assertPositive(n, label) {
  if (!Number.isFinite(n) || n <= 0) throw new Error(`invalid_${label}`);
}

export function posKey(chain, address) {
  return makePosKey(chain, address);
}

export function quoteAgeMs(quotedAt, now = Date.now()) {
  return now - Number(quotedAt || 0);
}

/** PRD: <=3s ok, 3-8s wait externally, >8s reject. */
export function assertFresh(quotedAt, now = Date.now()) {
  const age = quoteAgeMs(quotedAt, now);
  if (!quotedAt || age > QUOTE_MAX_AGE_MS) throw new Error("stale_quote");
  return age;
}

async function withTradeLock(fn) {
  if (tradeInFlight) throw new Error("trade_in_flight");
  tradeInFlight = true;
  try {
    return await fn();
  } finally {
    tradeInFlight = false;
  }
}

export function defaultPresets() {
  return {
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
  };
}

function stripSlippage(preset) {
  if (!preset || typeof preset !== "object") return preset;
  const next = { ...preset };
  delete next.slippagePct;
  return next;
}

function normalizeBuyPreset(saved, fallback) {
  const merged = stripSlippage({ ...fallback, ...(saved || {}) });
  let amounts = merged.amounts;
  if (!Array.isArray(amounts)) {
    amounts = amounts?.sol || amounts?.bsc || fallback.amounts;
  }
  return { ...merged, amounts: Array.isArray(amounts) ? amounts : fallback.amounts };
}

function normalizeSellPreset(saved, fallback) {
  return stripSlippage({ ...fallback, ...(saved || {}) });
}

export async function loadSettings() {
  const res = await chrome.storage.local.get(["settings"]);
  const presets = defaultPresets();
  const saved = res.settings || {};
  const schema = Number(saved.settingsSchema) || 0;
  // v3: 500U + buy 25/50/75/100；v4: 去掉滑点；手续费由 TOTAL_FEE_BPS 控制（现为 0）
  if (schema < 4) {
    const buySrc = saved.presets?.buy || {};
    const sellSrc = saved.presets?.sell || {};
    const migrated = {
      ...saved,
      settingsSchema: 4,
      initialUsd: Number.isFinite(Number(saved.initialUsd)) ? Number(saved.initialUsd) : 500,
      presets: {
        buy: {
          P1: normalizeBuyPreset(buySrc.P1, presets.buy.P1),
          P2: normalizeBuyPreset(buySrc.P2, presets.buy.P2),
          P3: normalizeBuyPreset(buySrc.P3, presets.buy.P3),
        },
        sell: {
          P1: normalizeSellPreset(sellSrc.P1, presets.sell.P1),
          P2: normalizeSellPreset(sellSrc.P2, presets.sell.P2),
          P3: normalizeSellPreset(sellSrc.P3, presets.sell.P3),
        },
      },
    };
    if (schema < 3) {
      migrated.presets.buy.P1.amounts = [25, 50, 75, 100];
      migrated.presets.buy.P2.amounts = [25, 50, 75, 100];
      migrated.presets.buy.P3.amounts = [25, 50, 75, 100];
    }
    if (!Number.isFinite(Number(migrated.initialUsd)) || migrated.initialUsd <= 0) {
      migrated.initialUsd = 500;
    }
    delete migrated.initialSol;
    delete migrated.initialBnb;
    await chrome.storage.local.set({ settings: migrated });
    Object.assign(saved, migrated);
  }

  let initialUsd = saved.initialUsd;
  if (!Number.isFinite(Number(initialUsd))) initialUsd = 500;
  const buySaved = saved.presets?.buy || {};
  const sellSaved = saved.presets?.sell || {};
  return {
    settingsSchema: 4,
    initialUsd: Number(initialUsd) || 500,
    feeBps: TOTAL_FEE_BPS,
    pollMs: saved.pollMs || 3000,
    autoPopup: saved.autoPopup !== false,
    buyProfile: saved.buyProfile || "P1",
    sellProfile: saved.sellProfile || "P1",
    presets: {
      buy: {
        P1: normalizeBuyPreset(buySaved.P1, presets.buy.P1),
        P2: normalizeBuyPreset(buySaved.P2, presets.buy.P2),
        P3: normalizeBuyPreset(buySaved.P3, presets.buy.P3),
      },
      sell: {
        P1: normalizeSellPreset(sellSaved.P1, presets.sell.P1),
        P2: normalizeSellPreset(sellSaved.P2, presets.sell.P2),
        P3: normalizeSellPreset(sellSaved.P3, presets.sell.P3),
      },
    },
  };
}

export async function saveSettings(patch) {
  const current = await loadSettings();
  const next = { ...current, ...patch, feeBps: TOTAL_FEE_BPS, settingsSchema: 4 };
  if (patch?.presets) {
    next.presets = {
      buy: { ...current.presets.buy, ...(patch.presets.buy || {}) },
      sell: { ...current.presets.sell, ...(patch.presets.sell || {}) },
    };
  }
  delete next.initialSol;
  delete next.initialBnb;
  await chrome.storage.local.set({ settings: next });
  return next;
}

export async function getPortfolioSnapshot(tokenKey) {
  const settings = await loadSettings();
  await ensureAccount({ initialUsd: settings.initialUsd });
  const [account, positions, trades, tokenPnl] = await Promise.all([
    getAccount(),
    getAllPositions(),
    listTrades({ tokenKey, limit: tokenKey ? 300 : 5000 }),
    tokenKey ? getTokenPnl(tokenKey) : Promise.resolve(null),
  ]);
  return { account, positions, trades, settings, tokenPnl };
}

function assertTradeable(chain) {
  if (!TRADEABLE.has(chain)) throw new Error("chain_not_tradeable");
}

function usdBalance(account) {
  return Number(account.balances?.usd || 0);
}

/**
 * U 本位买入：扣美元余额，按 GMGN priceUsd 即时成交（无滑点、无交易手续费）。
 * Gas/小费额外扣 USD。
 */
export async function buyToken(params) {
  return withTradeLock(async () => {
    const {
      chain,
      address,
      symbol,
      name,
      usdAmount,
      priceUsd,
      priceNative = null,
      gas = 0,
      bribe = 0,
      quotedAt,
    } = params;

    assertTradeable(chain);
    assertFresh(quotedAt);
    assertPositive(usdAmount, "usd_amount");
    assertPositive(Number(priceUsd), "price_usd");
    if (!address) throw new Error("missing_token");

    const settings = await loadSettings();
    const account = await ensureAccount({ initialUsd: settings.initialUsd });

    const gasCost = Math.max(0, Number(gas) || 0);
    const bribeCost = Math.max(0, Number(bribe) || 0);
    const totalSpend = usdAmount + gasCost + bribeCost;
    const bal = usdBalance(account);
    if (totalSpend > bal + 1e-12) throw new Error("insufficient_balance");

    // 模拟盘即时成交：按 GMGN 现价，无滑点 / 无交易手续费
    const markUsd = Number(priceUsd);
    const execPriceUsd = markUsd;
    const feeUsd = usdAmount * (TOTAL_FEE_BPS / 10000);
    const net = usdAmount - feeUsd;
    if (net <= 0 || !(execPriceUsd > 0)) throw new Error("bad_price");
    const tokenAmount = net / execPriceUsd;
    const lotCostUsd = tokenAmount * markUsd;

    const id = posKey(chain, address);
    const existing = await getPosition(id);
    if (existing && existing.amount > 1e-12) throw new Error("already_in_position");

    const position = {
      id,
      chain,
      address,
      symbol: symbol || existing?.symbol || "UNKNOWN",
      name: name || existing?.name || symbol || "Unknown",
      amount: tokenAmount,
      avgPriceUsd: markUsd,
      costUsd: lotCostUsd,
      realizedPnlUsd: 0,
      updatedAt: Date.now(),
    };

    const trade = {
      id: uid(),
      side: "buy",
      chain,
      address,
      tokenKey: id,
      symbol: position.symbol,
      name: position.name,
      usdAmount,
      tokenAmount,
      priceUsd: markUsd,
      execPriceUsd,
      priceNative: Number(priceNative) || null,
      feeUsd,
      gasUsd: gasCost,
      bribeUsd: bribeCost,
      feeBps: TOTAL_FEE_BPS,
      slippagePct: 0,
      quotedAt,
      ts: Date.now(),
    };

    const balances = { usd: bal - totalSpend };
    await putPosition(position);
    await addTrade(trade);
    const tokenPnl = await addTokenPnlRealized({
      id,
      chain,
      address,
      symbol: position.symbol,
      realizedUsd: 0,
      side: "buy",
    });
    const next = await updateAccount({ balances });
    return { account: next, position, trade, tokenPnl };
  });
}

export async function sellToken(params) {
  return withTradeLock(async () => {
    const {
      chain,
      address,
      symbol,
      name,
      tokenAmount,
      priceUsd,
      priceNative = null,
      gas = 0,
      bribe = 0,
      quotedAt,
    } = params;

    assertTradeable(chain);
    assertFresh(quotedAt);
    assertPositive(tokenAmount, "token_amount");
    assertPositive(Number(priceUsd), "price_usd");
    if (!address) throw new Error("missing_token");

    const id = posKey(chain, address);
    const existing = await getPosition(id);
    if (!existing || existing.amount <= 0) throw new Error("no_position");

    // 100% 卖出常见写法 (amount*100)/100 会因浮点略超持仓；近似全仓则钳到精确数量
    let sellAmount = Number(tokenAmount);
    const held = Number(existing.amount);
    const eps = Math.max(1e-12, held * 1e-9);
    if (sellAmount > held + eps) throw new Error("insufficient_tokens");
    if (sellAmount >= held - eps) sellAmount = held;

    const settings = await loadSettings();
    const account = await ensureAccount({ initialUsd: settings.initialUsd });

    const markUsd = Number(priceUsd);
    const execPriceUsd = markUsd;
    if (!(execPriceUsd > 0)) throw new Error("bad_price");
    const grossUsd = sellAmount * execPriceUsd;
    const feeUsd = grossUsd * (TOTAL_FEE_BPS / 10000);
    const gasCost = Math.max(0, Number(gas) || 0);
    const bribeCost = Math.max(0, Number(bribe) || 0);
    const netUsd = grossUsd - feeUsd - gasCost - bribeCost;
    if (netUsd < 0) throw new Error("gas_too_high");

    const avgUsd = existing.avgPriceUsd || 0;
    const realizedUsd = (markUsd - avgUsd) * sellAmount;
    const remain = held - sellAmount;

    let position = null;
    if (remain > 1e-12) {
      const ratio = remain / existing.amount;
      position = {
        ...existing,
        amount: remain,
        costUsd: (existing.costUsd || 0) * ratio,
        symbol: symbol || existing.symbol,
        name: name || existing.name,
        realizedPnlUsd: (existing.realizedPnlUsd || 0) + realizedUsd,
        updatedAt: Date.now(),
      };
      await putPosition(position);
    } else {
      await deletePosition(id);
    }

    const trade = {
      id: uid(),
      side: "sell",
      chain,
      address,
      tokenKey: id,
      symbol: symbol || existing.symbol,
      name: name || existing.name,
      usdAmount: netUsd,
      tokenAmount: sellAmount,
      priceUsd: markUsd,
      execPriceUsd,
      priceNative: Number(priceNative) || null,
      feeUsd,
      gasUsd: gasCost,
      bribeUsd: bribeCost,
      feeBps: TOTAL_FEE_BPS,
      slippagePct: 0,
      realizedPnlUsd: realizedUsd,
      quotedAt,
      ts: Date.now(),
    };

    const bal = usdBalance(account);
    const balances = { usd: bal + netUsd };
    const realizedBook = {
      usd: Number(account.realized?.usd || 0) + realizedUsd,
    };
    await addTrade(trade);
    const tokenPnl = await addTokenPnlRealized({
      id,
      chain,
      address,
      symbol: symbol || existing.symbol,
      realizedUsd,
      side: "sell",
    });
    const next = await updateAccount({ balances, realized: realizedBook });
    return { account: next, position, trade, tokenPnl };
  });
}

export async function sellBreakeven(params) {
  const id = posKey(params.chain, params.address);
  const existing = await getPosition(id);
  if (!existing || existing.amount <= 0) throw new Error("no_position");

  const markUsd = Number(params.priceUsd);
  const netPer = markUsd * (1 - TOTAL_FEE_BPS / 10000);
  if (!(netPer > 0)) throw new Error("bad_price");

  const target = (existing.avgPriceUsd || 0) * existing.amount;
  let need = target / netPer;
  if (!(need > 0)) throw new Error("cannot_breakeven");
  need = Math.min(need, existing.amount);

  return sellToken({
    ...params,
    tokenAmount: need,
    symbol: existing.symbol,
    name: existing.name,
  });
}

export async function adjustBalance(nextBalance) {
  if (!Number.isFinite(nextBalance) || nextBalance < 0) throw new Error("invalid_balance");
  const settings = await loadSettings();
  await ensureAccount({ initialUsd: settings.initialUsd });
  return updateAccount({ balances: { usd: nextBalance } });
}

export async function hardReset(settings) {
  const s = settings || (await loadSettings());
  return resetAccount({ initialUsd: s.initialUsd ?? 500 });
}
