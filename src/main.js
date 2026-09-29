import {frameCanvas} from './render-resolution.js';
const params = new URLSearchParams(location.search);
const FILM = params.get('film') || 'worldme-v13-opening';
if (!params.has('film')) { params.set('film', FILM); history.replaceState(null, '', '?' + params); }
const folder = FILM.replace(/^(worldme-v\d+)-.+$/, '$1');
if (!/^worldme(?:-preview|-v(?:[2-9]|1[0-3]))?$/.test(folder)) throw Error('Unknown MV scene');
const mod = {
  tl: await import('./' + folder + '/timeline.js'),
  draw: (await import('./' + folder + '/anim.js')).drawFrame,
  audio: folder === 'worldme' ? async () => '' : () => import('./' + folder + '/music.js').then(m => m.renderAudioWav()),
};
const { tl, draw } = mod;
const { FPS, FRAMES, W, H } = tl;

const cv = frameCanvas(W, H, document.getElementById('cv'));
const ctx = cv.getContext('2d', { alpha: false });
const isRenderMode = new URLSearchParams(location.search).has('render');
if (isRenderMode) document.body.classList.add('render');

// ---------- 播放状态 ----------
let cur = 0, playing = false, lastTs = 0, audioMissing = false;
let audioCtx = null, gainNode = null, srcNode = null, audioBuf = null, muted = false;

async function ensureAudio() {
  if (!audioBuf) {
    const b64 = await mod.audio();
    const bin = atob(b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    audioBuf = await (audioCtx ?? new AudioContext()).decodeAudioData(u8.buffer);
    if (!audioCtx) { audioCtx = new AudioContext(); }
  }
  if (!gainNode) {
    gainNode = audioCtx.createGain();
    gainNode.gain.value = muted ? 0 : 1;
    gainNode.connect(audioCtx.destination);
  }
}

function startAudioAt(offsetSec) {
  stopAudio();
  srcNode = audioCtx.createBufferSource();
  srcNode.buffer = audioBuf;
  srcNode.connect(gainNode);
  srcNode.start(0, Math.max(0, offsetSec));
}
function stopAudio() {
  if (srcNode) { try { srcNode.stop(); } catch {} srcNode = null; }
}

function render() {
  draw(ctx, Math.min(FRAMES - 1, Math.floor(cur)));
  if (!isRenderMode) updateHud();
}

const $ = (id) => document.getElementById(id);
const btnPlay = $('play'), scrub = $('scrub'), tc = $('tc'), btnMute = $('mute');

function updateHud() {
  const f = Math.floor(cur);
  scrub.max = FRAMES - 1;
  scrub.value = f;
  tc.textContent = `f ${String(f).padStart(3, '0')} / ${FRAMES} · ${(f / FPS).toFixed(2)}s · ${FILM}`;
  btnPlay.textContent = playing ? '⏸' : '▶';
}

async function togglePlay() {
  if (playing) {
    playing = false; stopAudio();
  } else {
    if (!audioMissing) {
      try { await ensureAudio(); } catch {
        audioMissing = true;
        $('hint').textContent = '未找到可用音轨，当前为静音预览。请参照 README 准备本地音轨后刷新。';
        btnMute.textContent = '🔇';
      }
    }
    if (audioCtx?.state === 'suspended') await audioCtx.resume();
    if (cur >= FRAMES - 1) cur = 0;
    playing = true;
    if (audioBuf) startAudioAt(cur / FPS);
    lastTs = performance.now();
  }
  updateHud();
}

function seekTo(f) {
  cur = Math.max(0, Math.min(FRAMES - 1, f));
  if (playing) if (audioBuf) startAudioAt(cur / FPS);
  render();
}

if (!isRenderMode) {
  btnPlay.addEventListener('click', togglePlay);
  $('reset').addEventListener('click', () => seekTo(0));
  scrub.addEventListener('input', () => seekTo(+scrub.value));
  btnMute.addEventListener('click', () => {
    muted = !muted;
    if (gainNode) gainNode.gain.value = muted ? 0 : 1;
    btnMute.textContent = muted ? '🔇' : '🔊';
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowRight') seekTo(cur + (e.shiftKey ? 10 : 1));
    else if (e.code === 'ArrowLeft')  seekTo(cur - (e.shiftKey ? 10 : 1));
  });
}

function loop(ts) {
  if (playing) {
    cur += ((ts - lastTs) / 1000) * FPS;
    lastTs = ts;
    if (cur >= FRAMES - 1) { cur = FRAMES - 1; playing = false; stopAudio(); }
    render();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
render();

// ---------- 渲染桥 ----------
window.__vibe = {
  ready: true,
  frames: FRAMES,
  fps: FPS,
  w: cv.width, h: cv.height,
  snap(f) {
    draw(ctx, Math.max(0, Math.min(FRAMES - 1, Math.floor(f))));
    return cv.toDataURL('image/png');
  },
  async audioWav() {
    return mod.audio();
  },
};
