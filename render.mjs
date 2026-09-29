// ============================================================
// render.mjs —— 批量渲染管线（v2：并行工作队列 + 断点续渲 + 接触表）
//   node render.mjs [--film vibe|dino|horror|cosmos]
//   node render.mjs --film dino --frames=120:360 --workers=4   区间渲染（已有帧自动跳过，断点续渲）
//   node render.mjs --film dino --sheet=1.0,2.5,4.0 --out=sheet.jpg  多时刻接触表（质检，打印 ms/帧）
//   node render.mjs --film dino --stills=1.0,4.0               全分辨率静帧
//   node render.mjs --film dino --jpg                          渲染为 JPEG（默认 PNG）
// 借鉴 JohnHeibel/PDoomVideo 的 worker-pool / contact-sheet 模式。
// ============================================================

import { mkdir, rm, writeFile, readdir, rename } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import ffmpegPath from 'ffmpeg-static';
import { startServer } from './serve.mjs';
import {videoCodec} from './video-codec.mjs';

// 参数解析：兼容 --key=value、--key value、--flag 三种形式
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (!a.startsWith('--')) continue;
  const [k, inline] = a.replace(/^--/, '').split('=');
  if (inline !== undefined) { args[k] = inline; continue; }
  const next = process.argv[i + 1];
  if (next !== undefined && !next.startsWith('--')) { args[k] = next; i++; }
  else args[k] = true;
}
const argOf = (name) => args[name] ?? null;

const ROOT = path.resolve(import.meta.dirname);
const FILM = argOf('film') ?? 'vibe';
const NAMES = { vibe: 'vibe-motion', dino: 'microdinosaur', horror: 'horror720', cosmos: 'cosmos', worldme: 'world-execute-me' };
const EXT = args.jpg ? 'jpg' : 'png';
const FRAMES_DIR = path.join(ROOT, argOf('frames-dir') ?? `frames-${FILM}`);
const OUT_MP4 = path.join(ROOT, argOf('out') ?? path.join('output', `${NAMES[FILM] ?? FILM}.mp4`));
const WORKERS = Math.max(1, +(args.workers || 4));
const ENCODER = args.encoder || (/^worldme-v(?:[789]|10|11|12|13)(?:-|$)/.test(FILM) ? 'h264_nvenc' : 'libx264');

// ---------- 找一个可用的 Chromium 系浏览器 ----------
const CANDIDATES = [
  args.chrome,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const BROWSER = CANDIDATES.find((p) => existsSync(p));
if (!BROWSER) {
  console.error('✗ 未找到 Chrome/Edge，可用 --chrome <路径> 指定');
  process.exit(1);
}

const t0 = Date.now();
console.log(`▸ 浏览器: ${BROWSER}`);

// ---------- 静态服务（file:// 禁 ES 模块） ----------
const { server, port } = await startServer(ROOT);
const url = `http://127.0.0.1:${port}/index.html?render=1&film=${FILM}&scale=${args.scale || 1}`;

// ---------- 浏览器 + 页面池 ----------
const browser = await puppeteer.launch({
  executablePath: BROWSER,
  headless: true,
  protocolTimeout: 0,
  args: [
    '--hide-scrollbars', '--force-color-profile=srgb', '--disable-dev-shm-usage',
    '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist',
    '--enable-gpu', '--force-high-performance-gpu',
    '--disable-renderer-backgrounding', '--disable-background-timer-throttling',
  ],
});
async function openPage(tag = '') {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(`[页面错误${tag}]`, e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error(`[console${tag}]`, m.text()); });
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__vibe && window.__vibe.ready');
  return page;
}
const frameBuf = async (page, f) => {
  const dataUrl = await page.evaluate((i) => window.__vibe.snap(i), f);
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
};

const probe = await openPage('#probe');
const { frames: N, fps, w, h } = await probe.evaluate(() => window.__vibe);
const gpuRenderer = await probe.evaluate(() => {
 window.__vibe.snap(0);
 return (window.__worldmeV13 || window.__worldmeV12 || window.__worldmeV11 || window.__worldmeV10 || window.__worldmeV9 || window.__worldmeV8 || window.__worldmeV7 || window.__worldmeV6 || window.__worldmeV5)?.renderer || 'not reported';
});
console.log(`▸ 实际 WebGL GPU: ${gpuRenderer} · 编码器: ${ENCODER}`);
if(args['require-gpu'] && !gpuRenderer.toLowerCase().includes(String(args['require-gpu']).toLowerCase())){
 await browser.close();server.close();throw Error(`Required GPU ${args['require-gpu']}, got ${gpuRenderer}`);
}
console.log(`▸ 片长: ${N} 帧 @ ${fps}fps（${w}×${h}）· ${WORKERS} workers`);

// ---------- 接触表（质检）：--sheet=1.0,2.5,4.0 ----------
if (args.sheet) {
  const times = String(args.sheet).split(',').map(Number);
  const cols = +(args.cols || Math.min(3, times.length));
  const rows = Math.ceil(times.length / cols);
  const tiles = [];
  for (let i = 0; i < times.length; i++) {
    const tf = Math.min(N - 1, Math.round(times[i] * fps));
    const ms0 = Date.now();
    tiles.push(await frameBuf(probe, tf));
    console.log(`  t=${times[i]}s (f${tf})  ${Date.now() - ms0} ms`);
  }
  const tmp = path.join(ROOT, '.sheet-tmp');
  await rm(tmp, { recursive: true, force: true }); await mkdir(tmp, { recursive: true });
  await Promise.all(tiles.map((buf, i) => writeFile(path.join(tmp, `t${String(i).padStart(2, '0')}.png`), buf)));
  const sheet = path.join(ROOT, args.out ?? 'sheet.jpg');
  await new Promise((ok, bad) => {
    const p = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-i', path.join(tmp, 't%02d.png'),
      '-filter_complex', `tile=${cols}x${rows}`, '-q:v', '2', sheet], { stdio: 'inherit' });
    p.on('close', (c) => (c ? bad(new Error('ffmpeg tile failed')) : ok()));
  });
  await rm(tmp, { recursive: true, force: true });
  console.log(`✓ 接触表 → ${sheet}`);
  await browser.close(); server.close(); process.exit(0);
}

