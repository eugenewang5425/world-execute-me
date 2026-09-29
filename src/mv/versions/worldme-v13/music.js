import {SAMPLE} from './timeline.js';
export async function renderAudioWav(){const b=new Uint8Array(await fetch(new URL(`./${SAMPLE}.wav`,import.meta.url)).then(r=>r.arrayBuffer()));let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s);}
