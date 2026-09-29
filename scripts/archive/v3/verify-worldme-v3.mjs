import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
const cues=JSON.parse(await readFile('src/mv/versions/worldme-v3/cues.json','utf8'));
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu-rasterization','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/index.html?film=worldme-v3&render=1`,{waitUntil:'networkidle0'});
 await page.waitForFunction('window.__vibe?.ready');
 const info=await page.evaluate(()=>({frames:__vibe.frames,fps:__vibe.fps,w:__vibe.w,h:__vibe.h}));
 const hash=x=>createHash('sha256').update(x).digest('hex');
 const anchors=[150,385,616,783,846],first=[];
 for(const f of anchors)first.push(hash(await page.evaluate(f=>__vibe.snap(f),f)));
 const transitions=[];
 for(const idx of [6,8,10,19,20,24,26,29,31,35,38,39,40]){
  const at=Math.ceil(cues.words[idx].time*60),pair=[];
  for(const f of [at-1,at,at+6]){
   const data=await page.evaluate(f=>{__vibe.snap(f);return {...window.__worldmeV3Cue,frame:f};},f);
   pair.push(data);
  }
  transitions.push({cue:cues.words[idx].word,cueTime:cues.words[idx].time,frames:pair});
 }
 const deterministic=[];
 for(let i=anchors.length-1;i>=0;i--){
  const f=anchors[i],second=hash(await page.evaluate(f=>__vibe.snap(f),f));
  deterministic.push({frame:f,equal:first[i]===second});
 }
 const audio=await page.evaluate(async()=>{const raw=await fetch('/src/mv/versions/worldme-v3/excerpt.wav').then(r=>r.arrayBuffer());const c=new AudioContext();const a=await c.decodeAudioData(raw);const r={duration:a.duration,channels:a.numberOfChannels,sampleRate:a.sampleRate};await c.close();return r;});
 const report={...info,audio,deterministic,transitions,errors,alignmentLimit:'CTC-derived onset estimates with long-word corrections; not human listening certified.'};
 await writeFile('output/worldme-v3-qa.json',JSON.stringify(report,null,2));
 if(deterministic.some(x=>!x.equal)||errors.length||info.frames!==888||Math.abs(audio.duration-14.8)>.001||audio.channels!==2)throw new Error(JSON.stringify(report));
 console.log(JSON.stringify({frames:info.frames,fps:info.fps,audio,randomAccessDeterministic:true,checkedTransitions:transitions.length,errors},null,2));
}finally{await browser.close();server.close();}
