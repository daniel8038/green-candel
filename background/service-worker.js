import {
  posKey,
  getPortfolioSnapshot,
  buyToken,
  sellToken,
  sellBreakeven,
  loadSettings,
  saveSettings,
  hardReset,
  adjustBalance,
} from "../lib/engine.js";
import { exportAll, importAll, getPosition } from "../lib/db.js";
import { MSG } from "../lib/messages.js";

const CONTENT_ISOLATED = [
  "content/bridge.js",
  "content/main.js",
  "content/positions.js",
];
const CONTENT_MAIN = ["content/inject-main.js"];

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["settings"], (res) => {
    if (!res.settings) {
      chrome.storage.local.set({
        settings: {
          settingsSchema: 3,
          initialUsd: 500,
          autoPopup: true,
          buyProfile: "P1",
          sellProfile: "P1",
        },
      });
    }
  });
});

function isGmgn(url) {
  return !!url && /^https:\/\/(www\.)?gmgn\.ai\//.test(url);
}

async function ensureContent(tabId) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: CONTENT_MAIN,
    world: "MAIN",
  });
  await chrome.scripting.executeScript({
    target: { tabId },
    files: CONTENT_ISOLATED,
  });
}

async function showPanel(tab) {
  if (!tab?.id || !isGmgn(tab.url)) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: MSG.PANEL_SHOW });
    if (res?.ok) return;
  } catch {
    /* inject below */
  }
  await ensureContent(tab.id);
  await chrome.tabs.sendMessage(tab.id, { type: MSG.PANEL_SHOW }).catch(() => {});
}

async function notifyGmgnTabs(message) {
  const tabs = await chrome.tabs.query({
    url: ["https://gmgn.ai/*", "https://www.gmgn.ai/*"],
  });
  await Promise.all(
    tabs.map((tab) =>
      tab.id
        ? chrome.tabs.sendMessage(tab.id, message).catch(() => {})
        : Promise.resolve(),
    ),
  );
}

chrome.action.onClicked.addListener((tab) => {
  showPanel(tab);
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "open-paper-trade") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !isGmgn(tab.url)) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: MSG.PANEL_TOGGLE });
    if (res?.ok) return;
  } catch {
    /* inject then show */
  }
  await ensureContent(tab.id);
  await chrome.tabs.sendMessage(tab.id, { type: MSG.PANEL_SHOW }).catch(() => {});
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      if (msg?.type === MSG.OPEN_OPTIONS) {
        await chrome.runtime.openOptionsPage();
        sendResponse({ ok: true });
        return;
      }
      if (msg?.type === MSG.GET_SNAPSHOT) {
        const key = msg.chain && msg.address ? posKey(msg.chain, msg.address) : undefined;
        const snap = await getPortfolioSnapshot(key);
        const position = key ? await getPosition(key) : null;
        sendResponse({ ok: true, ...snap, position });
        return;
      }
      if (msg?.type === MSG.BUY) {
        sendResponse({ ok: true, result: await buyToken(msg.params) });
        return;
      }
      if (msg?.type === MSG.SELL) {
        sendResponse({ ok: true, result: await sellToken(msg.params) });
        return;
      }
      if (msg?.type === MSG.BREAKEVEN) {
        sendResponse({ ok: true, result: await sellBreakeven(msg.params) });
        return;
      }
      if (msg?.type === MSG.ADJUST_BALANCE) {
        const account = await adjustBalance(Number(msg.balance));
        await notifyGmgnTabs({ type: MSG.BOOK_REFRESH });
        sendResponse({ ok: true, account });
        return;
      }
      if (msg?.type === MSG.LOAD_SETTINGS) {
        sendResponse({ ok: true, settings: await loadSettings() });
        return;
      }
      if (msg?.type === MSG.SAVE_SETTINGS) {
        const settings = await saveSettings(msg.patch || {});
        await notifyGmgnTabs({ type: MSG.BOOK_REFRESH });
        sendResponse({ ok: true, settings });
        return;
      }
      if (msg?.type === MSG.RESET) {
        await hardReset(msg.settings);
        await notifyGmgnTabs({ type: MSG.BOOK_REFRESH });
        sendResponse({ ok: true });
        return;
      }
      if (msg?.type === MSG.EXPORT) {
        sendResponse({ ok: true, data: await exportAll() });
        return;
      }
      if (msg?.type === MSG.IMPORT) {
        await importAll(msg.payload);
        await notifyGmgnTabs({ type: MSG.BOOK_REFRESH });
        sendResponse({ ok: true });
        return;
      }
      if (msg?.type === MSG.BOOK_REFRESH) {
        await notifyGmgnTabs({ type: MSG.BOOK_REFRESH });
        sendResponse({ ok: true });
        return;
      }
      sendResponse({ ok: false, error: "unknown_message" });
    } catch (err) {
      sendResponse({ ok: false, error: String(err?.message || err) });
    }
  })();
  return true;
});
