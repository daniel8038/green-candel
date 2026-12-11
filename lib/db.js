const DB_NAME = "gmgn_paper";
const DB_VERSION = 5;

/** @type {IDBDatabase|null} */
let dbPromiseCache = null;

const ALL_STORES = ["account", "positions", "trades", "token_pnl", "daily_pnl"];

/** @type {Promise<void>|null} */
let dailyPnlEnsurePromise = null;

export function openDb() {
  if (dbPromiseCache) return Promise.resolve(dbPromiseCache);

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      const oldVersion = event.oldVersion || 0;

      // v2: multi-chain position keys; v3: USD-only account; v4: per-token pnl; v5: daily pnl
      if (oldVersion < 2) {
        if (db.objectStoreNames.contains("positions")) db.deleteObjectStore("positions");
        if (db.objectStoreNames.contains("trades")) db.deleteObjectStore("trades");
      }
      if (oldVersion < 3 && db.objectStoreNames.contains("account")) {
        db.deleteObjectStore("account");
      }

      if (!db.objectStoreNames.contains("account")) {
        db.createObjectStore("account", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("positions")) {
        db.createObjectStore("positions", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("trades")) {
        const store = db.createObjectStore("trades", { keyPath: "id" });
        store.createIndex("by_time", "ts", { unique: false });
        store.createIndex("by_token", "tokenKey", { unique: false });
      }
      if (!db.objectStoreNames.contains("token_pnl")) {
        db.createObjectStore("token_pnl", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("daily_pnl")) {
        db.createObjectStore("daily_pnl", { keyPath: "id" });
      }
    };
    req.onsuccess = () => {
      dbPromiseCache = req.result;
      dbPromiseCache.onversionchange = () => {
        dbPromiseCache?.close();
        dbPromiseCache = null;
      };
      resolve(dbPromiseCache);
    };
    req.onerror = () => reject(req.error || new Error("idb_open_failed"));
  });
}

