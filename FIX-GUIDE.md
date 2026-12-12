# 网页修复手册（给下一个 AI 直接照着改）

平台：`C:\Users\YOGA\AppData\Local\Programs\CreatorPlatform\`（Junction → `D:\CDATA\Programs_CreatorPlatform\`，同一份文件）
主页：`public\index.html`（**单文件**，约 1000 行，全部样式在 `<style>`，全部逻辑在最后 `<script>`）
运行：`http://127.0.0.1:8787` ｜ 守护：`rununm.cmd keep`

---

## 0. 三条铁律（先看，不然会把他东西弄坏）

1. **改前复制备份**：`Copy-Item index.html index.html.bak-<时间>`
2. **不要在 C: 路径备份**——它和 D: 是同一份，看着像两份其实一份
3. **改完必须给网址**：`http://127.0.0.1:8787`，有条件再给 Pages 地址

---

## 1. 页面骨架：改哪一段，怎么定位

单页滚动，7 个 `<section class="view">`：

| 顺序 | id | 标题 | 里面有什么 |
|---|---|---|---|
| 1 | `v-home` | 世界 AI · 主控台 | 输入框、三层卡、四个数字、四张卡、能力表 |
| 2 | `v-world` | 主 AI · 调度可视化 | 问题陈述 + 七步流程图 `.flow` + 内嵌 `superagent.html` |
| 3 | `v-worldhub` | 世界 AI · 汇总 | 一句话 + 四个数字标签 |
| 4 | `v-caps` | 能力市场 | 搜索 + 已验证卡 + 待做卡 + 搜索结果表 + 数据广场(`#v-data`) |
| 5 | `v-connector` | 连接器 | Claude/Codex/豆包 复制说明 |
| 6 | `v-onekey` | One key | base_url + 通道表 + 文本 LLM 表 + 图像视频表(`#v-models`) |
| 7 | `v-matrix` | 算法矩阵 | 复杂度输入 + 排序表 + 七条闸门表 |

**改文案**：直接搜中文字符串，改成新文案，**同时**在最后 `<script>` 的 `I18N` 字典里加一条 `'新中文':'New English'`。
**加一段**：复制一个 `<section class="view" id="v-xxx">…</section>`，再在左栏 `.nav` 里加 `<a data-v="xxx"><i>◇</i>标题</a>`。

---

## 2. 左栏（导航）怎么改

```html
<div class="nav" id="nav">
  <a class="on" data-v="home"><i>⌂</i>主页</a>
  <a data-v="world"><i>◈</i>主 AI · 调度架构</a>
  <a data-v="worldhub"><i>◈</i>世界 AI · 汇总</a>
  <a class="sub" data-v="caps"><i>·</i>能力市场</a>
  <a class="sub" data-v="data"><i>·</i>数据广场</a>
  <a data-v="onekey"><i>⚿</i>One key</a>
  <a data-v="matrix"><i>⊞</i>算法矩阵</a>
</div>
```

- `data-v` 必须等于 section 的 `id` 去掉 `v-`。
- `.sub` 是缩进子项（`padding-left:30px`）。
- **不要**把 `模型` / `工具` 加成子项——用户明确要求删掉过。

---

## 3. 按钮颜色（用户最在意的一条）

现状：主页按钮靠内联 `.btn.primary{background:var(--black)}`，**次级 `.btn` 是白底**；
`public\fix-black.css` 存在但**主页没有引用**（只有 hub/market/connector/keys/all 等 7 个页面引用）。

要全站统一纯黑，改法二选一：

```html
<!-- 在 index.html 的 </head> 前加这一行 -->
<link rel="stylesheet" href="fix-black.css">
```

或者直接改 `<style>` 里的变量：

```css
:root{ --black:#0a0a0a; --black-soft:#efeff0; }
.btn{background:#fff;color:var(--ink2);border:1px solid var(--line2)}
.btn.primary{background:#0a0a0a;color:#fff;border-color:#0a0a0a}
.btn:hover{background:#f5f5f6}
.btn.primary:hover{background:#000}
```

**注意**：引入 `fix-black.css` 会把它所有规则加 `!important`，主次层级会消失，8px 圆角会锁死。**改之前先问用户要哪种**。

---

## 4. 中英切换

```
按钮     左下角 <button id="langBtn">中 / EN</button>（position:fixed;left:16px;bottom:52px）
逻辑     applyLang(lang) → 遍历文本节点，按 I18N 字典替换；同时给 body 加/去 class="lang-en"
配对段   <p class="zh">…</p> <p class="en">…</p>（CSS: body.lang-en .zh{display:none}）
```

