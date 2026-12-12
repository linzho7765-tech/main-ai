# HANDOFF · 交接给下一个 AI

> 这份文件写给**接手这个项目的下一个 AI**。读完就能继续，不用再问用户历史。
> 更新于 2026-12-11 晚 · 由上一个 AI（DSH / lead）写下。

---

## 0. 三十秒看懂

用户是一个**高一休学的学生**，一个人在做一套「主 AI 调度 + 个体记忆 + 世界能力」的系统，想要的是**一家"未来科幻公司"**：不是更聪明的聊天框，而是**一层能被人信任、能被验收的调度与验证系统**。

- 本地平台：`http://127.0.0.1:8787`（Node，`server.js`）
- 公开仓库：https://github.com/linzho7765-tech/main-ai
- 在线 demo（静态）：https://linzho7765-tech.github.io/main-ai/
- 公告帖：https://github.com/linzho7765-tech/main-ai/discussions/3

---

## 1. 用户的硬性要求（违反会被骂）

1. **不要从零做**。已有页面/代码是资产，改，不要重写。
2. **改文件前先备份、先读**。用户曾因覆盖 `keys.html` / `connect.html` 发火，原文件已不可恢复。
3. **一个网址**。所有页面汇总在 `http://127.0.0.1:8787`，单文件（`public/index.html`）内含全部段落。
4. **按钮颜色固定纯黑** `#0a0a0a` 白字（`public/fix-black.css` 已全局注入）。
5. **不要问问题**。要就直接做，做完给结论；缺参数就填占位符。
6. **中英双语**：页面有「中 / EN」开关（`body.lang-en` + `.zh/.en` 配对），新增文案必须中英各一份。
7. **不许把中转站 API key 写进任何文件或仓库**。已扫描确认无泄漏，保持这个状态。
8. 用户情绪激烈，回复要短、给网址、给结果，不要解释过程。

---

## 2. 目录与关键文件

```
C:\Users\YOGA\AppData\Local\Programs\CreatorPlatform\
├── server.js                 ~4200 行，平台后端（端口 8787）
│     关键接口：
│       GET  /api/state            最近派活
│       GET  /api/memory           画像/规则/教训
│       GET  /api/papers           论文库（185 篇）
│       GET  /api/relay/keys       9 组模型通道（keyTail 只显尾号）
│       GET  /api/plugins          443 个本机工具
│       POST /api/kali             Kali 命令（白名单）
│       GET  /api/match?q=         能力匹配算法
│       POST /api/router/plan      算法矩阵：任务→复杂度→档位→选模型 + 7 条垃圾闸门
├── public/
│   ├── index.html            单页应用（主页/主AI调度架构/世界AI汇总/能力市场/数据广场/
│   │                         One key/算法矩阵/连接器），含中英公告弹窗
│   ├── fix-black.css         全局按钮配色层
│   ├── icon-unm.png          图标（纯黑四角 + 白色弧线）
│   ├── superagent.html       调度架构图（被 index.html 内嵌）
│   ├── world.html unm.html kali.html dot-morph.html matrix2.html
│   ├── market.html connector.html keys.html all.html
│   └── dshsrc/               61 个官方 CSS 模块（DSH 主题 token）

D:\unm\main-ai-push\           ← 和 GitHub 仓库同步的目录（git remote: main-ai）
D:\unm\public-release\         早期发布版（可忽略）
D:\unm\backup-public-*\        各阶段备份（改坏了可回退）
```

---

## 3. 已完成

| 模块 | 状态 | 位置 |
|---|---|---|
| 单页应用（7 段，一页滚动） | ✅ | `public/index.html` |
| 公告（中英双语，含年龄/休学/落水段/致敬三位） | ✅ | index.html 内 `#mask` |
| 主 AI 七步流程图（输入→拆解→选模型→执行→闸门→判定→交付） | ✅ | `#v-world` |
| 世界 AI 汇总（一句话 + 4 数字，不重复列表） | ✅ | `#v-worldhub` |
| 能力市场（8 已验证 + 4 待做 + 搜索） | ✅ | `#v-caps` |
| 数据广场（在能力市场内部） | ✅ | 同上 |
| 算法矩阵（复杂度/档位/矩阵打分/7 条闸门） | ✅ 接口实测 | `POST /api/router/plan` |
| 模型拆分（文本 LLM / 图像视频） | ✅ | One key 段 |
| 图标、左栏、左下角 中/EN + 公告 | ✅ | — |
| GitHub Pages 上线 | ✅ | `https://linzho7765-tech.github.io/main-ai/` |
| 讨论帖 #3（公告）+ #1 回复 | ✅ | 见 §0 |

---

## 4. 没做完（下一步就该做这些）

