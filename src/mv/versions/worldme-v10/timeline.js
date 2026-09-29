export const STUDIES={sensation:{start:64.3,duration:7.4},collapse:{start:123.55,duration:29.35},learning:{start:182.3,duration:3.85}};
export const SAMPLE=new URLSearchParams(location.search).get('film').split('-').at(-1);
export const STUDY=STUDIES[SAMPLE];
if(!STUDY)throw Error('Unknown V10 study');
export const W=1920,H=1080,FPS=60,DURATION=STUDY.duration,FRAMES=Math.round(DURATION*FPS);
export const [CUES,LEARN,GRAD,AUDIO]=await Promise.all(['../worldme-v8/full.json','./learning.json','./gradient.json','./audio-drive.json'].map(file=>fetch(new URL(file,import.meta.url)).then(r=>r.json())));
