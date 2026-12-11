/**
 * 未解之谜 · demo 服务器（零依赖）
 *
 * 只做两件事：
 *   1. 把 demo/ 下的页面用 HTTP 发出去
 *   2. 给页面要用的 /api/* 提供演示数据（不连真实模型，不跑真实任务）
 *
 * 这样任何人 clone 下来 `node demo-server.js` 就能看到界面，
 * 不需要我的密钥、不需要 Kali、不需要我的仓库结构。
 *
 * 想接真后端：把 REAL_API 指向你自己的服务即可（见文件底部说明）。
 */
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const PORT = Number(process.env.PORT || 8788)
const ROOT = __dirname
const DEMO = path.join(ROOT, 'demo')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
}

/** 演示数据：这些数字是固定的，不是真实运行结果。 */
const DEMO_STATE = {
  memory: {
    memory: {
      profile: '（演示数据）一个人做 AI，关注成本与可验证性。',
      coreMemory: {
        must: ['先跑通，再谈架构', '任何结论要有复现步骤'],
        never: ['不要把未完成的界面说成已完成', '不要把密钥提交进仓库'],
      },
      lessons: [{ text: '一次性把大文档交给 Agent，产出不可用' }],
      stats: { sourceMessages: 11, rules: 40, lessons: 5 },
    },
  },
  papers: { papers: Array.from({ length: 12 }, (_, i) => ({ id: 'demo-' + i, title: '演示论文 ' + (i + 1), layers: ['demo'], published: '2026-01-01' })) },
  runs: { runs: Array.from({ length: 30 }, (_, i) => ({ id: 'demo-run-' + i, at: '2026-01-01T00:00:00Z' })) },
  keys: {
    keys: [{ id: 'demo', name: '（演示）文本通道', baseUrl: 'https://example.invalid', model: 'demo-model', models: ['demo-a', 'demo-b', 'demo-c'] }],
  },
  rsi: { params: { version: 2 }, loops: Array.from({ length: 20 }, () => ({ at: '2026-01-01T00:00:00Z', applied: false, successRate: 0 })), nextInMs: 600000 },
  thinking: { files: [{ file: 'demo-chain.md' }] },
}

function json(res, code, body) {
  const text = JSON.stringify(body)
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(text) })
  res.end(text)
}

/** 演示用的 SSE：把一次假的执行过程流式发出去，让界面看起来在动。 */
function demoRun(res) {
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache',
    connection: 'keep-alive',
  })
  const send = (obj) => res.write('data: ' + JSON.stringify(obj) + '\n\n')
  const steps = [
    { type: 'layer', layer: '个体', detail: '（演示）记忆已注入：11 条原话 / 40 条规则' },
    { type: 'layer', layer: '世界', detail: '（演示）检索：外网 3 条 / 本地 2 条' },
    { type: 'layer', layer: '主', detail: '（演示）拆成 2 个执行单元' },
    { type: 'worker_tool', name: 'fs_write' },
    { type: 'worker_tool', name: 'fs_read' },
    { type: 'evidence', tools: ['fs_write', 'fs_read'], files: ['demo-output.txt'] },
    { type: 'final', text: '（演示输出）这是 demo 服务器生成的固定结果，不是真实模型回答。\n\n要看真实执行，请接你自己的后端。' },
  ]
  let i = 0
  const timer = setInterval(() => {
    if (i >= steps.length) {
      clearInterval(timer)
      res.end()
      return
    }
    send(steps[i++])
  }, 420)
  res.on('close', () => clearInterval(timer))
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  const route = url.pathname

  if (route === '/api/agent/run' && req.method === 'POST') {
    req.resume()
    demoRun(res)
    return
  }
  if (route === '/api/memory') return json(res, 200, DEMO_STATE.memory)
  if (route === '/api/papers') return json(res, 200, DEMO_STATE.papers)
  if (route === '/api/papers/scan') return json(res, 200, { ok: true, found: 0, total: 12 })
  if (route === '/api/state') return json(res, 200, DEMO_STATE.runs)
  if (route === '/api/relay/keys') return json(res, 200, DEMO_STATE.keys)
  if (route === '/api/rsi/status') return json(res, 200, DEMO_STATE.rsi)
  if (route === '/api/rsi/selfloop') return json(res, 200, { applied: false, rate: 0, log: ['（演示）没有真实闭环'] })
  if (route === '/api/thinking/list') return json(res, 200, DEMO_STATE.thinking)
  if (route === '/api/kali') return json(res, 200, { ok: true, code: 0, ms: 1, cmd: '（演示）', out: '演示模式不会真的执行命令。\n', err: '' })
  if (route === '/api/kali/runs') return json(res, 200, { ok: true, runs: [] })
  if (route === '/api/threads') return json(res, 200, { threads: [] })
  if (route.startsWith('/api/')) return json(res, 404, { error: 'demo server: 未实现的接口', path: route })

  // 静态
  let file = route === '/' ? '/world.html' : route
  const full = path.join(DEMO, path.normalize(file).replace(/^([/\\])+/, ''))
  if (!full.startsWith(DEMO)) {
    json(res, 403, { error: 'forbidden' })
    return
  }
  fs.readFile(full, (error, buffer) => {
    if (error) {
      json(res, 404, { error: 'not found', path: file })
      return
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' })
    res.end(buffer)
  })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log('')
  console.log('  未解之谜 · demo（数据是固定的演示数据）')
  console.log('  http://127.0.0.1:' + PORT + '/')
  console.log('  页面：/world.html  /kali.html  /unm.html  /dot-morph.html')
  console.log('')
  console.log('  接真后端：设置环境变量 REAL_API 后改 handler（见 README「接自己的后端」）')
  console.log('')
})

/**
 * 接自己的后端（可选）：
 *   把上面各 /api/* 的分支改成代理到你自己的服务：
 *
 *   const REAL = process.env.REAL_API; // 例如 http://127.0.0.1:8787
 *   if (route.startsWith('/api/') && REAL) {
 *     const upstream = await fetch(REAL + req.url, { method: req.method, headers: req.headers, body: ... })
 *     ...回传
 *   }
 */
