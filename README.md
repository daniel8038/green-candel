<p align="center">
  <b>中文</b> · <a href="README_EN.md">English</a>
</p>

<p align="center">
  <img src="icons/icon128.png" width="72" height="72" alt="绿蜡烛 GMGN模拟交易" />
</p>

<h1 align="center">绿蜡烛 GMGN模拟交易</h1>

<p align="center">
  <b>页内 U 本位模拟盘</b> · 跟 GMGN 同一套行情练买卖<br/>
  仅 SOL / BSC 代币详情页 · 不上链 · 不连钱包 · 不碰私钥
</p>

<p align="center">
  默认本金 <code>500 USD</code>
  · 买入 <code>$25 / $50 / $75 / $100</code>
  · 无滑点 / 无交易手续费
  · 持仓未清不可再买
</p>

---

## 捐赠（自愿）

练盘免费用。若觉得有用，请杯咖啡即可——**不影响任何功能**。

| 链 | 地址 |
| --- | --- |
| EVM（ETH / BSC 等） | `0x95f9297e1527e2434e7c93666f75ec0a2ca92f85` |
| Solana | `AkgT3U5pfJebJdw7RYGXgNMfVtCQjcoMrNdXTnjJ4kYe` |

---

## 为什么做这个

主要是用来**练**。实盘里手贱、追涨、没纪律很容易亏；用这个练习盘盯同一套 GMGN 行情，把买卖点和仓位习惯练熟一点，真金白银少犯一点蠢。

不上链、花假 U，个人刚需。

---

## 安装

1. 打开 `chrome://extensions`，开启开发者模式  
2. 「加载已解压的扩展程序」→ 选本目录 `gmgn-paper-trade`  
3. 重新加载扩展后，硬刷新 GMGN  
4. 进入 **代币详情页**（URL 含 `/token/`）→ 右侧出现练习盘  

> 首页、榜单等其它页不显示。收起后点绿蜡烛，或扩展图标，或 `Alt+Shift+G`（仅代币页）。

配置 / 导入导出 / 重置：右键扩展图标 →「选项」，或面板 ⚙。  
保存、重置或点「刷新」后会自动通知已打开的 GMGN 页重拉账本；仍异常就再硬刷一次。

---

## 界面示意

截图缩略预览（原图在 [`assets/`](assets/)）：

| 场景 | 预览 |
| --- | --- |
| 首次进入代币页 | <img src="assets/init.png" width="280" alt="首次进入" /> |
| 买入后 | <img src="assets/buy.png" width="280" alt="买入后" /> |
| 全部卖出后 | <img src="assets/sell.png" width="280" alt="全部卖出" /> |
| 点设置 ⚙ | <img src="assets/seticon.png" width="280" alt="设置入口" /> |
| 配置页 | <img src="assets/set.png" width="280" alt="配置页" /> |

- **init**：无持仓，可直接按 USD 档买入  
- **buy**：写入成本价与持仓；提示须先卖再买；底部有余额 / 利润 / 涨跌  
- **sell**：清仓后保留最近卖出价；累计利润仍在；可再买  
- **seticon / set**：改本金、自动展开、导出导入、保存刷新、重置账户  

---

## 规则速览

| 项 | 说明 |
| --- | --- |
| 本金 | 默认 **500 USD**，SOL / BSC 共用 |
| 买入档 | `$25 / $50 / $75 / $100` |
| 加仓 | **持仓未清前不可再买**（模拟不花真钱，乱加仓会偏离真实风险） |
| 成交 | 按 GMGN 现价即时成交；**无滑点、无交易手续费**；Gas / 小费可选 |
| 利润 | 按代币聚合：累计已实现 + 当前未实现；成本 / 卖出价按当前轮 |
| 行情 | ≤3s 直接成交；3–8s 等新价；>8s 拒单 |

---

## 版权

Copyright © 2026 个人作品。保留所有权利。

本扩展仅供个人练习交易与学习，**与 GMGN 官方无关**，未获其背书。可自用、改代码练手；未经许可请勿冒充官方或用于欺诈引流。
