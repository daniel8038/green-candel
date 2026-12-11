function api(type, extra = {}) {
  return chrome.runtime.sendMessage({ type, ...extra });
}

const $ = (id) => document.getElementById(id);

/** @type {Map<string, {pnl:number, sells:number, buys:number}>} */
let dayMap = new Map();
/** @type {{y:number,m:number}} */
let view = { y: new Date().getFullYear(), m: new Date().getMonth() };
/** @type {string|null} */
let selectedDay = null;

function msg(text, bad = false) {
  const el = $("msg");
  el.textContent = text;
  el.className = "msg" + (bad ? " bad" : "");
}

function dayKey(ts) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fmtUsd(n, signed = false) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  const body =
    abs >= 1000 ? abs.toFixed(2) : abs >= 1 ? abs.toFixed(2) : abs.toFixed(4);
  if (!signed) return `$${body}`;
  if (n > 0) return `+$${body}`;
  if (n < 0) return `-$${body}`;
  return `$${body}`;
}

function fmtShort(n) {
  if (!Number.isFinite(n) || n === 0) return "0";
  const abs = Math.abs(n);
  let body;
  if (abs >= 1000) body = `${(abs / 1000).toFixed(1)}k`;
  else if (abs >= 100) body = abs.toFixed(0);
  else if (abs >= 1) body = abs.toFixed(1);
  else body = abs.toFixed(2);
  return `${n > 0 ? "+" : n < 0 ? "-" : ""}${body}`;
}

function buildDayMap(trades) {
  /** @type {Map<string, {pnl:number, sells:number, buys:number}>} */
  const map = new Map();
  for (const t of trades || []) {
    if (!t?.ts) continue;
    const key = dayKey(t.ts);
    const row = map.get(key) || { pnl: 0, sells: 0, buys: 0 };
    if (t.side === "sell") {
      row.pnl += Number(t.realizedPnlUsd) || 0;
      row.sells += 1;
    } else if (t.side === "buy") {
      row.buys += 1;
    }
    map.set(key, row);
  }
  return map;
}

function level(absPnl, maxAbs) {
  if (!(maxAbs > 0) || !(absPnl > 0)) return "l1";
  const r = absPnl / maxAbs;
  if (r >= 0.66) return "l3";
  if (r >= 0.33) return "l2";
  return "l1";
}

function monthBounds(y, m) {
  return {
    start: new Date(y, m, 1),
    end: new Date(y, m + 1, 0),
  };
}

function canGoNext() {
  const now = new Date();
  return view.y < now.getFullYear() || (view.y === now.getFullYear() && view.m < now.getMonth());
}

function shiftMonth(delta) {
  const d = new Date(view.y, view.m + delta, 1);
  view = { y: d.getFullYear(), m: d.getMonth() };
  selectedDay = null;
  renderCalendar();
}

