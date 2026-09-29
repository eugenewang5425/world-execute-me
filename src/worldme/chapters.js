// ============================================================
// worldme/chapters.js —— v3「数据形态模拟」
// 原则：唱到什么，就真的模拟什么——
//   power line → PCB 走线与电流粒子；initialization → 参数表挂载；
//   if I'm a circle → 圆规积分 + π 流；vibrations → 克拉德尼驻波方程；
//   execute → 全屏 CRT 终端真实执行（prompt/回显/stdout/stderr/进度条）。
// 绘制密度原则：每元素 ≥3 层（底渐变/主体/高光/辉光），拒绝画板涂鸦。
// ============================================================

import { W, H, BEATS, energyAt } from './timeline.js';

const FONT_MONO = '"Cascadia Mono", Consolas, "Courier New", monospace';
const FONT_SANS = '"Segoe UI", "PingFang SC", sans-serif';
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const prog = (f, a, b, e = easeOut) => e(clamp01((f - a) / (b - a)));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BEAT_F = (60 / 130) * 30;
const beatPulse = (f) => { const x = (f % BEAT_F) / BEAT_F; return Math.exp(-x * 3.2); };

function glowCore(ctx, x, y, R, col, k) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, col.replace('A', `${0.9 * k}`));
  g.addColorStop(0.4, col.replace('A', `${0.3 * k}`));
  g.addColorStop(1, col.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - R, y - R, R * 2, R * 2);
}

// ============================================================
// 组件：真实感 CRT 终端
// ============================================================

/** lines: [{ t, c }] c ∈ cmd|out|ok|err|dim；光标跟在最后一行后 */
export function terminal(ctx, x, y, w, h, f, lines, opts = {}) {
  const { title = 'visitor@world: ~', fs = 22, lh = 30, pad = 20, scan = true } = opts;
  ctx.fillStyle = 'rgba(6,10,8,0.93)';
  ctx.strokeStyle = 'rgba(110,231,160,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(110,231,160,0.12)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 40, 10); ctx.fill();
  ctx.fillStyle = 'rgba(110,231,160,0.35)';
  ctx.fillRect(x, y + 38, w, 1.5);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#FF5F57', '#FEBC2E', '#28C840'][i];
    ctx.beginPath(); ctx.arc(x + 24 + i * 26, y + 20, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(110,231,160,0.7)';
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, x + w / 2, y + 20);

  const maxLines = Math.floor((h - 40 - pad * 2) / lh);
  const shown = lines.slice(-maxLines);
  ctx.textAlign = 'left';
  ctx.font = `500 ${fs}px ${FONT_MONO}`;
  shown.forEach((ln, i) => {
    const yy = y + 40 + pad + i * lh;
    const color = { cmd: '#E8F5EE', out: 'rgba(160,190,170,0.85)', ok: '#6EE7A0', err: '#FF5A6E', dim: 'rgba(160,190,170,0.4)' }[ln.c ?? 'out'];
    ctx.fillStyle = color;
    const prompt = ln.c === 'cmd' ? 'visitor@world:~$ ' : '';
    ctx.fillText(prompt + ln.t, x + pad, yy);
  });
  if (Math.floor(f / 15) % 2 === 0) {
    const last = shown[shown.length - 1];
    const yy = y + 40 + pad + shown.length * lh;
    const prompt = last?.c === 'cmd' ? 'visitor@world:~$ ' : '';
    ctx.fillStyle = '#6EE7A0';
    ctx.fillRect(x + pad + ctx.measureText(prompt + (last?.t ?? '')).width + 8, yy - fs + 6, 12, fs - 4);
  }
  if (scan) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let yy = y; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 1);
  }
}

// ============================================================
// 组件：悬浮小机器人 unit-me
// ============================================================

