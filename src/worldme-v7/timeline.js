export const SAMPLE=new URLSearchParams(location.search).get('film')?.split('-').at(-1)||'travel';
if(!['travel','emotion','chorus','biology'].includes(SAMPLE))throw Error('Unknown v7 sample');
const old=['travel','emotion'].includes(SAMPLE);
export const CUES=await fetch(new URL(`${old?'../worldme-v4/':'./'}${SAMPLE}.json`,import.meta.url)).then(r=>r.json());
export const ELECTRONIC=await fetch(new URL('../worldme-v6/electronic.json',import.meta.url)).then(r=>r.json());
export const W=1920,H=1080,FPS=60,DURATION=CUES.duration,FRAMES=Math.round(DURATION*FPS);