function renderCalendar() {
  const { start, end } = monthBounds(view.y, view.m);
  $("calTitle").textContent = `${view.y}年${view.m + 1}月`;
  $("calNext").disabled = !canGoNext();

  let monthPnl = 0;
  let winDays = 0;
  let loseDays = 0;
  let maxAbs = 0;
  for (let day = 1; day <= end.getDate(); day++) {
    const key = dayKey(new Date(view.y, view.m, day).getTime());
    const row = dayMap.get(key);
    if (!row || row.sells <= 0) continue;
    monthPnl += row.pnl;
    if (row.pnl > 0) winDays += 1;
    else if (row.pnl < 0) loseDays += 1;
    maxAbs = Math.max(maxAbs, Math.abs(row.pnl));
  }

  const monthEl = $("calMonthPnl");
  monthEl.textContent = fmtUsd(monthPnl, true);
  monthEl.className = "v" + (monthPnl > 0 ? " up" : monthPnl < 0 ? " down" : "");
  $("calWinDays").textContent = String(winDays);
  $("calLoseDays").textContent = String(loseDays);

  const todayKey = dayKey(Date.now());
  const grid = $("calGrid");
  grid.innerHTML = "";

  const lead = start.getDay();
  for (let i = 0; i < lead; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day empty";
    empty.setAttribute("aria-hidden", "true");
    grid.appendChild(empty);
  }

  for (let day = 1; day <= end.getDate(); day++) {
    const key = `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const row = dayMap.get(key);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-day";
    cell.dataset.day = key;

    const dEl = document.createElement("div");
    dEl.className = "d";
    dEl.textContent = String(day);
    cell.appendChild(dEl);

    const pEl = document.createElement("div");
    pEl.className = "p";
    pEl.textContent = "\u00a0";
    cell.appendChild(pEl);

    if (key === todayKey) cell.classList.add("today");
    if (key === selectedDay) cell.classList.add("on");

    if (row && (row.sells > 0 || row.buys > 0)) {
      cell.classList.add("has");
      if (row.sells > 0) {
        pEl.textContent = fmtShort(row.pnl);
        if (row.pnl > 0) cell.classList.add("up", level(Math.abs(row.pnl), maxAbs));
        else if (row.pnl < 0) cell.classList.add("down", level(Math.abs(row.pnl), maxAbs));
        else cell.classList.add("flat");
      } else {
        pEl.textContent = "买";
        cell.classList.add("flat");
      }
      cell.title =
        row.sells > 0
          ? `${key} 已实现 ${fmtUsd(row.pnl, true)} · 卖${row.sells} 买${row.buys}`
          : `${key} 买入 ${row.buys} 笔`;
    } else {
      cell.title = key;
    }

    cell.onclick = () => {
      selectedDay = key;
      renderCalendar();
    };
    grid.appendChild(cell);
  }

  if (selectedDay) showDayDetail(selectedDay);
  else $("calDetail").textContent = "点选日期查看当日明细";
}

function showDayDetail(key) {
  const row = dayMap.get(key);
  const el = $("calDetail");
  if (!row || (row.sells <= 0 && row.buys <= 0)) {
    el.innerHTML = `<strong>${key}</strong>&nbsp;&nbsp;无成交`;
    return;
  }
  if (row.sells <= 0) {
    el.innerHTML = `<strong>${key}</strong>&nbsp;&nbsp;买入 ${row.buys} 笔 · 尚无卖出已实现`;
    return;
  }
  const cls = row.pnl > 0 ? "up" : row.pnl < 0 ? "down" : "";
  el.innerHTML = `<strong>${key}</strong>&nbsp;&nbsp;<span class="mono ${cls}">${fmtUsd(row.pnl, true)}</span>&nbsp;&nbsp;卖 ${row.sells} · 买 ${row.buys}`;
}

async function load() {
  const snap = await api("GET_SNAPSHOT");
  if (!snap?.ok) {
    msg(snap?.error || "加载失败", true);
    return;
  }
  const s = snap.settings || {};
  const bal = snap.account?.balances || {};
  $("initUsd").value = s.initialUsd ?? 500;
  $("setUsd").value = bal.usd ?? 0;
  $("auto").checked = s.autoPopup !== false;
  dayMap = buildDayMap(snap.trades || []);
  renderCalendar();
  msg("");
}

async function persistForm({ adjustBalance = true } = {}) {
  const initialUsd = Number($("initUsd").value);
  const usd = Number($("setUsd").value);
  const res = await api("SAVE_SETTINGS", {
    patch: {
      initialUsd: Number.isFinite(initialUsd) ? initialUsd : 500,
      autoPopup: $("auto").checked,
    },
  });
  if (!res?.ok) return res;
  if (adjustBalance && Number.isFinite(usd)) {
    return api("ADJUST_BALANCE", { balance: usd });
  }
  return res;
}

$("reload").onclick = async () => {
  await load();
  await api("BOOK_REFRESH");
  msg("已刷新");
};

$("auto").onchange = async () => {
  const res = await persistForm({ adjustBalance: false });
  if (!res?.ok) return msg(res?.error || "保存失败", true);
  msg("已更新");
};

$("setUsd").onchange = async () => {
  const res = await persistForm();
  if (!res?.ok) return msg(res?.error || "余额失败", true);
  await load();
  msg("余额已更新");
};

$("initUsd").onchange = async () => {
  const res = await persistForm({ adjustBalance: false });
  if (!res?.ok) return msg(res?.error || "保存失败", true);
  msg("重置本金已更新");
};

$("reset").onclick = async () => {
  const initialUsd = Number($("initUsd").value) || 500;
  if (!confirm(`重置账户？USD=${initialUsd}`)) return;
  await api("SAVE_SETTINGS", {
    patch: { initialUsd, autoPopup: $("auto").checked },
  });
  const res = await api("RESET", { settings: { initialUsd } });
  if (!res?.ok) return msg(res?.error || "重置失败", true);
  await load();
  msg("已重置");
};

$("exp").onclick = async () => {
  const res = await api("EXPORT");
  if (!res?.ok) return msg(res?.error || "导出失败", true);
  const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "gmgn-paper.json";
  a.click();
  URL.revokeObjectURL(url);
  msg("已导出");
};

$("imp").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const res = await api("IMPORT", { payload: JSON.parse(await file.text()) });
    if (!res?.ok) throw new Error(res.error || "import_failed");
    await load();
    msg("已导入");
  } catch (err) {
    msg(String(err.message || err), true);
  }
  e.target.value = "";
};

$("calPrev").onclick = () => shiftMonth(-1);
$("calNext").onclick = () => shiftMonth(1);

load();