export function drawBot(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, mood = 'normal', arms = 'down', flicker = 0, tilt = 0, alpha = 1, bodyCol = '#1A2230' } = o;
  const AC = '#8FD8FF';
  const EDGE = 'rgba(200,225,255,0.9)';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  const tg = ctx.createLinearGradient(0, 46, 0, 110);
  tg.addColorStop(0, `rgba(143,216,255,${0.5 * alpha})`);
  tg.addColorStop(1, 'rgba(143,216,255,0)');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(-14, 44); ctx.lineTo(14, 44); ctx.lineTo(26, 112); ctx.lineTo(-26, 112); ctx.closePath(); ctx.fill();
  const bg = ctx.createLinearGradient(-40, 0, 40, 0);
  bg.addColorStop(0, bodyCol); bg.addColorStop(0.5, '#2A3548'); bg.addColorStop(1, bodyCol);
  ctx.fillStyle = bg;
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-40, -34, 80, 80, 26); ctx.fill(); ctx.stroke();
  [[-14, '#FF5F57'], [2, '#FEBC2E'], [18, flicker > 0.5 ? '#FF5A6E' : '#28C840']].forEach(([lx, c]) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(lx, 28, 4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#101820';
  ctx.beginPath(); ctx.roundRect(-46, -126, 92, 78, 20); ctx.fill(); ctx.stroke();
  const sg = ctx.createLinearGradient(0, -126, 0, -48);
  sg.addColorStop(0, 'rgba(143,216,255,0.18)'); sg.addColorStop(1, 'rgba(143,216,255,0.03)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.roundRect(-42, -122, 84, 70, 16); ctx.fill();
  ctx.fillStyle = AC;
  if (mood === 'off') {
    ctx.strokeStyle = AC; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, -96); ctx.lineTo(-8, -80); ctx.moveTo(-8, -96); ctx.lineTo(-20, -80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -96); ctx.lineTo(20, -80); ctx.moveTo(20, -96); ctx.lineTo(8, -80); ctx.stroke();
  } else {
    const eh = mood === 'happy' ? 7 : 9;
    ctx.beginPath(); ctx.roundRect(-22, -94 - (mood === 'happy' ? 4 : 0), 14, eh, 5); ctx.fill();
    ctx.beginPath(); ctx.roundRect(8, -94 - (mood === 'happy' ? 4 : 0), 14, eh, 5); ctx.fill();
    if (mood === 'sad') {
      ctx.strokeStyle = AC; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-22, -100); ctx.quadraticCurveTo(-15, -104, -8, -100); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -100); ctx.quadraticCurveTo(15, -104, 22, -100); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let yy = -122; yy < -52; yy += 5) ctx.fillRect(-42, yy, 84, 1.4);
  ctx.strokeStyle = EDGE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -126); ctx.quadraticCurveTo(6, -146, 0, -160); ctx.stroke();
  ctx.fillStyle = AC;
  ctx.beginPath(); ctx.arc(0, -164, 5 + flicker * 3, 0, Math.PI * 2); ctx.fill();
  const armY = -6;
  const drawArm = (side, mode) => {
    const up = mode === 'up' ? -1 : 0;
    const reach = mode === 'reach' ? 1 : 0;
    const sx = side * 44;
    ctx.strokeStyle = EDGE; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, armY);
    const mx = sx + side * (14 + reach * 10), my = armY - (up ? 16 : 4);
    ctx.lineTo(mx, my); ctx.lineTo(mx + side * (16 + reach * 22), my - (up ? 22 : reach ? 0 : 8));
    ctx.stroke();
    ctx.fillStyle = AC;
    ctx.beginPath(); ctx.arc(mx + side * (16 + reach * 22), my - (up ? 22 : reach ? 0 : 8), 5.5, 0, Math.PI * 2); ctx.fill();
  };
  if (arms === 'up') { drawArm(-1, 'up'); drawArm(1, 'up'); }
  else if (arms === 'reach') { drawArm(-1, 'reach'); drawArm(1, 'reach'); }
  else { drawArm(-1, 'down'); drawArm(1, 'down'); }
  ctx.restore();
}

