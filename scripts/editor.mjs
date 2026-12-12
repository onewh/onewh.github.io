import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/postcss';
import { root, readContent, saveContent } from './content.mjs';
import { publish } from './publish.mjs';

// Serve an in-memory build on loopback. Nothing from editor/ is a public site route.
const port = Number(process.env.PORTFOLIO_EDITOR_PORT || 4387);
const host = '127.0.0.1:' + port,
  origin = 'http://' + host;
const result = await build({
  root: join(root, 'editor'),
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  resolve: { alias: { '@': root } },
  plugins: [react()],
  css: { postcss: { plugins: [tailwind({ base: root })] } },
  build: { write: false },
});
const assets = new Map();
for (const { output } of [result].flat()) {
  for (const asset of output)
    assets.set(
      '/' + asset.fileName,
      asset.type === 'chunk' ? asset.code : asset.source,
    );
}
for (const f of ['chip.webp', 'chip-small.webp', 'favicon.svg'])
  assets.set('/' + f, await readFile(join(root, 'public', f)));
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  webp: 'image/webp',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
};
let writing = false;
const server = createServer(async (req, res) => {
  const json = (status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
    });
    res.end(JSON.stringify(body));
  };
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; object-src 'none'",
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (
    req.headers.host !== host ||
    (req.headers.origin && req.headers.origin !== origin)
  )
    return json(403, { error: '只允许本机编辑' });
  const path = new URL(req.url, origin).pathname;
  if (req.method === 'GET') {
    if (path === '/api/content') {
      try {
        const { content, revision } = await readContent();
        return json(200, { content, revision });
      } catch {
        return json(500, { error: '无法读取本地资料' });
      }
    }
    const name = path === '/' || path === '/preview' ? '/index.html' : path;
    if (!assets.has(name)) return json(404, { error: '未找到' });
    res.setHeader(
      'Content-Type',
      types[name.split('.').pop()] || 'application/octet-stream',
    );
    return res.end(assets.get(name));
  }
  if (
    req.method !== 'POST' ||
    !['/api/save', '/api/publish'].includes(path) ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json' ||
    req.headers['x-portfolio-editor'] !== '1'
  )
    return json(403, { error: '请求被拒绝' });
  if (writing) return json(409, { error: '正在保存或发布，请稍后再试。' });
  writing = true;
  try {
    let body = '';
    req.setEncoding('utf8');
    for await (const part of req) {
      body += part;
      if (body.length > 1500000) throw new Error('资料过大');
    }
    const data = JSON.parse(body);
    if (path === '/api/save') {
      const { revision } = await saveContent(data);
      return json(200, { revision });
    }
    if (data.revision !== (await readContent()).revision)
      throw new Error('资料已变更，请重新保存。');
    return json(200, await publish(data.revision));
  } catch (error) {
    const err = error.code
      ? '保存或发布失败，请检查终端日志和 GitHub 连接。可在恢复后重试。'
      : error.message;
    if (error.code) console.error(error.message);
    return json(400, { error: err });
  } finally {
    writing = false;
  }
});
function openEditor() {
  if (process.argv.includes('--open') && process.platform === 'darwin')
    execFile('open', [origin]);
}
server.on('error', async (error) => {
  if (error.code === 'EADDRINUSE') {
    const result = await fetch(origin + '/api/content')
      .then((r) => r.json())
      .catch(() => null);
    if (result?.revision && result.content?.zh?.home) {
      console.log('编辑器已运行', origin);
      openEditor();
      return;
    }
  }
  console.error('启动失败', error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log('本机内容编辑器', origin);
  openEditor();
});
