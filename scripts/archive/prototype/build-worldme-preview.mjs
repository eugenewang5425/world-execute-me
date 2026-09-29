import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { AUDIO_START, DURATION, FRAMES, FPS } from '../../../src/mv/versions/worldme-preview/timeline.js';

const root = PROJECT_ROOT;
const target = path.join(root, 'src/mv/versions/worldme-preview');
const result = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(AUDIO_START),
  '-i', path.join(root, '.tools/ref/song.wav'), '-t', String(DURATION), '-vn',
  '-af', 'afade=t=in:d=0.045,afade=t=out:st=14.55:d=0.45', '-ar', '48000', '-ac', '1',
  '-c:a', 'pcm_s16le', path.join(target, 'excerpt.wav')], { stdio: 'inherit' });
if (result.status) throw new Error('Audio extraction failed');
const wav = await readFile(path.join(target, 'excerpt.wav'));
let offset = 12, data;
while (offset + 8 <= wav.length) {
  const size = wav.readUInt32LE(offset + 4);
  if (wav.toString('ascii', offset, offset + 4) === 'data') { data = wav.subarray(offset + 8, offset + 8 + size); break; }
  offset += 8 + size + (size % 2);
}
if (!data) throw new Error('WAV data chunk not found');
const samples = new Int16Array(data.buffer, data.byteOffset, data.length / 2);
const rms = Array.from({ length: FRAMES }, (_, f) => {
  let sum = 0; const n = 48000 / FPS;
  for (let i = f * n; i < (f + 1) * n && i < samples.length; i++) sum += (samples[i] / 32768) ** 2;
  return Math.sqrt(sum / n);
});
const peak = Math.max(...rms);
const energy = rms.map(x => Number((x / peak).toFixed(4)));
const attack = energy.map((x, i) => Number(Math.max(0, x - (energy[Math.max(0, i - 2)] || 0)).toFixed(4)));
const wave = Array.from({ length: 4096 }, (_, i) => Number((samples[Math.floor(i / 4096 * samples.length)] / 32768).toFixed(4)));
await writeFile(path.join(target, 'signal.json'), JSON.stringify({ fps: FPS, sourceStart: AUDIO_START, energy, attack, wave }));
console.log(`Prepared ${DURATION}s audio and ${FRAMES} frame envelopes, source ${AUDIO_START}-${AUDIO_START + DURATION}s.`);
