<p align="center">
  <a href="README.md">中文</a> · <b>English</b>
</p>

<p align="center">
  <img src="icons/icon128.png" width="72" height="72" alt="Green Candle GMGN Paper Trade" />
</p>

<h1 align="center">Green Candle · GMGN Paper Trade</h1>

<p align="center">
  <b>In-page USD paper trading</b> on the same GMGN quotes<br/>
  SOL / BSC token pages only · no on-chain txs · no wallet · no private keys
</p>

<p align="center">
  Default bankroll <code>500 USD</code>
  · Buys <code>$25 / $50 / $75 / $100</code>
  · No slippage / no trading fee
  · One open position per token
</p>

---

## Donate (optional)

Free to use. Coffee money is welcome if it helps — **it never unlocks or gates features**.

| Chain | Address |
| --- | --- |
| EVM (ETH / BSC, etc.) | `0x95f9297e1527e2434e7c93666f75ec0a2ca92f85` |
| Solana | `AkgT3U5pfJebJdw7RYGXgNMfVtCQjcoMrNdXTnjJ4kYe` |

---

## Why this exists

Built mainly to **practice**. Live trading makes it easy to chase and break discipline; this desk uses the same GMGN quotes with fake USD so you can drill entries and size without on-chain risk.

Personal tool, nothing more.

---

## Install

1. Open `chrome://extensions` and turn on Developer mode  
2. “Load unpacked” → select this folder `gmgn-paper-trade`  
3. Reload the extension, then hard-refresh GMGN  
4. Open a **token detail page** (URL contains `/token/`) → trade desk on the right; **Positions** entry (“仓”) on the left  

> Trade desk only on token pages. Collapsed: tap the green candle, or `Alt+Shift+G` (token pages only).  
> Open Positions anytime via the left “仓” FAB or the “仓” button on the trade desk title bar; SOL / BSC filter and one-click sell.

**Settings / PnL calendar**: click the extension icon to open; or right-click → Options, or ⚙ on the panel.  
After reset or “Refresh”, open GMGN tabs reload the book automatically; hard-refresh if something still looks stale.

---

## Screenshots

Thumbnails (full size in [`assets/`](assets/)):

| Scene | Preview |
| --- | --- |
| First open on a token page | <img src="assets/init.png" width="280" alt="init" /> |
| After a buy | <img src="assets/buy.png" width="280" alt="buy" /> |
| After selling all | <img src="assets/sell.png" width="280" alt="sell" /> |
| Positions panel | <img src="assets/c.png" width="280" alt="positions" /> |
| Settings gear | <img src="assets/seticon.png" width="280" alt="set icon" /> |
| Options page | <img src="assets/set.png" width="280" alt="settings" /> |
| PnL calendar | <img src="assets/pnl.png" width="280" alt="PnL calendar" /> |

- **init**: flat, ready to buy by USD size  
- **buy**: cost basis + position; must sell before buying again; balance / PnL / % at the bottom  
- **sell**: last sell price kept; cumulative PnL stays; can buy again  
- **c (positions)**: separate float; name / balance / PnL+%; SOL·BSC toggle; click name for GMGN; quick sell  
- **seticon / set**: left — bankroll / balance / auto-expand; reset, refresh, export/import  
- **pnl**: options page PnL calendar; daily realized from sells; current stage only; cleared on reset  

---

## Rules

| Item | Detail |
| --- | --- |
| Bankroll | Default **500 USD**, shared across SOL / BSC |
| Buy sizes | `$25 / $50 / $75 / $100` |
| Add-on buys | **No second buy until flat** (paper money makes stacking size unrealistic) |
| Fills | Instant at GMGN mark; **no slippage, no trading fee**; optional gas / tip |
| PnL | Per-token: realized cumulative + open unrealized; cost / sell price per current round |
| PnL calendar | Options page daily realized; updated O(1) per fill via daily aggregates; **current stage only** |
| Quotes | ≤3s fill; 3–8s wait for a newer quote; >8s reject |

---

## License / notice

Copyright © 2026. All rights reserved.

Personal practice / learning only. **Not affiliated with GMGN**, not endorsed by them. Use and fork for yourself; don’t impersonate the official product or use this for scams.
