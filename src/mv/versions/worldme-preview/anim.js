import { FPS, W, H } from './timeline.js';
import SIGNAL from './signal.json' with { type: 'json' };

// Every image is a pure function of frame number. No history-dependent trails.
const C = { bg: '#060a0e', mint: '#8fffe0', cyan: '#35d9f1', red: '#ff4968', white: '#f1f0df', dim: '#587176' };
const MONO = 'Consolas, monospace';
const SANS = 'Bahnschrift, Arial, sans-serif';
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const frac = x => x - Math.floor(x);
const random = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const fade = (t, start, duration = .4) => smooth((t - start) / duration);

function text(ctx, value, x, y, size, color = C.white, weight = 400, font = MONO, align = 'left') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}
function line(ctx, x1, y1, x2, y2, color, alpha = 1, width = 1) {
  ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.globalAlpha = 1;
}
function glow(ctx, x, y, radius, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color); g.addColorStop(1, 'transparent');
  ctx.fillStyle = g; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2); ctx.restore();
}
function project(x, y, z, yaw, scale = 1, cx = 1130, cy = 505) {
  const xx = x * Math.cos(yaw) + z * Math.sin(yaw);
  const zz = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const yy = y * .975 - zz * .22;
  const dz = y * .22 + zz * .975;
  const d = 1300 / (1300 + dz);
  return { x: cx + xx * d * scale, y: cy + yy * d * scale, d, z: dz };
}

// Rounded 3D heart surface: 2D cardioid profile swept through depth.
const HEART = Array.from({ length: 4600 }, (_, i) => {
  const a = random(i + 1) * TAU;
  const v = Math.acos(2 * random(i + 420) - 1);
  const r = Math.sin(v);
  return {
    x: 16 * Math.pow(Math.sin(a), 3) * r * 19,
    y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r * 19,
    z: Math.cos(v) * 125,
    r: random(i + 930), a, id: i,
  };
});

function background(ctx, t, intensity, red = false) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  glow(ctx, 1200, 480, 840, red ? '#37121f' : '#0e3434', .48 + intensity * .12);
  // Sparse drafting grid, stationary enough to keep the focal shape legible.
  ctx.strokeStyle = red ? '#4d2831' : '#24413f'; ctx.lineWidth = 1; ctx.globalAlpha = .15;
  ctx.beginPath();
  for (let x = 88; x < W; x += 88) { ctx.moveTo(x, 108); ctx.lineTo(x, 940); }
  for (let y = 148; y < 960; y += 88) { ctx.moveTo(80, y); ctx.lineTo(1840, y); }
  ctx.stroke(); ctx.globalAlpha = 1;
  for (let i = 0; i < 80; i++) {
    const x = random(i + 711) * W;
    const y = (random(i + 900) * H - t * (3 + random(i) * 12) + H) % H;
    ctx.globalAlpha = .12 + random(i + 19) * .3;
    ctx.fillStyle = red ? C.red : C.mint; ctx.fillRect(x, y, 1.2, 1.2);
  }
  ctx.globalAlpha = 1;
}

