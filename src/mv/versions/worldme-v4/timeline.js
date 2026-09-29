export const SAMPLE=new URLSearchParams(location.search).get('film')?.split('-').at(-1)||'travel';
if(!['travel','understand','emotion'].includes(SAMPLE))throw Error('Unknown spatial study');
export const CUES=await fetch(new URL(`./${SAMPLE}.json`,import.meta.url)).then(r=>r.json());
export const W=1920,H=1080,FPS=60,DURATION=CUES.duration,FRAMES=Math.round(DURATION*FPS);
