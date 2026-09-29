import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {createHash} from 'node:crypto';
import {writeFile,readFile,readdir} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu-rasterization']});
const reports=[];
try{
 for(const sample of ['travel','emotion']){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?film=worldme-v6-${sample}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const info=await page.evaluate(()=>({frames:__vibe.frames,fps:__vibe.fps,w:__vibe.w,h:__vibe.h}));
  const anchor=Math.floor(info.frames*.71),hash=x=>createHash('sha256').update(x).digest('hex');
  const first=hash(await page.evaluate(f=>__vibe.snap(f),anchor)),samples=[];
  const q=JSON.parse(await readFile(`src/mv/versions/worldme-v4/${sample}.json`));
  const frames=[...new Set([...Array.from({length:Math.floor(info.frames/15)},(_,i)=>i*15),...q.words.map(w=>Math.round(w.time*60)+5)])].filter(f=>f<info.frames-6).sort((a,b)=>a-b);
  for(const f of frames){
   const s=await page.evaluate(f=>{__vibe.snap(f);const c=document.getElementById('cv').getContext('2d'),p=c.getImageData(70,965,1765,70).data;let bright=0;for(let j=0;j<p.length;j+=16)if(Math.max(p[j],p[j+1],p[j+2])>130)bright++;return {...__worldmeV6,lyricBrightPixels:bright};},f);
   if(s.camera.eye.some(v=>!Number.isFinite(v))||s.lyricBrightPixels<80)throw Error('Camera/lyric check failed');samples.push(s);
  }
  const second=hash(await page.evaluate(f=>__vibe.snap(f),anchor));
  const audio=await page.evaluate(async sample=>{const c=new AudioContext(),raw=await fetch(`/src/mv/versions/worldme-v4/${sample}.wav`).then(r=>r.arrayBuffer()),a=await c.decodeAudioData(raw);const result={duration:a.duration,channels:a.numberOfChannels,sampleRate:a.sampleRate};await c.close();return result;},sample);
  const report={sample,...info,audio,deterministic:first===second,errors,samples,limitation:'CTC vocal timing is estimated, not human listening verified. Focus uses depth-dependent sprite/atlas blur, not a physically based lens.'};reports.push(report);
  if(errors.length||first!==second||Math.abs(audio.duration-info.frames/info.fps)>.001||audio.channels!==2)throw Error(`QA failed ${sample}`);
  if(sample==='emotion'&&new Set(samples.map(s=>s.level)).size!==7)throw Error('Missing departure levels');
  if(sample==='emotion'){
   const finals=samples.filter(s=>s.level===6&&!s.iso);
   if(finals.some(s=>s.terminalPalette.text!=='#ff0927'||s.stdout.colour!=='#ff0927'))throw Error('Final characters must all be red');
   if(new Set(finals.map(s=>s.inverted)).size!==2)throw Error('Electronic inversions absent');
   if(!samples.some(s=>s.interference&&s.points>14000))throw Error('Interference field absent');
   const mono=samples.filter(s=>s.level>=2&&s.level<=5);if(mono.some(s=>s.terminalPalette.syntax))throw Error('Syntax colours survived monochrome switch');
   if(Math.max(...finals.map(s=>s.windows))<50)throw Error('Window burst absent');
  }
  if(sample==='travel'){
   const dives=samples.filter(s=>s.time>8&&s.time<9.5);if(Math.max(...dives.map(s=>s.speed))<140)throw Error('Acceleration missing');
   if(!samples.some(s=>s.material==='memory records')||!samples.some(s=>s.material==='context paths')||!samples.some(s=>s.helixPitch===4.5))throw Error('Travel layers absent');
  }
  console.log(JSON.stringify({sample,...info,audio,deterministic:first===second,phases:[...new Set(samples.map(s=>s.phase))],minimumLyricPixels:Math.min(...samples.map(s=>s.lyricBrightPixels))}));await page.close();
 }
 const manifest=JSON.parse(await readFile('docs/worldme-v6/director.json'));
 if(manifest.segments.length!==38||(await readdir('docs/worldme-v6/segments')).length!==38)throw Error('Incomplete script');
 for(let i=0;i<38;i++){const s=manifest.segments[i];if(!s.colour||s.beats.length<3||s.end<=s.start||(i&&s.start!==manifest.segments[i-1].end))throw Error(`Bad section ${s.id}`);}
 const page=await browser.newPage();await page.setViewport({width:1440,height:1050});
 await page.goto(`http://127.0.0.1:${port}/docs/worldme-v6/review.html`,{waitUntil:'networkidle0'});
 const layout=await page.evaluate(()=>({articles:document.querySelectorAll('article').length,notes:document.querySelectorAll('textarea').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 if(layout.articles!==38||layout.notes!==38||layout.overflow)throw Error('Review board layout failed');
 await page.screenshot({path:'output/worldme-v6-review-board.png'});
 await page.locator('textarea[data-id="S12"]').fill('QA temporary note');await page.reload();
 const saved=await page.$eval('textarea[data-id="S12"]',e=>e.value);if(saved!=='QA temporary note')throw Error('Notes persistence failed');
 await page.evaluate(()=>localStorage.removeItem('worldme-v6-director-notes'));
 reports.push({director:{sections:38,continuousCoverage:216.9,...layout,notesPersistence:true}});await page.close();
}finally{await writeFile('output/worldme-v6-qa.json',JSON.stringify(reports,null,2));await browser.close();server.close();}
