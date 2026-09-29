export const STUDIES={opening:{start:0,duration:34.2},geometry:{start:34.2,duration:21.2},sensation:{start:64.3,duration:7.4},roles:{start:93.9,duration:14.65},systems:{start:131,duration:47.83},learning:{start:182.3,duration:3.85}};
// Every edit boundary is an integer video frame. End systems at 178.833333.
STUDIES.systems.duration=2870/60;
export const SAMPLE=new URLSearchParams(location.search).get('film').split('-').at(-1);
export const STUDY=STUDIES[SAMPLE];
if(!STUDY)throw Error('Unknown V11 study');
export const W=1920,H=1080,FPS=60,DURATION=STUDY.duration,FRAMES=Math.round(DURATION*FPS);
export const [CUES,AUDIO,TARGETS,GRAD]=await Promise.all(['../worldme-v8/full.json','../worldme-v10/audio-drive.json','./targets.json','./overflow.json'].map(f=>fetch(new URL(f,import.meta.url)).then(r=>r.json())));