async function withStore(storeName, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let req;
    try {
      req = fn(store);
    } catch (err) {
      reject(err);
      return;
    }
    if (req && typeof req.then === "function") {
      req.then(resolve, reject);
      return;
    }
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const DEFAULT_ACCOUNT = {
  id: "main",
  balances: { usd: 500 },
  initial: { usd: 500 },
  realized: { usd: 0 },
  createdAt: 0,
  updatedAt: 0,
  resetCount: 0,
};

function normalizeAccount(raw, defaults = {}) {
  const initialUsd = Number(defaults.initialUsd ?? raw?.initial?.usd ?? raw?.initialUsd ?? 500);
  const balances = {
    usd: Number(raw?.balances?.usd ?? initialUsd),
  };
  const initial = { usd: initialUsd };
  const realized = {
    usd: Number(raw?.realized?.usd ?? 0),
  };
  return {
    id: "main",
    balances,
    initial,
    realized,
    createdAt: raw?.createdAt || Date.now(),
    updatedAt: Date.now(),
    resetCount: raw?.resetCount || 0,
  };
}

export async function ensureAccount(defaults = {}) {
  const existing = await getAccount();
  if (existing?.balances && Number.isFinite(existing.balances.usd) && existing.initial?.usd != null) {
    return existing;
  }
  const account = normalizeAccount(existing, defaults);
  await withStore("account", "readwrite", (s) => s.put(account));
  return account;
}

export async function getAccount() {
  return withStore("account", "readonly", (s) => s.get("main"));
}

export async function updateAccount(patch) {
  const current = (await getAccount()) || (await ensureAccount());
  const next = { ...current, ...patch, id: "main", updatedAt: Date.now() };
  await withStore("account", "readwrite", (s) => s.put(next));
  return next;
}

export async function resetAccount({ initialUsd = 500 } = {}) {
  const prev = await getAccount();
  const now = Date.now();
  const account = {
    ...DEFAULT_ACCOUNT,
    balances: { usd: initialUsd },
    initial: { usd: initialUsd },
    realized: { usd: 0 },
    createdAt: now,
    updatedAt: now,
    resetCount: (prev?.resetCount || 0) + 1,
  };

  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(ALL_STORES, "readwrite");
    tx.objectStore("account").put(account);
    tx.objectStore("positions").clear();
    tx.objectStore("trades").clear();
    tx.objectStore("token_pnl").clear();
    tx.objectStore("daily_pnl").clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  dailyPnlEnsurePromise = null;
  try {
    await chrome.storage.local.set({ dailyPnlReady: true });
  } catch {
    /* ignore */
  }
  return account;
}

/** Local calendar day key YYYY-MM-DD */
export function dayKeyFromTs(ts) {
  const d = new Date(Number(ts) || Date.now());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function getDailyPnl(id) {
  if (!id) return null;
  return withStore("daily_pnl", "readonly", (s) => s.get(id));
}

export async function getAllDailyPnl() {
  return withStore("daily_pnl", "readonly", (s) => s.getAll());
}

export async function getAllTrades() {
  return withStore("trades", "readonly", (s) => s.getAll());
}

/**
 * Increment daily aggregate from one trade. O(1) per fill.
 * @returns {Promise<{id:string,pnl:number,buys:number,sells:number,updatedAt:number}|null>}
 */
export async function addDailyPnlFromTrade(trade) {
  if (!trade?.ts) return null;
  const id = dayKeyFromTs(trade.ts);
  const prev = (await getDailyPnl(id)) || {
    id,
    pnl: 0,
    buys: 0,
    sells: 0,
    updatedAt: 0,
  };
  const next = {
    id,
    pnl: Number(prev.pnl || 0) + (trade.side === "sell" ? Number(trade.realizedPnlUsd) || 0 : 0),
    buys: Number(prev.buys || 0) + (trade.side === "buy" ? 1 : 0),
    sells: Number(prev.sells || 0) + (trade.side === "sell" ? 1 : 0),
    updatedAt: Date.now(),
  };
  await withStore("daily_pnl", "readwrite", (s) => s.put(next));
  return next;
}

/** Rebuild daily_pnl from all trades (migration / import). */
export async function rebuildDailyPnlFromTrades(trades) {
  const rows = Array.isArray(trades) ? trades : await getAllTrades();
  /** @type {Map<string, {id:string,pnl:number,buys:number,sells:number,updatedAt:number}>} */
  const map = new Map();
  for (const t of rows) {
    if (!t?.ts) continue;
    const id = dayKeyFromTs(t.ts);
    const cur = map.get(id) || { id, pnl: 0, buys: 0, sells: 0, updatedAt: 0 };
    if (t.side === "sell") {
      cur.pnl += Number(t.realizedPnlUsd) || 0;
      cur.sells += 1;
    } else if (t.side === "buy") {
      cur.buys += 1;
    }
    cur.updatedAt = Math.max(cur.updatedAt, Number(t.ts) || 0);
    map.set(id, cur);
  }
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction("daily_pnl", "readwrite");
    const store = tx.objectStore("daily_pnl");
    store.clear();
    for (const row of map.values()) store.put(row);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return [...map.values()];
}

/**
 * Ensure daily_pnl is complete for current stage.
 * Uses chrome.storage flag so v5 upgrade rebuilds once even if new trades already wrote partial days.
 */
export async function ensureDailyPnl() {
  if (!dailyPnlEnsurePromise) {
    dailyPnlEnsurePromise = (async () => {
      const flag = await chrome.storage.local.get(["dailyPnlReady"]);
      if (flag.dailyPnlReady) return;
      const trades = await getAllTrades();
      if (trades.length) await rebuildDailyPnlFromTrades(trades);
      await chrome.storage.local.set({ dailyPnlReady: true });
    })().catch((err) => {
      dailyPnlEnsurePromise = null;
      throw err;
    });
  }
  return dailyPnlEnsurePromise;
}

export async function getAllPositions() {
  return withStore("positions", "readonly", (s) => s.getAll());
}

export async function getPosition(id) {
  return withStore("positions", "readonly", (s) => s.get(id));
}

export async function putPosition(position) {
  await withStore("positions", "readwrite", (s) => s.put(position));
  return position;
}

export async function deletePosition(id) {
  await withStore("positions", "readwrite", (s) => s.delete(id));
}

export async function addTrade(trade) {
  await withStore("trades", "readwrite", (s) => s.put(trade));
  await addDailyPnlFromTrade(trade);
  return trade;
}

export async function listTrades({ tokenKey, limit = 200 } = {}) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("trades", "readonly");
    const store = tx.objectStore("trades");
    /** @type {any[]} */
    const rows = [];
    const finish = () => {
      rows.sort((a, b) => b.ts - a.ts);
      resolve(rows.slice(0, limit));
    };

    if (tokenKey && store.indexNames.contains("by_token")) {
      const req = store.index("by_token").openCursor(IDBKeyRange.only(tokenKey), "prev");
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor || rows.length >= limit) return finish();
        rows.push(cursor.value);
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
      return;
    }

    const req = store.index("by_time").openCursor(null, "prev");
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor || rows.length >= limit) return finish();
      rows.push(cursor.value);
      cursor.continue();
    };
    req.onerror = () => reject(req.error);
  });
}

/** @returns {Promise<{id:string,chain:string,address:string,symbol?:string,realizedPnlUsd:number,buyCount:number,sellCount:number,updatedAt:number}|null>} */
export async function getTokenPnl(id) {
  if (!id) return null;
  return withStore("token_pnl", "readonly", (s) => s.get(id));
}

export async function getAllTokenPnl() {
  return withStore("token_pnl", "readonly", (s) => s.getAll());
}

/**
 * Accumulate realized PnL for a token. Does not scan trades.
 */