// ---------- 静帧（质检）：--stills=1.0,4.0 ----------
if (args.stills) {
  const out = path.join(ROOT, args.out ?? 'stills');
  await mkdir(out, { recursive: true });
  for (const s of String(args.stills).split(',').map(Number)) {
    const tf = Math.min(N - 1, Math.round(s * fps));
    const f = path.join(out, `t${s.toFixed(2).replace('.', '_')}.png`);
    await writeFile(f, await frameBuf(probe, tf));
    console.log(`  ✓ ${f}`);
  }
  await browser.close(); server.close(); process.exit(0);
}

// ---------- 全量/区间渲染：worker 池 + 断点续渲 ----------
{
  const resumable = Boolean(args.frames);          // 显式区间 = 精修模式（断点续渲）
  const range = args.frames ? String(args.frames).split(':').map(Number) : [0, N];
  const first = Math.max(0, range[0]);
  const last = Math.min(N - 1, range[1] === undefined ? N - 1 : range[1] - 1);
  if (resumable) {
    await mkdir(FRAMES_DIR, { recursive: true });
  } else {
    await rm(FRAMES_DIR, { recursive: true, force: true });   // 全量渲染清空重渲，防旧帧污染
    await mkdir(FRAMES_DIR, { recursive: true });
  }
  await mkdir(path.dirname(OUT_MP4), { recursive: true });

  // 断点续渲：已存在且非空的帧跳过（仅精修模式）
  const existing = existsSync(FRAMES_DIR) ? new Set(await readdir(FRAMES_DIR)) : new Set();
  const todo = [];
  for (let i = first; i <= last; i++) {
    const name = `f_${String(i).padStart(4, '0')}.${EXT}`;
    if (resumable && existing.has(name) && statSync(path.join(FRAMES_DIR, name)).size > 1000) continue;
    todo.push(i);
  }
  console.log(`▸ 待渲染 ${todo.length} 帧（区间 ${first}-${last}，已完成 ${last - first + 1 - todo.length}）`);

  await probe.close();
  let next = 0, done = 0;
  const t0w = Date.now();
  await Promise.all(Array.from({ length: WORKERS }, async (_, wk) => {
    const page = await openPage(`#${wk}`);
    while (next < todo.length) {
      const i = todo[next++];
      const f = path.join(FRAMES_DIR, `f_${String(i).padStart(4, '0')}.${EXT}`);
      const buf = await frameBuf(page, i);
      await writeFile(`${f}.tmp`, buf);      // 原子写：防半帧
      await rename(`${f}.tmp`, f);
      if (++done % 30 === 0 || done === todo.length) {
        const el = (Date.now() - t0w) / 1000;
        console.log(`  帧 ${done}/${todo.length}  ${(el / done * 1000).toFixed(0)} ms/帧有效  eta ${((todo.length - done) * el / done / 60).toFixed(1)} min`);
      }
    }
    await page.close();
  }));
  console.log(`▸ ${todo.length} 帧 × ${EXT} → ${FRAMES_DIR}（${((Date.now() - t0w) / 1000).toFixed(1)}s）`);

  // ---------- 音轨 + 合成（--no-audio：静片，音轨后置 mux） ----------
  const noAudio = Boolean(args['no-audio']);
  let wavPath = null;
  if (!noAudio) {
    console.log('▸ 离线渲染音轨…');
    const probe2 = await openPage('#audio');
    const wavB64 = await probe2.evaluate(() => window.__vibe.audioWav());
    wavPath = path.join(FRAMES_DIR, 'audio.wav');
    await writeFile(wavPath, Buffer.from(wavB64, 'base64'));
    await probe2.close();
  }

  console.log('▸ ffmpeg 合成 MP4…');
  const ffArgs = [
    '-y', '-framerate', String(fps),
    '-i', path.join(FRAMES_DIR, `f_%04d.${EXT}`),
  ];
  if (!noAudio) ffArgs.push('-i', wavPath);
  ffArgs.push(...videoCodec(ENCODER));
  if (!noAudio) ffArgs.push('-c:a', 'aac', '-b:a', '192k');
  ffArgs.push('-movflags', '+faststart', '-shortest', OUT_MP4);
  await new Promise((ok, bad) => {
    const p = spawn(ffmpegPath, ffArgs, { stdio: 'inherit' });
    p.on('close', (c) => (c ? bad(new Error('ffmpeg 失败')) : ok()));
  });

  const { stat } = await import('node:fs/promises');
  const size = (await stat(OUT_MP4)).size / 1024 / 1024;
  console.log(`\n✓ 完成：${OUT_MP4}`);
  console.log(`  ${N} 帧 · ${fps}fps · ${size.toFixed(2)} MB · 总耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await writeFile(OUT_MP4+'.render.json',JSON.stringify({film:FILM,gpuRenderer,encoder:ENCODER,frames:N,fps,width:w,height:h,workers:WORKERS,renderedFrames:todo.length,elapsedSeconds:(Date.now()-t0)/1000},null,2));
}

await browser.close();
server.close();
