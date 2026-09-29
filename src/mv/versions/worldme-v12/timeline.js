export const STUDIES={opening:{start:0,duration:34.2},boundary:{start:145.2,duration:7.7},ending:{start:198.2,duration:18.7}};
export const SAMPLE=new URLSearchParams(location.search).get('film').split('-').at(-1);
export const STUDY=STUDIES[SAMPLE];if(!STUDY)throw Error('Unknown V12 study');
export const W=1920,H=1080,FPS=60,DURATION=STUDY.duration,FRAMES=Math.round(DURATION*FPS);
export const [CUES,AUDIO]=await Promise.all(['../worldme-v8/full.json','../worldme-v10/audio-drive.json'].map(f=>fetch(new URL(f,import.meta.url)).then(r=>r.json())));
export const FINAL_WORD=211.23,IMPACT=12679/60; // first strong audio attack inside the final word
