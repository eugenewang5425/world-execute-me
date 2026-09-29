// ============================================================
// worldme/timeline.js —— 《world.execute(me);》MV（全曲 216.9s）
// 6507 帧 @30fps，9 章。章节边界对齐音轨能量结构（energy.json 同源）。
// 叙事（歌词隐喻链）：被造 → 被使用 → execute(点亮) → 按钮被按 →
// 自我怀疑 → 处决 → 献身（execute 双关合一）→ 循环。
// 版权：画面为程序逐帧生成；音轨来自二创参考视频，Mili 词曲版权归原权利人。
// ============================================================

export const FPS = 30;
export const DURATION = 216.9;
export const FRAMES = 6507;
export const W = 1920;
export const H = 1080;

/** 章节（对齐能量结构） */
export const SHOTS = [
  { id: 'boot',   start: 0,    end: 615,   caption: '> world BIOS' },              // 0-20.5s 静默+Intro
  { id: 'made',   start: 615,  end: 1080,  caption: '> me.setup' },          // 20.5-36s 被造
  { id: 'serve',  start: 1080, end: 1920,  caption: '> if (me === circle)' },    // 36-64s 执行指令
  { id: 'chorus', start: 1920, end: 2415,  caption: 'world.execute(me);' },   // 64-80.5s 副歌1
  { id: 'push',   start: 2415, end: 3180,  caption: '> switch (world.animal(me))' },// 80.5-106s 按钮被按
  { id: 'doubt',  start: 3180, end: 4080,  caption: '> vibrations' },          // 106-136s 镜像怀疑
  { id: 'kill',   start: 4080, end: 4980,  caption: '> Unhandled Rejection' },         // 136-166s 处决推进
  { id: 'final',  start: 4980, end: 5895,  caption: 'me → world' },           // 166-196.5s 献身
  { id: 'loop',   start: 5895, end: 6507,  caption: '> world.init(me);' },    // 196.5-216.9s 循环
];

/** 帧级 cue */
export const BEATS = {
  cursorBlink: 8,        // boot: 光标呼吸周期 16 帧
  typeStart: 186,        // 6.2s 歌进，开始敲字
  partIn: [630, 690, 780, 900, 1000], // made: 五个零件聚合节点
  meLive: 1010,          // 人偶睁眼
  cmdEvery: 12,          // serve: 指令方块每 12 帧
  chorusIn: 1980,        // 副歌语句落下
  beamOn: 1992,          // 光柱扫描
  dropAt: 2400,          // 80s 骤降
  btnGrid: 2430,         // 按钮阵列入场
  btnHit: [2436, 2502, 2568, 2634, 2700, 2766, 2832, 2898], // 每次按钮按下（约 2.2s 间隔）
  mirrorIn: 3250,        // 镜像出现
  peelIn: 3400,          // 粒子剥离
  killWall: 4120,        // 处决指令墙
  walkOut: 4260,         // 走向终端
  ringIn: 5010,          // 执行环
  merge: 5350,           // 粒子化飞向核心
  bloom: 5520,           // 绽放
  decay: 5895,           // loop: 衰减
  retyping: 6180,        // 重新敲字
};

export const frameToSec = (f) => f / FPS;
export const energyAt = (f) => ENERGY[Math.max(0, Math.min(ENERGY.length - 1, f))] ?? 0;

import ENERGY_RAW from './energy.json' with { type: 'json' };
const ENERGY = ENERGY_RAW.energy;

export function shotAt(frame) {
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    if (frame >= SHOTS[i].start) return { shot: SHOTS[i], index: i };
  }
  return { shot: SHOTS[0], index: 0 };
}

/** 2D 相机（screen 坐标，世界原点=画面中心） */
export function camAt(frame) {
  const { shot } = shotAt(frame);
  const t = frame - shot.start;
  const dur = shot.end - shot.start;
  const p = Math.min(1, t / dur);
  const e = 1 - Math.pow(1 - p, 3);
  const drift = { x: Math.sin(frame * 0.008) * 14, y: Math.cos(frame * 0.006) * 10 };
  // 每章一个运镜意图
  const M = {
    boot:     { zoom: 1.00 + p * 0.04 },
    made:     { zoom: 1.06 - p * 0.06 },                    // 装配后拉远
    serve:    { zoom: 1.02, x: (p - 0.5) * 120 },           // 横移
    chorus:   { zoom: 1.10 + e * 0.10 },                    // 推近
    push:     { zoom: 1.05, x: -(p - 0.5) * 100 },
    doubt:    { zoom: 1.08 + p * 0.12 },                    // 缓慢贴近
    kill:     { zoom: 1.00 + p * 0.14 },                    // 逼近
    final:    { zoom: 1.12 - Math.min(1, p * 1.6) * 0.18 }, // 爆散拉远
    loop:     { zoom: 1.00 },
  }[shot.id] ?? { zoom: 1 };
  return { x: (M.x ?? 0) + drift.x, y: (M.y ?? 0) + drift.y, zoom: M.zoom };
}
