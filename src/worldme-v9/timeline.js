export const STUDIES={geometry:{start:34.2,duration:15.3,title:'几何关系'},execution:{start:152.9,duration:14.1,title:'进程分叉'},love:{start:182.3,duration:16.3,title:'学习与囚禁'}};
export const SAMPLE=new URLSearchParams(location.search).get('film').split('-').at(-1);
export const STUDY=STUDIES[SAMPLE];if(!STUDY)throw Error('Unknown reference study');
export const CUES=await fetch(new URL('../worldme-v8/full.json',import.meta.url)).then(r=>r.json());
export const W=1920,H=1080,FPS=60,DURATION=STUDY.duration,FRAMES=Math.round(DURATION*FPS);
