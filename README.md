# GMGN 练习盘

嵌在 GMGN 页面里的模拟买卖。**U 本位**：统一 USD 余额，按 GMGN 美元价成交与算利润。可在 SOL / BSC 代币页练习。

## 安装

1. 打开 `chrome://extensions`，开启开发者模式。
2. 加载已解压的扩展，选择本目录 `gmgn-paper-trade`。
3. 重新加载扩展后，硬刷新 GMGN 页面。
4. 进入代币页，右侧出现练习盘。绿键按 **USD** 买入，红键按百分比卖出。

收起后点「练」，或点扩展图标，或按 `Alt+Shift+G`。

练习资金、导入导出、重置：右键扩展图标 →「选项」，或页内面板点 ⚙。

## 架构

- `content/inject-main.js`（MAIN world）：拦截 fetch / XHR / WebSocket
- `content/bridge.js` + `content/main.js`：页内 UI
- `background/service-worker.js` + `lib/engine.js` + `lib/db.js`：U 本位记账（IndexedDB `gmgn_paper`）

## 规则

- 默认本金 **500 USD**，SOL/BSC 共用。
- 买入档默认 `$25 / $50 / $75 / $100`。
- 总手续费 5%（扣 USD）。滑点 / Gas / 小费按 P1–P3。
- 利润按代币聚合：`token_pnl` 累计已实现 + 当前持仓未实现；成本/卖出价仍按当前轮。
- 行情 ≤3s 直接成交；3–8s 等新价；>8s 拒单。

不上链，不连钱包。

## 验收

见 [docs/QA.md](docs/QA.md)。纯函数冒烟：

```bash
node scripts/smoke.mjs
```
