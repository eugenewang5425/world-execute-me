import {SAMPLE} from './timeline.js';
export async function renderAudioWav(){const dir=['travel','emotion'].includes(SAMPLE)?'../worldme-v4/':'./';const bytes=new Uint8Array(await fetch(new URL(`${dir}${SAMPLE}.wav`,import.meta.url)).then(r=>r.arrayBuffer()));let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s);}