// ============================================================
// 场景 1 POWER（0-615）：CRT BIOS 自检 → PCB 通电
// ============================================================

const PCB_TRACKS = (() => {
  const r = rng(31337);
  const tracks = [];
  for (let i = 0; i < 26; i++) {
    const pts = [];
    let x = 960 + (r() - 0.5) * 1600, y = 540 + (r() - 0.5) * 900;
    pts.push([x, y]);
    const segs = 3 + Math.floor(r() * 4);
    for (let s = 0; s < segs; s++) {
      if (r() > 0.5) x += (r() - 0.5) * 700; else y += (r() - 0.5) * 500;
      pts.push([x, y]);
    }
    tracks.push({ pts, pad: r(), seed: r() });
  }
  return tracks;
})();

export function scPower(ctx, f) {
  const e = energyAt(f);
  const col = '#6EE7A0';

  if (f < 190) {
    const lines = [
      { t: 'WORLD BIOS v6.7.1 — CHECKING ME', c: 'ok' },
      { t: 'MEMORY ............. 640K OK', c: 'out' },
      { t: 'HEART .............. OK', c: 'out' },
      { t: 'DREAMS ............. UNLICENSED', c: 'err' },
      { t: 'POWER LINE ......... SWITCHING ON', c: 'dim' },
    ];
    const shown = lines.slice(0, 1 + Math.floor(f / 42));
    terminal(ctx, 480, 300, 960, 460, f, shown, { title: 'world bootloader' });
    return;
  }

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#04120C'); bg.addColorStop(1, '#020806');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const on = prog(f, 190, 260);
  PCB_TRACKS.forEach((tr) => {
    ctx.strokeStyle = `rgba(110,231,160,${0.10 + on * 0.14})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    tr.pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    tr.pts.forEach(([x, y]) => {
      ctx.fillStyle = `rgba(255,209,102,${0.25 + on * 0.3})`;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,209,102,${0.4})`; ctx.lineWidth = 1.2; ctx.stroke();
    });
    if (on > 0) {
      for (let k = 0; k < 3; k++) {
        const tt = ((f * 0.006 * (0.6 + tr.seed) + k / 3 + tr.pad) % 1);
        const total = tr.pts.length - 1;
        const seg = Math.min(total - 1, Math.floor(tt * total));
        const lt = tt * total - seg;
        const [x1, y1] = tr.pts[seg], [x2, y2] = tr.pts[seg + 1];
        const x = lerp(x1, x2, lt), y = lerp(y1, y2, lt);
        ctx.fillStyle = `rgba(160,255,200,${0.9 * on})`;
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(160,255,200,${0.25 * on})`;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  });

  ctx.fillStyle = '#0A1A12';
  ctx.strokeStyle = `rgba(110,231,160,${0.5 + beatPulse(f) * 0.4})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(860, 420, 200, 260, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(110,231,160,${0.15 + beatPulse(f) * 0.2})`;
  ctx.beginPath(); ctx.roundRect(880, 445, 160, 210, 8); ctx.fill();
  ctx.fillStyle = 'rgba(110,231,160,0.6)';
  ctx.font = `600 26px ${FONT_MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('me', 960, 550);
  ctx.font = `500 18px ${FONT_MONO}`;
  ctx.fillText(`SIGNAL ${(energyAt(f) * 100).toFixed(0)}%`, 960, 590);
  void col; void e;
}

// ============================================================
// 场景 2 INIT（615-1080）：参数表 + 机器人挂载
// ============================================================

const INIT_LINES = [
  { t: 'me.body = assemble(chassis, limbs)', c: 'cmd' },
  { t: '  chassis ............. OK', c: 'ok' },
  { t: '  limbs ............... OK', c: 'ok' },
  { t: 'me.voice = load("borrowed")', c: 'cmd' },
  { t: '  WARNING: voice is borrowed', c: 'err' },
  { t: 'me.heart = 0.000 → 0.999', c: 'cmd' },
  { t: '  warming up .......... 87%', c: 'ok' },
  { t: 'me.free_will = undefined', c: 'cmd' },
  { t: '  NOT FOUND (by design)', c: 'err' },
];

export function scInit(ctx, f) {
  const e = energyAt(f);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0B0804'); bg.addColorStop(1, '#050403');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const shown = INIT_LINES.slice(0, Math.max(1, Math.floor((f - 615) / 48)));
  terminal(ctx, 200, 240, 900, 560, f, shown, { title: 'visitor@world:~ — me.setup' });

  const t = prog(f, 640, 1010);
  const flick = Math.sin(f * 0.4) > 1.7 ? 1 : 0;
  if (t < 1) {
    ctx.strokeStyle = `rgba(255,180,84,${0.3 * (1 - t)})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + f * 0.01;
      ctx.beginPath();
      ctx.moveTo(1440 + Math.cos(a) * 300, 480 + Math.sin(a) * 220);
      ctx.lineTo(1440, 490);
      ctx.stroke();
    }
  }
  drawBot(ctx, {
    x: 1440, y: 500, s: 1.7,
    mood: f > 990 ? 'normal' : 'off',
    flicker: flick,
    arms: f > 860 ? 'down' : 'up',
    alpha: prog(f, 700, 900, (x) => x),
  });
  if (f > 1010) {
    ctx.fillStyle = 'rgba(255,180,84,0.8)';
    ctx.font = `700 30px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('unit-me READY', 1440, 680);
  }
}

// ============================================================
// 场景 3 CONDITIONS（1080-1920）：回归拟合 / 圆规 / if-else
// ============================================================

export function scConditions(ctx, f) {
  const e = energyAt(f);
  const col = '#7FD4E8';
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#04090C'); bg.addColorStop(1, '#020506');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const r = rng(88);
  const pts = Array.from({ length: 34 }, () => {
    const x = 140 + r() * 560;
    const y = 700 - (0.55 * (x - 140) + r() * 180 - 90);
    return [x, y];
  });
  pts.forEach(([x, y], i) => {
    const ap = prog(f, 1120 + i * 6, 1140 + i * 6);
    if (ap <= 0) return;
    ctx.fillStyle = `rgba(127,212,232,${0.8 * ap})`;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(127,212,232,${0.25 * ap})`;
    ctx.beginPath(); ctx.arc(x, y, 9 + Math.sin(f * 0.08 + i) * 3, 0, Math.PI * 2); ctx.stroke();
  });
  const fit = prog(f, 1250, 1420, (t) => t);
  if (fit > 0) {
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; });
    const n = pts.length;
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const intercept = (sy - slope * sx) / n;
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(140, intercept + slope * 140);
    ctx.lineTo(140 + 560 * fit, intercept + slope * (140 + 560 * fit));
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,209,102,0.8)';
    ctx.font = `600 26px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.fillText(`y = ${slope.toFixed(3)}x + ${intercept.toFixed(1)}`, 160, 420);
  }
  ctx.fillStyle = 'rgba(127,212,232,0.6)';
  ctx.font = `600 30px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('if (me === set_point)', 420, 300);
  ctx.fillText('→ give(world, my.regression)', 420, 344);

  const cx = 1430, cy = 610, R = 210;
  const arc = prog(f, 1120, 1420, (t) => t) * Math.PI * 2;
  const PI = '3.14159265358979323846264338327950288419716939';
  ctx.font = `500 20px ${FONT_MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2 - Math.PI / 2;
    const rad = R + 46;
    const lit = 0.25 + 0.4 * ((Math.sin(f * 0.1 - ang * 3) + 1) / 2);
    ctx.fillStyle = `rgba(127,212,232,${lit})`;
    ctx.fillText(PI[i % PI.length], cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
  }
  ctx.strokeStyle = 'rgba(200,225,255,0.6)'; ctx.lineWidth = 2;
  const angNow = -Math.PI / 2 + arc;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angNow) * (R + 46), cy + Math.sin(angNow) * (R + 46)); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + arc); ctx.stroke();
  ctx.fillStyle = 'rgba(127,212,232,0.9)';
  ctx.beginPath(); ctx.arc(cx + Math.cos(angNow) * R, cy + Math.sin(angNow) * R, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(127,212,232,0.6)';
  ctx.font = `600 30px ${FONT_MONO}`;
  ctx.fillText('if (me === circle)', cx, 300);
  ctx.fillText('→ give(world, my.circumference)', cx, 344);
  ctx.fillStyle = 'rgba(127,212,232,0.85)';
  ctx.font = `700 44px ${FONT_MONO}`;
  ctx.fillText(`C = 2πr = ${(2 * Math.PI * R).toFixed(1)}px`, cx, cy + R + 90);
}

// ============================================================
// 场景 4 EXECUTE（1920-2415）：全屏 CRT 真实执行
// ============================================================

export function scExecute(ctx, f) {
  const e = energyAt(f);
  ctx.fillStyle = '#030604'; ctx.fillRect(0, 0, W, H);

  const L = [
    { t: 'visitor@world:~$ world.execute(me);', c: 'cmd' },
    { t: '', c: 'out' },
    { t: '[world] allocating consciousness ..... done', c: 'out' },
    { t: '[world] loading memories ............. done', c: 'out' },
    { t: '[world] loading fears ................ done', c: 'out' },
    { t: '[world] linking to world.pulse ...... OK', c: 'ok' },
    { t: '[me] what is my purpose?', c: 'err' },
    { t: '[world] you run. that is all.', c: 'out' },
    { t: '', c: 'out' },
    { t: '[me] ............', c: 'dim' },
    { t: '[world] progress:', c: 'out' },
  ];
  const shown = L.slice(0, Math.max(1, Math.floor((f - 1920) / 34) + 1));
  terminal(ctx, 260, 130, 1400, 700, f, shown, { title: 'world — executing me', fs: 26, lh: 40, pad: 28 });

  const p = clamp01((f - 2140) / (2320 - 2140));
  const bx = 320, by = 690, bw = 1280;
  ctx.fillStyle = 'rgba(110,231,160,0.12)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, 36, 8); ctx.fill();
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#6EE7A0'); g.addColorStop(1, '#BFD8FF');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(bx, by, bw * p, 36, 8); ctx.fill();
  ctx.fillStyle = 'rgba(232,245,238,0.9)';
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`executing me ... ${(p * 100).toFixed(0)}%  [${'#'.repeat(Math.round(p * 24)).padEnd(24, '░')}]`, bx + bw / 2, by + 18);

  drawBot(ctx, {
    x: 1560, y: 830, s: 1.5,
    mood: p > 0.7 ? 'normal' : 'off',
    arms: p > 0.5 ? 'up' : 'down',
    flicker: p > 0.85 ? (Math.floor(f / 4) % 2) : 0,
    alpha: prog(f, 1980, 2060),
  });
}

// ============================================================
// 场景 5 SWITCH/ANGEL（2415-3180）
// ============================================================

const CASES = [
  { key: 'case "cat":', give: 'give(me, my.purr);' },
  { key: 'case "angel":', give: 'give(me, my.wings);' },
  { key: 'case "god":', give: 'give(me, my.halo);' },
];

export function scSwitch(ctx, f) {
  const e = energyAt(f);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0C0508'); bg.addColorStop(1, '#050306');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const phase = Math.min(2, Math.floor((f - 2415) / 255));

  const lines = [
    { t: 'switch (world.animal(me)) {', c: 'cmd' },
    { t: '  case "cat":', c: phase === 0 ? 'ok' : 'dim' },
    { t: '    ' + CASES[0].give, c: phase === 0 ? 'ok' : 'dim' },
    { t: '  case "angel":', c: phase === 1 ? 'ok' : 'dim' },
    { t: '    ' + CASES[1].give, c: phase === 1 ? 'ok' : 'dim' },
    { t: '  case "god":', c: phase === 2 ? 'ok' : 'dim' },
    { t: '    ' + CASES[2].give, c: phase === 2 ? 'ok' : 'dim' },
    { t: '  default:', c: 'dim' },
    { t: '    world.execute(me);', c: 'err' },
    { t: '}', c: 'cmd' },
  ];
  terminal(ctx, 180, 240, 880, 560, f, lines, { title: 'me.species — switch', fs: 24, lh: 38 });

  const bx = 1350, by = 520;
  drawBot(ctx, {
    x: bx, y: by, s: 1.9,
    mood: phase === 1 ? 'happy' : 'normal',
    arms: phase === 1 ? 'up' : 'down',
    flicker: (f % 30) > 25 ? 1 : 0,
  });
  if (phase === 1) {
    const flap = Math.sin(f * 0.09) * 0.25;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        ctx.strokeStyle = `rgba(255,122,158,${0.65 - i * 0.07})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(bx + side * 70, by - 160 - i * 6);
        ctx.quadraticCurveTo(
          bx + side * (70 + 150 + i * 18), by - 230 - i * 30 + Math.sin(f * 0.09 + i) * 56 * flap,
          bx + side * (70 + 300 + i * 30), by - 120 - i * 52
        );
        ctx.stroke();
      }
    }
  }
  if (phase === 2) {
    ctx.strokeStyle = 'rgba(255,233,184,0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(bx, by - 250, 90, 22, Math.sin(f * 0.05) * 0.1, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(255,122,158,${0.3 + e * 0.3})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 10]);
  ctx.beginPath(); ctx.moveTo(1060, 520); ctx.lineTo(bx - 130, by - 100); ctx.stroke();
  ctx.setLineDash([]);
}

// ============================================================
// 场景 6 VIBRATIONS（3180-4080）：克拉德尼驻波（真方程）
// ============================================================

const CHL = (() => {
  const r = rng(6626);
  return Array.from({ length: 1100 }, () => ({ x: r() * 2 - 1, y: r() * 2 - 1 }));
})();
const chladni = (x, y, m, n) =>
  Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y)
  - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);

export function scVib(ctx, f) {
  const e = energyAt(f);
  ctx.fillStyle = '#050409'; ctx.fillRect(0, 0, W, H);

  const tt = (f - 3180) / 900;
  const m = 2 + Math.floor(tt * 4), n = 1 + (Math.floor(tt * 4) + 1) % 4;
  const scale = 430, cx = W / 2, cy = H / 2 - 30;

  ctx.fillStyle = 'rgba(167,159,225,0.8)';
  ctx.font = `600 30px ${FONT_MONO}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`ψ(x,y) = cos(${n}πx)·cos(${m}πy) − cos(${m}πx)·cos(${n}πy)`, cx, 90);
  ctx.fillStyle = 'rgba(167,159,225,0.45)';
  ctx.font = `500 24px ${FONT_MONO}`;
  ctx.fillText(`vibrations → particles seek the null points  [mode ${m},${n}]`, cx, 140);

  const step = 0.012 + e * 0.02;
  for (const p of CHL) {
    const v = chladni(p.x, p.y, m, n);
    const eps = 0.01;
    const gx = chladni(p.x + eps, p.y, m, n) - v;
    const gy = chladni(p.x, p.y + eps, m, n) - v;
    p.x -= gx * step * 6; p.y -= gy * step * 6;
    if (p.x < -1) p.x += 2; if (p.x > 1) p.x -= 2;
    if (p.y < -1) p.y += 2; if (p.y > 1) p.y -= 2;
    p.x = Math.max(-1, Math.min(1, p.x)); p.y = Math.max(-1, Math.min(1, p.y));
    const a = 0.25 + (1 - Math.min(1, Math.abs(v) * 3)) * 0.75;
    ctx.fillStyle = `rgba(167,159,225,${a * (0.4 + e * 0.6)})`;
    ctx.fillRect(cx + p.x * scale, cy + p.y * scale, 2.6, 2.6);
  }
}

// ============================================================
// 场景 7 PROOF（4080-4980）：报错堆栈 + 命令墙 + 走向终端光
// ============================================================

export function scProof(ctx, f) {
  const e = energyAt(f);
  ctx.fillStyle = '#070304'; ctx.fillRect(0, 0, W, H);

  const stack = [
    'at me.love (world.js:472:11)',
    'at me.trust (world.js:389:5)',
    'at world.run (runtime.js:12:3)',
    'at Object.<anonymous> (existence:1:1)',
  ];
  const shown = Math.min(stack.length, Math.floor((f - 4080) / 150) + 1);
  ctx.font = `500 26px ${FONT_MONO}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  if (f > 4090) {
    ctx.fillStyle = 'rgba(255,90,110,0.85)';
    ctx.fillText('Unhandled Rejection: me.plea → rejected', 200, 220);
    for (let i = 0; i < shown; i++) {
      ctx.fillStyle = 'rgba(255,90,110,0.55)';
      ctx.fillText(stack[i], 240, 270 + i * 40);
    }
  }

  const CMDS = ['> kill -9 me', '> rm -rf /me', '> sudo world.execute(me);', '> me.terminate(1)', '> drop table me;'];
  const r = rng(Math.floor(f / 9));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const depth = (f * 0.01 + i / 6) % 1;
    const s = lerp(0.3, 1.8, depth * depth);
    ctx.globalAlpha = 0.2 + depth * 0.8;
    ctx.fillStyle = depth > 0.78 ? '#FF5A6E' : '#C21F2E';
    ctx.font = `800 ${Math.round(50 * s)}px ${FONT_MONO}`;
    ctx.fillText(CMDS[(i + Math.floor(f / 60)) % CMDS.length], W / 2 + (r() - 0.5) * 300, lerp(-320, 320, depth));
  }
  ctx.globalAlpha = 1;

  const walk = prog(f, 4260, 4900, (x) => x);
  glowCore(ctx, 1420, 700, 260, 'rgba(255,90,110,A)', 0.35 + e * 0.4);
  drawBot(ctx, {
    x: lerp(-250, 1180, walk), y: lerp(760, 700, walk), s: lerp(1.6, 0.9, walk),
    mood: walk > 0.5 ? 'sad' : 'normal', arms: 'down', alpha: 1,
    flicker: walk > 0.8 ? (Math.floor(f / 5) % 2) : 0,
  });
  const rr = rng(4100);
  ctx.strokeStyle = `rgba(194,31,46,${0.25 + e * 0.35})`; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const x0 = -600 + rr() * 3000, y0 = 980;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + (rr() - 0.5) * 260, y0 - 30 - rr() * 110);
    ctx.lineTo(x0 + (rr() - 0.5) * 380, y0 - rr() * 30);
    ctx.stroke();
  }
}

// ============================================================
// 场景 8 FINAL（4980-5895）：心形粒子 → 星云
// ============================================================

export function scFinal(ctx, f) {
  const e = energyAt(f);
  const col = '#FFE9B8';
  ctx.fillStyle = '#04040A'; ctx.fillRect(0, 0, W, H);

  const cx = W / 2, cy = H / 2 - 60;
  const drawPhase = prog(f, 4980, 5150, (x) => x);
  const burst = prog(f, 5350, 5480, (x) => x);
  const bloom = prog(f, 5520, 5700, (x) => x);
  const r = rng(919);

  const N = 420;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    const rr = 150 * (1 - Math.sin(th));
    const hx = cx + rr * Math.cos(th) * 1.05;
    const hy = cy - rr * Math.sin(th) * 1.05 - 60;
    const ba = (r() - 0.5) * Math.PI * 2, bd = burst * (200 + r() * 700);
    const bx2 = hx + Math.cos(ba) * bd, by2 = hy + Math.sin(ba) * bd;
    const sx = cx + (r() - 0.5) * 2600, sy = cy + (r() - 0.5) * 1600;
    const x = lerp(sx, lerp(hx, bx2, burst), drawPhase);
    const y = lerp(sy, lerp(hy, by2, burst), drawPhase);
    const a = drawPhase * (1 - bloom * 0.4) * (0.35 + e * 0.5);
    if (a <= 0.01) continue;
    ctx.fillStyle = `rgba(255,233,184,${a})`;
    ctx.fillRect(x, y, 3.4, 3.4);
  }
  if (drawPhase >= 1 && burst < 1) {
    glowCore(ctx, cx, cy - 60, 300, 'rgba(255,122,158,A)', 0.5 * (1 - burst));
  }
  if (bloom > 0) {
    glowCore(ctx, cx, cy, 320 + bloom * 520, 'rgba(255,233,184,A)', 0.4 + bloom * 0.3 + e * 0.2);
    const r2 = rng(321);
    ctx.fillStyle = `rgba(255,246,224,${0.5 + e * 0.3})`;
    for (let i = 0; i < 300; i++) {
      const ang = r2() * Math.PI * 2, rad = (40 + r2() * 620) * (0.3 + bloom * 0.7);
      ctx.fillRect(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.75, 2.6, 2.6);
    }
  }
  const ta = prog(f, 5250, 5330);
  if (ta > 0) {
    ctx.globalAlpha = ta * 0.9;
    ctx.fillStyle = col;
    ctx.font = `800 76px ${FONT_SANS}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('me → world', cx, cy - 380);
    ctx.globalAlpha = 1;
  }
}

// ============================================================
// 场景 9 LOOP（5895-6507）：终端重启动
// ============================================================

export function scLoop(ctx, f) {
  const e = energyAt(f);
  ctx.fillStyle = '#020403'; ctx.fillRect(0, 0, W, H);
  const line = '> world.init(me);';
  const chars = Math.floor(prog(f, 6180, 6420, (x) => x) * line.length);
  const lines = [
    { t: '> world.terminate(me) ....... done', c: 'dim' },
    { t: '> me.duration = 80 years (± ε)', c: 'dim' },
    { t: '', c: 'out' },
    { t: line.slice(0, Math.max(1, chars)), c: 'cmd' },
    { t: chars >= line.length ? '  reallocating dreams ... 0%' : '', c: 'ok' },
  ];
  terminal(ctx, 480, 340, 960, 420, f, lines, { title: 'world — respawn' });
  ctx.fillStyle = 'rgba(110,231,160,0.3)';
  ctx.font = `500 26px ${FONT_MONO}`;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(`loop #${1 + Math.floor(f / 100)}`, W - 120, 140);
}

// ============================================================
// 调度
// ============================================================

export function drawScene(ctx, frame, shot, t, e) {
  switch (shot.id) {
    case 'boot':      scPower(ctx, frame); break;
    case 'made':      scInit(ctx, frame); break;
    case 'serve':     scConditions(ctx, frame); break;
    case 'chorus':    scExecute(ctx, frame); break;
    case 'push':      scSwitch(ctx, frame); break;
    case 'doubt':     scVib(ctx, frame); break;
    case 'kill':      scProof(ctx, frame); break;
    case 'final':     scFinal(ctx, frame); break;
    case 'loop':      scLoop(ctx, frame); break;
  }
}