function orbit(ctx, t, yaw, color, scale = 1, alpha = .4, cx = 1130, cy = 505) {
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let j = 0; j <= 160; j++) {
      const a = j / 160 * TAU;
      const p = project(Math.cos(a) * (425 + k * 22), Math.sin(a) * 60 + (k - 1) * 16, Math.sin(a) * (425 + k * 22), yaw + .2, scale, cx, cy);
      if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = color; ctx.globalAlpha = alpha * (k === 1 ? 1 : .3); ctx.lineWidth = k === 1 ? 1.2 : .7; ctx.stroke();
  }
  for (let j = 0; j < 14; j++) {
    const a = j / 14 * TAU + t * .22;
    const p = project(Math.cos(a) * 447, Math.sin(a) * 60, Math.sin(a) * 447, yaw + .2, scale, cx, cy);
    ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function heart(ctx, t, { formation = 1, fracture = 0, scale = 1, alpha = 1, cx = 1130, cy = 505, red = false } = {}) {
  const frame = clamp(Math.floor(t * FPS), 0, SIGNAL.energy.length - 1);
  const power = SIGNAL.energy[frame];
  const beat = SIGNAL.attack[frame];
  const pulse = 1 + power * .055 + beat * .045;
  const yaw = Math.sin(t * .31) * .34 + .1;
  glow(ctx, cx, cy, 490 * scale, red ? '#801c3a' : '#145a4b', alpha * (.18 + power * .13));
  orbit(ctx, t, yaw, red ? C.red : C.mint, scale, alpha * .4, cx, cy);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of HEART) {
    const arrive = ease((formation - p.r * .32) / .68);
    const drift = fracture * (110 + p.r * 400);
    let x = lerp((p.r - .5) * 1700, p.x * pulse, arrive);
    let y = lerp(-650 + random(p.id + 61) * 1300, p.y * pulse, arrive);
    let z = lerp(-500 + p.r * 1000, p.z, arrive);
    x += Math.sign(p.x) * drift + Math.sin(p.a * 7) * fracture * 120;
    y += Math.cos(p.a * 4 + t) * drift * .55;
    z += Math.sin(p.id) * fracture * 300;
    const q = project(x, y, z, yaw, scale, cx, cy);
    const front = clamp((180 - q.z) / 350);
    ctx.globalAlpha = alpha * (.18 + .62 * front) * (.45 + .55 * arrive) * (1 - fracture * .36);
    ctx.fillStyle = red || p.x > 30 ? C.red : C.mint;
    const sz = (.85 + p.r * 1.6 + beat * .7) * q.d * scale;
    ctx.fillRect(q.x, q.y, sz, sz);
    if (p.id % 31 === 0) {
      ctx.globalAlpha *= .17; ctx.fillRect(q.x - sz * 2, q.y - sz * 2, sz * 5, sz * 5);
    }
  }
  // Fine contour lines anchor the particle body in volume.
  for (let k = 0; k < 8; k++) {
    const v = .42 + k * .32, rr = Math.sin(v);
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const a = i / 160 * TAU;
      const xx = 16 * Math.pow(Math.sin(a), 3) * rr * 19;
      const yy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * rr * 19;
      const q = project(xx * pulse + Math.sign(xx) * fracture * 200, yy * pulse, Math.cos(v) * 125, yaw, scale, cx, cy);
      if (!i) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.globalAlpha = alpha * formation * (.09 + power * .07) * (1 - fracture);
    ctx.strokeStyle = red ? C.red : C.mint; ctx.lineWidth = .8; ctx.stroke();
  }
  ctx.restore();
}

function waveform(ctx, f, y, color = C.mint, alpha = .45) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.globalAlpha = alpha; ctx.beginPath();
  for (let x = 0; x <= 1760; x += 4) {
    const k = (Math.floor(f * 6 + x / 3)) % SIGNAL.wave.length;
    const dy = SIGNAL.wave[k] * 22;
    if (x === 0) ctx.moveTo(80 + x, y + dy); else ctx.lineTo(80 + x, y + dy);
  }
  ctx.stroke(); ctx.restore();
}

