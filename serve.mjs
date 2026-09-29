// ============================================================
// serve.mjs —— 极小静态服务器
// 为什么需要它：Chrome 出于 CORS 禁止 file:// 页面加载 ES 模块，
// index.html 里的 <script type="module"> 必须走 http:// 才能跑。
// 两种用法：
//   1) node serve.mjs        → 起服务并打开浏览器（预览模式）
//   2) import { startServer } → 供 render.mjs 复用
// ============================================================

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { exec } from 'node:child_process';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.mjs':  'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.wav':  'audio/wav',
  '.svg':  'image/svg+xml',
};

export function startServer(root, port = 0) {
  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
      // 防目录穿越：解析后必须仍在 root 内
      if (!path.resolve(file).startsWith(path.resolve(root))) {
        res.writeHead(403); res.end(); return;
      }
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

// ---------- 独立运行：起服务 + 打开浏览器 ----------
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const ROOT = import.meta.dirname;
  const { port } = await startServer(ROOT, 5177);
  const url = `http://127.0.0.1:${port}/`;
  console.log(`▸ 预览服务: ${url}  （Ctrl+C 退出）`);
  exec(`start "" "${url}"`, { shell: 'cmd.exe' });
}
