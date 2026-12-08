const DB_NAME = "gmgn_paper";
const DB_VERSION = 3;

/** @type {IDBDatabase|null} */
let dbPromiseCache = null;

export function openDb() {
  if (dbPromiseCache) return Promise.resolve(dbPromiseCache);

  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      const oldVersion = event.oldVersion || 0;

      // v2: multi-chain position keys; v3: USD-only account (rebuild account)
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
    const tx = db.transaction(["account", "positions", "trades"], "readwrite");
    tx.objectStore("account").put(account);
    tx.objectStore("positions").clear();
    tx.objectStore("trades").clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return account;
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

export async function exportAll() {
  const [account, positions, trades, settingsBag] = await Promise.all([
    getAccount(),
    getAllPositions(),
    listTrades({ limit: 5000 }),
    chrome.storage.local.get(["settings"]),
  ]);
  return {
    version: 3,
    exportedAt: Date.now(),
    account,
    positions,
    trades,
    settings: settingsBag.settings || null,
  };
}

export async function importAll(payload) {
  if (!payload || ![1, 2, 3].includes(payload.version)) {
    throw new Error("invalid_backup");
  }
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(["account", "positions", "trades"], "readwrite");
    tx.objectStore("account").clear();
    tx.objectStore("positions").clear();
    tx.objectStore("trades").clear();

    let account = payload.account;
    if (account && (account.balances?.usd == null || payload.version < 3)) {
      account = normalizeAccount(
        {},
        { initialUsd: payload.settings?.initialUsd ?? 500 }
      );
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
      tx.objectStore("trades").put(row);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (payload.settings) await chrome.storage.local.set({ settings: payload.settings });
}
