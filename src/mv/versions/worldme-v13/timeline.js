export const STUDIES={opening:{start:0,duration:34.2},geometry:{start:34.2,duration:20.1},training:{start:127.3,duration:3.7},execution:{start:152.9,duration:14.1},love:{start:186.15,duration:30.75}};
export const SAMPLE=new URLSearchParams(location.search).get('film').split('-').at(-1);
export const STUDY=STUDIES[SAMPLE];if(!STUDY)throw Error('Unknown V13 study');
export const W=1920,H=1080,FPS=60,DURATION=STUDY.duration,FRAMES=Math.round(DURATION*FPS);
export const [CUES,AUDIO]=await Promise.all(['../worldme-v8/full.json','../worldme-v10/audio-drive.json'].map(f=>fetch(new URL(f,import.meta.url)).then(r=>r.json())));
export const FINAL_WORD=211.23,IMPACT=12679/60;
