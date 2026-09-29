// ============================================================
// worldme/anim.js —— v3：bloom 后处理 + 统一屏幕坐标
// 绘制在 1920×1080 屏幕坐标系；camera 只做中心缩放微调。
// bloom：主画布降采样到 1/4 离屏 → blur 放大 → lighter 叠加（亮部溢出辉光）。
// ============================================================

import { FPS, FRAMES, W, H, SHOTS, shotAt, energyAt } from './timeline.js';
import { drawScene } from './chapters.js';

const FONT_MONO = '"Cascadia Mono", Consolas, monospace';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// bloom 离屏缓冲（惰性创建，主 canvas 的 1/4 分辨率）
let bloomCv = null, bloomCtx = null;

function screenLayer(ctx, frame) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const r = rng(0xF00D ^ frame);
  const e = energyAt(frame);
  ctx.fillStyle = `rgba(180,200,190,${0.02 + e * 0.02})`;
  for (let i = 0; i < 120; i++) ctx.fillRect(r() * W, r() * H, 2, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let y = frame % 3; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

export function drawFrame(ctx, frame) {
  // bloom 缓冲
  if (!bloomCv) {
    bloomCv = document.createElement('canvas');
    bloomCv.width = Math.round(W / 3); bloomCv.height = Math.round(H / 3);
    bloomCtx = bloomCv.getContext('2d');
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#030407';
  ctx.fillRect(0, 0, W, H);

  const e = energyAt(frame);
  const { shot } = shotAt(frame);
  const t = frame - shot.start;

  // ---- 统一屏幕坐标：camera 只做中心缩放 ----
  ctx.save();
  const beatZoom = 1 + beatPulse(frame) * 0.008;
  ctx.translate(W / 2, H / 2);
  ctx.scale(beatZoom, beatZoom);
  ctx.translate(-W / 2, -H / 2);

  drawScene(ctx, frame, shot, t, e);

  ctx.restore();

  // ---- bloom：降采样 → blur → lighter 叠加 ----
  bloomCtx.setTransform(1, 0, 0, 1, 0, 0);
  bloomCtx.clearRect(0, 0, bloomCv.width, bloomCv.height);
  bloomCtx.filter = 'brightness(1.25) contrast(1.6)';
  bloomCtx.drawImage(ctx.canvas, 0, 0, bloomCv.width, bloomCv.height);
  bloomCtx.filter = 'none';
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.55 + e * 0.25;
  ctx.filter = `blur(${6 + e * 10}px)`;
  ctx.drawImage(bloomCv, 0, 0, W, H);
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.restore();

  // ---- 屏幕层 ----
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  screenLayer(ctx, frame);
  ctx.restore();
}

function beatPulse(f) {
  const BEAT_F = (60 / 130) * 30;
  const x = (f % BEAT_F) / BEAT_F;
  return Math.exp(-x * 3.2);
}
