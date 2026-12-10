/**
 * Isolated-world bridge: MAIN postMessage → window CustomEvent for UI.
 */
(() => {
  if (window.__GMGN_PAPER_BRIDGE__) return;
  window.__GMGN_PAPER_BRIDGE__ = true;

  let hookOk = false;
  let lastQuote = null;

  window.addEventListener("message", (ev) => {
    if (ev.source !== window) return;
    const data = ev.data;
    if (!data || data.source !== "gmgn-paper") return;

    if (data.type === "HOOK_STATUS") {
      hookOk = !!data.payload?.ok;
      window.dispatchEvent(
        new CustomEvent("gmgn-paper-hook", { detail: { ok: hookOk, at: data.payload?.at || Date.now() } })
      );
      return;
    }

    if (data.type === "QUOTE" && data.payload) {
      lastQuote = data.payload;
      window.dispatchEvent(new CustomEvent("gmgn-paper-quote", { detail: data.payload }));
    }
  });

  window.gmgnPaperBridge = {
    getLastQuote: () => lastQuote,
    isHookOk: () => hookOk,
    requestRefresh: () => {
      window.postMessage({ source: "gmgn-paper", type: "REFRESH" }, "*");
    },
    watchQuotes: (byChain) => {
      window.postMessage(
        { source: "gmgn-paper", type: "WATCH_QUOTES", payload: { byChain } },
        "*"
      );
    },
    pullQuotes: (chain, addresses) => {
      window.postMessage(
        {
          source: "gmgn-paper",
          type: "PULL_QUOTES",
          payload: { chain, addresses },
        },
        "*"
      );
    },
  };

  // Ask MAIN hook to announce itself if already running
  window.postMessage({ source: "gmgn-paper", type: "REFRESH" }, "*");
})();
