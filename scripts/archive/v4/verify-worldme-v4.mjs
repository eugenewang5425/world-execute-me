import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu-rasterization']});
const reports=[];
try{
 for(const sample of ['travel','understand','emotion']){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?film=worldme-v4-${sample}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const info=await page.evaluate(()=>({frames:__vibe.frames,fps:__vibe.fps,w:__vibe.w,h:__vibe.h}));
  const anchor=Math.floor(info.frames*.71),hash=x=>createHash('sha256').update(x).digest('hex');
  const first=hash(await page.evaluate(f=>__vibe.snap(f),anchor)),samples=[];
  for(let f=0;f<info.frames-6;f+=30){
   samples.push(await page.evaluate(f=>{__vibe.snap(f);const c=document.getElementById('cv').getContext('2d'),p=c.getImageData(70,965,1765,70).data;let bright=0;for(let j=0;j<p.length;j+=16)if(Math.max(p[j],p[j+1],p[j+2])>130)bright++;return {...window.__worldmeV4,lyricBrightPixels:bright};},f));
  }
  const second=hash(await page.evaluate(f=>__vibe.snap(f),anchor));
  const audio=await page.evaluate(async sample=>{const c=new AudioContext(),raw=await fetch(`/src/mv/versions/worldme-v4/${sample}.wav`).then(r=>r.arrayBuffer()),a=await c.decodeAudioData(raw);const result={duration:a.duration,channels:a.numberOfChannels,sampleRate:a.sampleRate};await c.close();return result;},sample);
  const report={sample,...info,audio,deterministic:first===second,errors,samples,limitation:'CTC vocal timing is an estimate, not human listening verified.'};reports.push(report);
  if(errors.length||first!==second||Math.abs(audio.duration-info.frames/info.fps)>.001||audio.channels!==2||samples.some(s=>s.lyricBrightPixels<80))throw Error(`QA failed ${sample}: ${JSON.stringify({errors,deterministic:first===second,minimumLyricPixels:Math.min(...samples.map(s=>s.lyricBrightPixels))})}`);
  console.log(JSON.stringify({sample,...info,audio,deterministic:first===second,maxParticles:Math.max(...samples.map(s=>s.points)),maxGlyphs:Math.max(...samples.map(s=>s.glyphs)),minimumLyricPixels:Math.min(...samples.map(s=>s.lyricBrightPixels)),renderer:samples[0].renderer}));
  await page.close();
 }
}finally{await writeFile('output/worldme-v4-qa.json',JSON.stringify(reports,null,2));await browser.close();server.close();}