**新增文案两步**：
1. 段落用 `.zh` / `.en` 成对写；
2. 或在 `I18N` 字典补一条。

---

## 5. 公告弹窗

```
遮罩   <div class="mask" id="mask">（.mask.on{display:flex;align-items:center;justify-content:center;z-index:9999}）
弹窗   <div class="modal">…</div>（max-height:80vh;overflow:auto）
打开   左下角 #fabNotice 点击 → mask.classList.add('on')
关闭   #mClose / #mOk / 点遮罩
```

公告正文是 `.zh` / `.en` 成对的 14 组段落，改文案要成对改。

---

## 6. 图标

```
文件   public\icon-unm.png（1024×1024，纯黑四角 + 白色弧线）
页面   <span class="mk"><img src="icon-unm.png" alt="未解之谜"></span>
CSS    .brand .mk{width:34px;height:34px;border-radius:9px;overflow:hidden;background:#0a0a0a}
       .brand .mk img{width:152%;height:152%;margin:-26% 0 0 -26%;object-fit:cover}
```

若四角又露白：把原图四角刷黑（从四边泛洪填充 `#0a0a0a`），不要靠 CSS 圆角遮。

---

## 7. 数字从哪来（首页/汇总/三层卡）

```
本地    fetch /api/state          → runs.length（派活）
        fetch /api/memory         → stats.rules（规则）
        fetch /api/papers         → papers.length（论文）
        fetch /api/relay/keys     → models 去重数（模型）、keys.length（通道）
        fetch /api/plugins        → total（工具）

静态    GitHub Pages 连不上后端 → 用写死的 SNAPSHOT：
        {models:87, runs:30, papers:185, rules:40, tools:443, caps:12, channels:9}
```

**不要在 HTML 里留 `–` 或 `0` 当初始值**，用户看到 0 会认为坏了。

---

## 8. 发布到 GitHub（照抄，别改）

```powershell
$dst = "D:\unm\main-ai-push"
Copy-Item "C:\Users\YOGA\AppData\Local\Programs\CreatorPlatform\public\index.html" "$dst\index.html" -Force

# 关键：推送版的路径必须全部相对（Pages 在 /main-ai/ 子目录）
# src="/icon-unm.png"      → src="icon-unm.png"
# src="/superagent.html"   → src="superagent.html"
# '/world.html'            → 'world.html'   （对 9 个页面同样处理）

git -C $dst add -A
git -C $dst commit -m "描述"
git -C $dst -c http.proxy=http://127.0.0.1:7890 -c https.proxy=http://127.0.0.1:7890 `
  push "https://linzho7765-tech:<TOKEN>@github.com/linzho7765-tech/main-ai.git" main
```

**四个坑**

| 坑 | 症状 | 解法 |
|---|---|---|
| 直连 GitHub | `Recv failure: Connection was reset` | 加 `-c http.proxy=http://127.0.0.1:7890` |
| token 只读 | 403 `Resource not accessible` | 令牌要有 `Contents: Read and write` |
| png 被忽略 | 图标 404 | `.gitignore` 加 `!icon-unm.png` |
| 绝对路径 | 内嵌页/图标 404 | 全部改相对路径 |

推送后等 30–60 秒，Pages 才重建完。

---

## 9. 改完怎么验证（六条命令）

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8787/            # 200
curl -s http://127.0.0.1:8787/api/state | head -c 200                      # ok:true
curl -s -X POST http://127.0.0.1:8787/api/gate -H "content-type: application/json" -d "{\"text\":\"   \"}"   # junk:true
curl -s "http://127.0.0.1:8787/api/match?q=渗透&limit=3"                    # results 非空
grep -c 'class="view' public/index.html                                     # 7 段（含 view on）
curl -s -o /dev/null -w "%{http_code}\n" https://linzho7765-tech.github.io/main-ai/   # 200
```

---

## 10. 改坏了怎么退

```powershell
# 页面
Copy-Item "public\index.html.bak-<时间>" "public\index.html" -Force
# 后端
Copy-Item "server.js.bak-20261211-204029" "server.js" -Force
# 整目录
D:\unm\backup-public-20261211-1031-before-overwrite\
```

---

**一句话**：改 `public\index.html` 的对应 `<section>`、加 `I18N` 词条、按钮颜色走 `--black`、发布时把绝对路径改相对、推送走 7890 代理、改完给 `http://127.0.0.1:8787`。