function terminal(ctx, t, f) {
  const lines = [
    ['> establish connection', .18, C.mint],
    ['  endpoint: you', .52, C.dim],
    ['  heartbeat: detected', .85, C.dim],
    ['> allocate a world for two', 1.12, C.white],
  ];
  const zoom = 1 + Math.pow(clamp((t - 1.9) / .5), 2) * .12;
  ctx.save(); ctx.translate(960, 540); ctx.scale(zoom, zoom); ctx.translate(-960, -540);
  ctx.globalAlpha = 1 - fade(t, 2.2, .2);
  text(ctx, '01 / HANDSHAKE', 140, 256, 20, C.dim);
  for (let i = 0; i < lines.length; i++) {
    const [str, start, color] = lines[i];
    const chars = Math.floor(clamp((t - start) / .45) * str.length);
    if (t > start) text(ctx, str.slice(0, chars), 140, 367 + i * 68, i === 3 ? 48 : 36, color);
  }
  if (t > 1.6) {
    const a = fade(t, 1.6, .25); ctx.globalAlpha *= a;
    text(ctx, 'CONNECTED', 143, 736, 19, C.mint);
    line(ctx, 145, 769, 510 + 610 * ease((t - 1.65) / .5), 769, C.mint, .7, 2);
  }
  ctx.globalAlpha = .55;
  const p = .5 + .5 * Math.sin(t * 4);
  glow(ctx, 1550, 465, 160, '#216e5d', .32);
  ctx.strokeStyle = C.mint; ctx.lineWidth = 1;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath(); ctx.ellipse(1550, 465, 65 + r * 29 + p * 9, 65 + r * 29 + p * 9, 0, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = C.mint; ctx.fillRect(1542, 457, 16, 16);
  text(ctx, 'YOU', 1550, 702, 18, C.mint, 400, MONO, 'center');
  ctx.restore();
}

function connected(ctx, t, f) {
  const p = t - 2.4;
  heart(ctx, t, { formation: ease(p / 1.2), scale: .94 + .055 * smooth(p / 4.4), cx: 1260, cy: 482 });
  ctx.save(); ctx.globalAlpha = fade(p, .16, .4);
  text(ctx, '02 / OBJECT: AFFECTION', 140, 244, 20, C.mint);
  text(ctx, 'a world', 130, 405, 108, C.white, 600, SANS);
  text(ctx, 'for two.', 130, 528, 108, C.white, 600, SANS);
  line(ctx, 140, 593, 600, 593, C.dim, .6);
  text(ctx, 'const us = [me, you];', 140, 653, 27, C.mint);
  text(ctx, 'connection.persist();', 140, 703, 27, C.dim);
  ctx.restore();
  const a = fade(p, 1.1, .5);
  line(ctx, 1390, 740, 1470, 794, C.red, a * .45);
  line(ctx, 1470, 794, 1720, 794, C.red, a * .45);
  ctx.globalAlpha = a; text(ctx, 'YOU / ME', 1720, 832, 18, C.red, 400, MONO, 'right'); ctx.globalAlpha = 1;
  if (p > 3.8) {
    ctx.globalAlpha = fade(p, 3.8, .4) * .7;
    text(ctx, 'connection unstable_', 140, 801, 19, C.red); ctx.globalAlpha = 1;
  }
}

function broken(ctx, t, f) {
  const p = t - 6.8;
  const fract = smooth((p - .25) / 3.2);
  heart(ctx, t, { formation: 1, fracture: fract, scale: 1.12 + fract * .3, alpha: 1 - fract * .2, cx: 1220, cy: 475, red: p > 1.05 });
  ctx.save();
  const a = fade(p, .05, .25); ctx.globalAlpha = a;
  text(ctx, '03 / UNHANDLED EXCEPTION', 140, 244, 20, C.red);
  text(ctx, 'you', 129, 434, 162, C.white, 600, SANS);
  text(ctx, '=== null', 134, 550, 83, C.red, 400, MONO);
  text(ctx, 'connection lost.', 140, 655, 29, C.white);
  text(ctx, 'retrying' + '.'.repeat(Math.floor(p * 3) % 4), 140, 708, 25, C.dim);
  ctx.globalAlpha *= fade(p, 1.8, .5);
  text(ctx, 'but the heart keeps running_', 140, 813, 22, C.red);
  ctx.restore();
  const gate = p > 1.0 && (f % 43 < 3 || f % 61 < 2);
  if (gate) {
    for (let k = 0; k < 6; k++) {
      const yy = 220 + random(f + k * 55) * 570;
      const width = 80 + random(f + k * 33) * 620;
      ctx.globalAlpha = .08 + random(k) * .12; ctx.fillStyle = k % 2 ? C.cyan : C.red;
      ctx.fillRect(120 + random(f + k * 19) * 1240, yy, width, 3 + k);
    }
    ctx.globalAlpha = 1;
  }
}

function execute(ctx, t, f) {
  const p = t - 10.6;
  const a = fade(p, 0, .18);
  ctx.save(); ctx.globalAlpha = a;
  text(ctx, '04 / COMPILE THE FEELING', 960, 247, 20, C.red, 400, MONO, 'center');
  const phrase = 'world.execute(me);';
  const count = Math.floor(clamp((p - .1) / 1.1) * phrase.length);
  text(ctx, phrase.slice(0, count), 960, 552, 110, C.white, 500, MONO, 'center');
  if (p < 1.4 && f % 12 < 9) {
    ctx.fillStyle = C.red; ctx.fillRect(1550, 585, 40, 6);
  }
  text(ctx, 'even if it breaks me.', 960, 665, 27, C.red, 400, MONO, 'center');
  const w = 890 * smooth((p - .3) / 1.5);
  line(ctx, 960 - w, 764, 960 + w, 764, C.red, .28);
  ctx.restore();
}

function endcard(ctx, t, f) {
  const p = t - 12.6;
  // One small surviving pulse keeps the ending alive while holding the title.
  heart(ctx, t, { scale: .46, alpha: .85, cx: 1430, cy: 478, red: false });
  ctx.save(); ctx.globalAlpha = fade(p, 0, .2);
  text(ctx, 'MILI', 140, 260, 25, C.mint);
  text(ctx, 'world.', 130, 438, 136, C.white, 600, SANS);
  text(ctx, 'execute(me);', 130, 582, 128, C.white, 500, SANS);
  text(ctx, 'a love letter, compiled.', 142, 697, 25, C.mint);
  line(ctx, 140, 764, 740, 764, C.dim, .6);
  text(ctx, 'VISUAL STUDY 001', 140, 816, 18, C.dim);
  ctx.restore();
}

function furniture(ctx, t, f) {
  ctx.globalAlpha = .75;
  text(ctx, 'W / E', 80, 70, 23, C.mint, 600);
  text(ctx, 'A DIGITAL LOVE STORY', 1840, 70, 18, C.dim, 400, MONO, 'right');
  line(ctx, 80, 100, 1840, 100, C.dim, .32);
  line(ctx, 80, 971, 1840, 971, C.dim, .32);
  const n = t < 2.4 ? '01' : t < 6.8 ? '02' : t < 10.6 ? '03' : t < 12.6 ? '04' : '05';
  text(ctx, `${n} / 05`, 80, 1023, 18, C.dim);
  text(ctx, 'world.execute(me);', 960, 1023, 19, C.dim, 400, MONO, 'center');
  text(ctx, `00:${String(Math.floor(t)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`, 1840, 1023, 18, C.dim, 400, MONO, 'right');
  line(ctx, 80, 972, 80 + 1760 * t / 15, 972, t > 6.8 ? C.red : C.mint, .7, 2);
  ctx.globalAlpha = 1;
}

let scratch;
function finishing(ctx, t, f) {
  const hit = [2.4, 6.8, 10.6, 12.6].some(v => t >= v && t < v + .1);
  if (hit || (t > 7.7 && t < 10.6 && f % 43 < 3)) {
    if (!scratch) { scratch = document.createElement('canvas'); scratch.width = W; scratch.height = H; }
    const s = scratch.getContext('2d'); s.drawImage(ctx.canvas, 0, 0);
    for (let k = 0; k < 7; k++) {
      const y = Math.floor(150 + random(f * 3 + k) * 740);
      const h = 5 + Math.floor(random(f + k * 42) * 18);
      const dx = (random(f + k * 6) - .5) * 110;
      ctx.drawImage(scratch, 0, y, W, h, dx, y, W, h);
    }
    ctx.fillStyle = C.red; ctx.globalAlpha = .07; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
  // Restrained scanlines and fixed grain, without flickering full-screen flashes.
  ctx.fillStyle = '#000'; ctx.globalAlpha = .085;
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  ctx.globalAlpha = .06; ctx.fillStyle = C.white;
  for (let i = 0; i < 1000; i++) ctx.fillRect(random(i + 2090) * W, random(i + 10003) * H, 1, 1);
  ctx.globalAlpha = 1;
  const ending = fade(t, 14.6, .4);
  if (ending) { ctx.globalAlpha = ending; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

export function drawFrame(ctx, f) {
  const t = f / FPS;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  background(ctx, t, SIGNAL.energy[f] || 0, t >= 6.8 && t < 12.6);
  if (t < 2.4) terminal(ctx, t, f);
  else if (t < 6.8) connected(ctx, t, f);
  else if (t < 10.6) broken(ctx, t, f);
  else if (t < 12.6) execute(ctx, t, f);
  else endcard(ctx, t, f);
  waveform(ctx, f, 918, t >= 6.8 && t < 12.6 ? C.red : C.mint, .32);
  furniture(ctx, t, f);
  finishing(ctx, t, f);
}
