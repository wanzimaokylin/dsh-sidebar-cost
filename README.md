# dsh-sidebar-cost

Show the estimated cost of every session right next to its row in the DeepSeek Harness sidebar, so you can tell at a glance which conversations are expensive.

在 DeepSeek Harness 侧栏的每个会话行右侧显示该会话的累计消耗金额，一眼看出哪个对话在花钱。

```
┌────────────────────────────┐
│ 重构登录模块            ¥0.82 │
│ 每日抖音值守            ¥3.40 │
│ 插件市场调研            ¥0.11 │
└────────────────────────────┘
```

## What it does / 做什么

- Reads the `tokenUsage` projection that `@deepseek-ai/dsh-token-meter` already keeps for every session — no extra recording, no network calls, no model usage.
- Renders a compact `¥x.xx` badge in the `sidebar.session.row.trailing` slot of each session row.
- Hover the badge to see the four token buckets behind the number.
- Sessions with no usage yet show nothing, so blank rows stay clean.

- 读取 `@deepseek-ai/dsh-token-meter` 本就为每个会话维护的 `tokenUsage` 投影，不额外记录、不发网络请求、不消耗模型。
- 在会话行的 `sidebar.session.row.trailing` 插槽渲染一个紧凑的 `¥x.xx` 徽标。
- 悬停可看到四项 token 明细。
- 尚无用量的会话不渲染，空行保持干净。

## How the number is computed / 金额怎么算

DSH does not bill or record money — it records tokens. The badge multiplies the session's cumulative token buckets by the DeepSeek public list price for `deepseek-flash` (CNY per million tokens):

| bucket | 元 / 1M tokens |
| --- | --- |
| uncached input | 1 |
| cache-hit input | 0.02 |
| cache write | 1 |
| output | 4 |

These are the **off-peak** prices. DeepSeek doubles them during peak hours (Beijing time, weekdays 09:00–12:00 and 14:00–18:00), so a session run entirely at peak cost about twice what the badge shows. The badge is a fast estimator, not an invoice.

DSH 本身不记账，只记 token。徽标把会话累计的四个 token 桶乘以 `deepseek-flash` 的公开价目（人民币 / 百万 token）。上表是**谷时**价；峰时（北京时间工作日 9:00–12:00 与 14:00–18:00）贵一倍，因此全程在峰时跑的会话，实际花费约为徽标显示的两倍。这是快速估算，不是账单。

## Install / 安装

Through the market: search `dsh-sidebar-cost` and install.

Manually:

```sh
dsh plugin add dsh-sidebar-cost
```

Or from a checkout of this repo, add it to your profile's `package.json` and `dsh.profile.bundles`, then restart or let the HMR reconciler pick it up.

通过市场搜索 `dsh-sidebar-cost` 安装；或手动 `dsh plugin add dsh-sidebar-cost`；或从本仓库检出后加进 profile 的 `package.json` 与 `dsh.profile.bundles`。

## Compatibility / 兼容性

- DeepSeek Harness 0.2.x (web GUI). Needs the `sidebar.session.row.trailing` slot, which `@deepseek-ai/dsh-client-ui-workspace` declares.
- If the slot or the `useSessions` hook is missing, the component renders nothing instead of throwing.
- 需要 `@deepseek-ai/dsh-client-ui-workspace` 提供的 `sidebar.session.row.trailing` 插槽。缺失时静默不渲染，不会报错。

## Layout / 文件

| file | what |
| --- | --- |
| `index.js` | Host half — intentionally empty; there is nothing to install on the Host. |
| `client.js` | Client half — the slot registration and the badge component. |
| `cordis.patch.yml` | Bundle patch that inserts the entry. |

## License

MIT
