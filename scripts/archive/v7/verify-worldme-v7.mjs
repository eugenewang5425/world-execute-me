import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {createHash} from 'node:crypto';
import {writeFile,readFile,readdir} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
import {camera} from '../../../src/mv/versions/worldme-v5/world.js';
import {facingBasis} from '../../../src/mv/versions/worldme-v7/panels.js';
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu','--enable-gpu-rasterization']});
const reports=[],check=(v,msg)=>{if(!v)throw Error(msg);};
try{
 for(const sample of ['travel','chorus','biology','emotion']){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?film=worldme-v7-${sample}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const info=await page.evaluate(()=>({frames:__vibe.frames,fps:__vibe.fps,w:__vibe.w,h:__vibe.h}));
  const anchor=Math.floor(info.frames*.71),hash=x=>createHash('sha256').update(x).digest('hex');
  const firstImage=await page.evaluate(f=>__vibe.snap(f),anchor),first=hash(firstImage),samples=[];
  const base=['travel','emotion'].includes(sample)?'worldme-v4':'worldme-v7';
  const q=JSON.parse(await readFile(`src/${base}/${sample}.json`));
  const frames=[...new Set([...Array.from({length:Math.ceil(info.frames/15)},(_,i)=>i*15),...q.words.map(w=>Math.round(w.time*60)+5),...([.3,1.65,4.7,5.5].map(t=>Math.round(t*60)))])].filter(f=>f<info.frames-6).sort((a,b)=>a-b);
  for(const f of frames){
   const s=await page.evaluate(f=>{__vibe.snap(f);const c=document.getElementById('cv').getContext('2d'),p=c.getImageData(70,965,1765,70).data;let detail=0;for(let j=4;j<p.length;j+=16)if(Math.max(Math.abs(p[j]-p[j-4]),Math.abs(p[j+1]-p[j-3]),Math.abs(p[j+2]-p[j-2]))>25)detail++;return {...__worldmeV7,lyricEdgePixels:detail};},f);
   check(s.renderer.includes('NVIDIA GeForce RTX 5070'),'Unexpected GPU');
   check(s.depthOfField?.startsWith('depth-texture')&&s.camera.dofStrength>0,'Depth-based focus pass missing');
   check(s.camera.eye.every(Number.isFinite),'Invalid camera');
   check(s.stdout.rows===1&&!s.stdout.background&&s.stdout.glow&&!s.topHud,'Subtitle/HUD regression');
   check(s.stdout.terminalStyle==='PowerShell'&&s.stdout.prompt.startsWith('PS C:'),'PowerShell prompt missing');
   check(s.lyricEdgePixels>30,'No visible subtitle detail');
   const cam=camera(s.camera.eye,s.camera.target,s.camera.roll,s.camera.fov),basis=facingBasis(cam),length=Math.hypot(...basis.normal),direction=cam.eye.map((v,i)=>(v-cam.target[i])/Math.hypot(...cam.eye.map((x,k)=>x-cam.target[k])));
   check(Math.abs(length-1)<1e-5&&basis.normal.reduce((n,v,i)=>n+v*direction[i],0)>.99999,'Billboard not camera-facing');
   samples.push(s);
  }
  const secondImage=await page.evaluate(f=>__vibe.snap(f),anchor),second=hash(secondImage);
  const audio=await page.evaluate(async ({sample,base})=>{const c=new AudioContext(),raw=await fetch(`/src/${base}/${sample}.wav`).then(r=>r.arrayBuffer()),a=await c.decodeAudioData(raw);const result={duration:a.duration,channels:a.numberOfChannels,sampleRate:a.sampleRate};await c.close();return result;},{sample,base});
  const repeatability=await page.evaluate(async([a,b])=>{
   const images=await Promise.all([a,b].map(src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.src=src;})));
   const cv=document.createElement('canvas');cv.width=images[0].width;cv.height=images[0].height;const c=cv.getContext('2d',{willReadFrequently:true});
   const data=images.map(im=>{c.clearRect(0,0,cv.width,cv.height);c.drawImage(im,0,0);return c.getImageData(0,0,cv.width,cv.height).data;});
   let maximumChannelDifference=0,changedPixels=0;for(let i=0;i<data[0].length;i+=4){let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(data[0][i+k]-data[1][i+k]));if(d)changedPixels++;maximumChannelDifference=Math.max(maximumChannelDifference,d);}
   return {maximumChannelDifference,changedPixels,fraction:changedPixels/(cv.width*cv.height)};
  },[firstImage,secondImage]);
  // NVIDIA's subpixel blending can differ by 1/255 in a few pixels after a
  // random seek. Preserve exact-hash evidence and tightly bound that drift.
  check(!errors.length&&repeatability.maximumChannelDifference<=1&&repeatability.fraction<.001&&Math.abs(audio.duration-info.frames/info.fps)<.001&&audio.channels===2,`Decode/timing/repeatability failed ${sample}: ${JSON.stringify(repeatability)}`);
  if(sample==='travel'){
   check(samples.filter(s=>s.geometryMorph!==undefined).every(s=>s.spiralObjects===1),'Duplicate spiral objects');
   check(samples.some(s=>s.geometryMorph===0)&&samples.some(s=>s.geometryMorph===1),'Morph range incomplete');
   check(samples.some(s=>s.material==='context paths')&&samples.some(s=>s.material==='memory records'),'Memory layers absent');
   const eras=samples.filter(s=>s.era),ad=eras.filter(s=>s.era.label.startsWith('A.D.')),bc=eras.filter(s=>s.era.label.startsWith('B.C.'));
   check(ad.length&&bc.length&&Math.max(...ad.map(s=>s.time))<Math.min(...bc.map(s=>s.time)),'Era overlap/order');
   check(ad.every(s=>s.era.position[0]===.382&&s.era.position[1]===.382)&&bc.every(s=>s.era.position[0]===.618&&s.era.position[1]===.618)&&eras.every(s=>s.era.colour==='#ffffff'),'Era placement/colour');
   check(new Set(ad.map(s=>s.era.year)).size>1&&new Set(bc.map(s=>s.era.year)).size>1&&eras.every((s,i)=>s.era.year>0&&(!i||s.era.signedYear<eras[i-1].era.signedYear)),'Years must run backward without year zero');
  }
  if(sample==='emotion'){
   const opening=samples.find(s=>s.time===.3);check(opening.mePresence===0&&opening.youPresence===1,'Opening must show only you');
   check(new Set(samples.map(s=>s.level)).size===7,'Departure levels missing');
   const finals=samples.filter(s=>s.level===6&&!s.iso);check(finals.every(s=>s.terminalPalette.text==='#ff0927'&&s.stdout.colour==='#ff0927'),'Final red text');
   check(new Set(finals.map(s=>s.inverted)).size===2&&Math.max(...finals.map(s=>s.windows))>=50,'Electronic inversion/window burst');
   check(samples.some(s=>s.interference&&s.points>14000),'Interference absent');
  }
  if(sample==='chorus'){
   const space=samples.filter(s=>s.continuousSpace);check(space.length>10&&Math.max(...space.map(s=>s.camera.eye[2]))>8&&Math.min(...space.map(s=>s.camera.eye[2]))<-9,'Long-scene camera must move into the world');
  }
  check(samples.some(s=>s.keywordPolarity?.scope==='whole frame'),'Missing semantic full-frame inversion');
  const report={sample,...info,audio,byteIdentical:first===second,repeatability,errors,samples,limitation:'CTC timing is estimated, not human listening verified. Depth-of-field is a 32-tap screen-space depth pass, not a physically traced lens. Random seeks allow maximum 1/255 channel drift in less than 0.1 percent of pixels.'};reports.push(report);
  console.log(JSON.stringify({sample,...info,audio,gpu:samples[0].renderer,byteIdentical:first===second,repeatability,phases:[...new Set(samples.map(s=>s.phase))]}));await page.close();
 }
 const manifest=JSON.parse(await readFile('docs/worldme-v7/director.json'));
 check(manifest.segments.length===38&&(await readdir('docs/worldme-v7/segments')).length===38,'Incomplete script');
 for(let i=0;i<38;i++){const s=manifest.segments[i];check(s.colour&&s.beats.length>=3&&s.end>s.start&&(!i||s.start===manifest.segments[i-1].end),`Bad section ${s.id}`);}
 const page=await browser.newPage();await page.setViewport({width:1440,height:1050});
 await page.goto(`http://127.0.0.1:${port}/docs/worldme-v7/review.html`,{waitUntil:'networkidle0'});
 const layout=await page.evaluate(()=>({articles:document.querySelectorAll('article').length,notes:document.querySelectorAll('textarea').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 check(layout.articles===38&&layout.notes===38&&!layout.overflow,'Review layout');
 await page.screenshot({path:'output/worldme-v7-review-board.png'});
 await page.locator('textarea[data-id="S12"]').fill('QA temporary note');await page.reload();check(await page.$eval('textarea[data-id="S12"]',e=>e.value)==='QA temporary note','Note persistence');
 await page.evaluate(()=>localStorage.removeItem('worldme-v7-director-notes'));reports.push({director:{sections:38,...layout,notesPersistence:true}});await page.close();
}finally{await writeFile('output/worldme-v7-qa.json',JSON.stringify(reports,null,2));await browser.close();server.close();}
