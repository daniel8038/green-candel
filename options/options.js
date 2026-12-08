function api(type, extra = {}) {
  return chrome.runtime.sendMessage({ type, ...extra });
}

const $ = (id) => document.getElementById(id);

function msg(text, bad = false) {
  const el = $("msg");
  el.textContent = text;
  el.className = "msg" + (bad ? " bad" : "");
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
  msg("");
}

$("reload").onclick = async () => {
  await load();
  await api("BOOK_REFRESH");
  msg("已刷新");
};

$("save").onclick = async () => {
  const initialUsd = Number($("initUsd").value);
  const usd = Number($("setUsd").value);
  const res = await api("SAVE_SETTINGS", {
    patch: { initialUsd, autoPopup: $("auto").checked },
  });
  if (!res?.ok) return msg(res?.error || "保存失败", true);
  if (Number.isFinite(usd)) {
    const a = await api("ADJUST_BALANCE", { balance: usd });
    if (!a?.ok) return msg(a?.error || "余额失败", true);
  }
  await load();
  msg("已保存");
};

$("reset").onclick = async () => {
  const initialUsd = Number($("initUsd").value) || 500;
  if (!confirm(`重置账户？USD=${initialUsd}`)) return;
  await api("SAVE_SETTINGS", { patch: { initialUsd } });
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

load();