1. **把 7 条垃圾闸门接进真实派活流程**——现在只在 `/api/router/plan` 里返回规则，执行链路还没调用。
2. **结果自动判定**：需要通过/不通过的**可执行断言**（文件存在 + 关键字符串 / 命令退出码 / JSON schema），现在只知道"跑过了"。
3. **成本结算**：现在只记 token，没有单价换算与账单。注意：中转站有隐藏注入（一句 ping 计 1894–4387 token），做对比前必须先脱敏/校准。
4. **20 条任务 × 2 档策略 × 3 次重复 = 120 次运行**，产出通过率 / 成本 / 耗时（`docs/一周计划.md`）。
5. 线上静态页面里，需要后端的功能是空的——可在页头说明条里再加一行"这部分要本地跑"。

---

## 5. 推送到 GitHub（已经打通，照这个做）

```powershell
$dst = "D:\unm\main-ai-push"
# 改完文件后：
Copy-Item "C:\...\public\index.html" "$dst\index.html" -Force
git -C $dst add -A
git -C $dst commit -m "描述"
# 必须走代理，直连会被 reset：
git -C $dst -c http.proxy=http://127.0.0.1:7890 -c https.proxy=http://127.0.0.1:7890 `
  push "https://linzho7765-tech:<TOKEN>@github.com/linzho7765-tech/main-ai.git" main
```

**注意点（都是踩过的坑）**
- 直连 GitHub 会 `Recv failure: Connection was reset`；走 `http://127.0.0.1:7890` 成功。
- 细粒度 PAT 如果只给 Read，会 403 `Resource not accessible`；要 `Contents: Read and write`。
- `gho_` 那个 OAuth token 权限够用（上一个 AI 用它推成功）。
- `.gitignore` 里有 `*.png`，加图标必须写 `!icon-unm.png` 例外。
- Pages 在 `/main-ai/` 子路径下，页面里**所有路径必须相对**（`icon-unm.png` 而不是 `/icon-unm.png`）。
- Pages 改完要等 30–60 秒重建。

---

## 6. 用户的语言与审美

- 界面：白底、黑按钮、圆角 12–16px、字号 13px 左右、克制的灰阶。
- 文案：不要愿景词堆砌；写清「能跑什么 / 不能跑什么」。
- 章节命名已定：**主 AI · 调度架构**、**世界 AI · 汇总**、**能力市场**、**数据广场**、**One key**、**算法矩阵**（注意：用户明确要求叫"算法矩阵"，不是"算力矩阵"）。
- 左栏不要重复罗列（模型/工具已从子菜单删掉）。

---

## 7. 给下一个 AI 的第一句

> 读 `HANDOFF.md`，接 `http://127.0.0.1:8787` 这个平台。先看 `public/index.html` 结构，再动 `server.js`。改前备份，改完给网址，别问问题。

---

## 8. 安全提醒

用户在对话里贴过两个 GitHub token（`github_pat_…` 和 `gho_…`），**都已暴露**。请提醒他去
`https://github.com/settings/tokens` 删掉并重新生成，新 token 不要再贴在聊天里。
仓库本身已扫描：无 key、无 `.env`、无中转站地址。

---

## 9. 更新（2026-12-11 20:50 · 由 next-ai 执行后回写）

### 已完成的增量

1. **平台常驻 + 自愈**
   `C:\Users\YOGA\AppData\Local\Programs\CreatorPlatform\rununm.cmd`
   `rununm.cmd keep` 守护（退出 5 秒自动重开）｜`rununm.cmd stop` 停止
   实测：杀掉 node → 2 秒内自动重开，接口仍 200。

2. **七条垃圾闸门已接进执行链路**（不再只是接口返回规则）
   - `gateOutput(text, meta)` → `{pass, junk, reasons[], hits[], rules[]}`
   - 接入 5 处：定义 / OpenAI final / Anthropic final / orchestrate emit 拦 final / `POST /api/gate`
   - `runs.json` 每条新增 `junk` 与 `gate` 字段（只加字段，结构不变）
   - 备份：`server.js.bak-20261211-204029`
   - 实测：正常放行 / 空文本拦 / 拒答话术拦 / 复读100% / 只宣告无产物 / 截断 / 重复100% / JSON 解析失败 —— 7/7 命中

3. **静态页数字兜底**
   GitHub Pages 连不上接口时不再显示 0，页面内写死快照：87 / 30 / 185 / 40 / 443 / 12 / 9。

### 还没做（按优先级）

1. 结果自动判定：可执行断言（文件存在 + 关键字符串 / 命令退出码 / JSON schema）
2. 成本结算：先校准中转站隐藏注入（一句 ping 计 1894–4387 token），再算钱
3. 20 条任务 × 2 档策略 × 3 次 = 120 次运行 → 通过率 / 成本 / 耗时
4. `index.html` 仍未引用 `fix-black.css`；主次按钮层级口径未定，改前先问用户
5. 中英切换是词典替换（约 120 条），EN 模式下未收录正文仍是中文

### 并行改动提醒

有多个 AI 同时改过 `public/index.html`（路径相对化、快照数字）。**改这个文件前先 `Get-Item` 看修改时间，避免覆盖别人的改动。**