export async function addTokenPnlRealized({
  id,
  chain,
  address,
  symbol,
  realizedUsd,
  side,
}) {
  const prev = (await getTokenPnl(id)) || {
    id,
    chain,
    address,
    symbol: symbol || "",
    realizedPnlUsd: 0,
    buyCount: 0,
    sellCount: 0,
    updatedAt: 0,
  };
  const next = {
    ...prev,
    chain,
    address,
    symbol: symbol || prev.symbol || "",
    realizedPnlUsd: Number(prev.realizedPnlUsd || 0) + Number(realizedUsd || 0),
    buyCount: Number(prev.buyCount || 0) + (side === "buy" ? 1 : 0),
    sellCount: Number(prev.sellCount || 0) + (side === "sell" ? 1 : 0),
    updatedAt: Date.now(),
  };
  await withStore("token_pnl", "readwrite", (s) => s.put(next));
  return next;
}

export async function exportAll() {
  await ensureDailyPnl();
  const [account, positions, trades, tokenPnl, dailyPnl, settingsBag] = await Promise.all([
    getAccount(),
    getAllPositions(),
    listTrades({ limit: 5000 }),
    getAllTokenPnl(),
    getAllDailyPnl(),
    chrome.storage.local.get(["settings"]),
  ]);
  return {
    version: 5,
    exportedAt: Date.now(),
    account,
    positions,
    trades,
    tokenPnl,
    dailyPnl,
    settings: settingsBag.settings || null,
  };
}

export async function importAll(payload) {
  if (!payload || ![1, 2, 3, 4, 5].includes(payload.version)) {
    throw new Error("invalid_backup");
  }
  const db = await openDb();
  const tradeRows = [];
  await new Promise((resolve, reject) => {
    const tx = db.transaction(ALL_STORES, "readwrite");
    tx.objectStore("account").clear();
    tx.objectStore("positions").clear();
    tx.objectStore("trades").clear();
    tx.objectStore("token_pnl").clear();
    tx.objectStore("daily_pnl").clear();

    let account = payload.account;
    if (account && (account.balances?.usd == null || payload.version < 3)) {
      account = normalizeAccount({}, { initialUsd: payload.settings?.initialUsd ?? 500 });
    }
    if (account) tx.objectStore("account").put(account);

    for (const p of payload.positions || []) {
      const row = p.id ? p : { ...p, id: `sol:${p.mint}`, chain: "sol", address: p.mint };
      tx.objectStore("positions").put(row);
    }
    for (const t of payload.trades || []) {
      const row = t.tokenKey
        ? t
        : { ...t, tokenKey: `sol:${t.mint}`, chain: "sol", address: t.mint };
      tradeRows.push(row);
      tx.objectStore("trades").put(row);
    }

    let pnlRows = payload.tokenPnl || [];
    // 旧备份没有 token_pnl：从卖出成交回填累计
    if ((!pnlRows || !pnlRows.length) && payload.trades?.length) {
      const map = new Map();
      for (const t of payload.trades) {
        if (t.side !== "sell") continue;
        const id = t.tokenKey || `${t.chain}:${t.address}`;
        if (!id) continue;
        const cur = map.get(id) || {
          id,
          chain: t.chain,
          address: t.address,
          symbol: t.symbol || "",
          realizedPnlUsd: 0,
          buyCount: 0,
          sellCount: 0,
          updatedAt: t.ts || Date.now(),
        };
        cur.realizedPnlUsd += Number(t.realizedPnlUsd || 0);
        cur.sellCount += 1;
        cur.symbol = t.symbol || cur.symbol;
        map.set(id, cur);
      }
      for (const t of payload.trades) {
        if (t.side !== "buy") continue;
        const id = t.tokenKey || `${t.chain}:${t.address}`;
        if (!id) continue;
        const cur = map.get(id) || {
          id,
          chain: t.chain,
          address: t.address,
          symbol: t.symbol || "",
          realizedPnlUsd: 0,
          buyCount: 0,
          sellCount: 0,
          updatedAt: t.ts || Date.now(),
        };
        cur.buyCount += 1;
        map.set(id, cur);
      }
      pnlRows = [...map.values()];
    }
    for (const row of pnlRows) tx.objectStore("token_pnl").put(row);

    let dailyRows = payload.dailyPnl || [];
    if ((!dailyRows || !dailyRows.length) && tradeRows.length) {
      const map = new Map();
      for (const t of tradeRows) {
        if (!t?.ts) continue;
        const id = dayKeyFromTs(t.ts);
        const cur = map.get(id) || { id, pnl: 0, buys: 0, sells: 0, updatedAt: 0 };
        if (t.side === "sell") {
          cur.pnl += Number(t.realizedPnlUsd) || 0;
          cur.sells += 1;
        } else if (t.side === "buy") {
          cur.buys += 1;
        }
        cur.updatedAt = Math.max(cur.updatedAt, Number(t.ts) || 0);
        map.set(id, cur);
      }
      dailyRows = [...map.values()];
    }
    for (const row of dailyRows) tx.objectStore("daily_pnl").put(row);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  dailyPnlEnsurePromise = Promise.resolve();
  const settingsPatch = payload.settings
    ? { settings: payload.settings, dailyPnlReady: true }
    : { dailyPnlReady: true };
  await chrome.storage.local.set(settingsPatch);
}
