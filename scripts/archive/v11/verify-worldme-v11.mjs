import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {startServer} from '../../../serve.mjs';
const studies={opening:[0,2052],geometry:[34.2,1272],sensation:[64.3,444],roles:[93.9,879],systems:[131,2870],learning:[182.3,231]};
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
const report={passed:false,studies:[],constraints:{}};
try{
 for(const [study,[start,frames]]of Object.entries(studies)){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${port}/?film=worldme-v11-${study}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const check=new Set([0,frames-1]);for(let f=0;f<frames;f+=9)check.add(f);
  // Dense checks around contact, role switches, shutter, NaN, HALT, native scripts and attacks.
  for(const t of [42.97,53.35,54.3,55.39,66.1,67.12,96.27,103.71,132.74,141.25,145.85,152.58,157.61,164.09,164.57,165.05,165.47,165.95,166.25,170.55,174.27,177.99,185.55])for(let j=-2;j<=7;j++){let f=Math.round((t-start)*60)+j;if(f>=0&&f<frames)check.add(f);}
  let maxCursor=0,minContrast=255,phases=new Set(),lastLoss=Infinity;
  for(const f of [...check].sort((a,b)=>a-b)){
   const v=await page.evaluate(f=>{__vibe.snap(f);let s=__worldmeV11,c=document.querySelector('canvas').getContext('2d'),x=Math.floor(s.stdout.cursorX),a=c.getImageData(x+5,988,1,1).data,b=c.getImageData(80,1050,1,1).data;return {s,contrast:Math.max(...[0,1,2].map(i=>Math.abs(a[i]-b[i])))}},f),s=v.s;
   assert.ok(s.renderer.includes('RTX 5070'));assert.equal(s.stdout.rows,1);assert.ok(s.stdout.cursorX<1830);assert.ok(v.contrast>100);if(s.camera)assert.ok(s.camera.eye.every(Number.isFinite));
   if(s.noSlipResidual!==undefined)assert.ok(Math.abs(s.noSlipResidual)<1e-8);
   if(s.tangentResidual!==undefined)assert.ok(Math.abs(s.tangentResidual)<1e-8);
   if(s.upper!==undefined)assert.ok(s.value<s.upper);
   if(s.boxHalfExtent)assert.ok(s.mePosition.every(v=>Math.abs(v)+s.sphereRadius<=s.boxHalfExtent));
   if(study==='learning'){assert.ok(s.loss<=lastLoss);lastLoss=s.loss;}
   if(s.language==='ko')assert.equal(s.word,'넷');if(s.language==='zh')assert.equal(s.word,'六');
   if(s.leafCount)assert.equal(s.leafCount,2**s.generation);
   maxCursor=Math.max(maxCursor,s.stdout.cursorX);minContrast=Math.min(minContrast,v.contrast);phases.add(s.phase);
  }
  const a=await page.evaluate(()=>__vibe.snap(60));await page.evaluate(()=>__vibe.snap(0));const b=await page.evaluate(()=>__vibe.snap(60));assert.equal(a,b);assert.deepEqual(errors,[]);
  report.studies.push({study,frames,checked:check.size,maxCursor,minContrast,phases:[...phases],deterministic:true});console.log(`${study}: ${check.size} samples passed`);await page.close();
 }
 const grad=JSON.parse(await fs.readFile('src/mv/versions/worldme-v11/overflow.json'));assert.equal(grad.trace[3].a,'nan');report.constraints={rollingNoSlip:true,tangentDerivative:true,functionBounded:true,meInsideSandbox:true,lossMonotonic:true,nativeKoreanAndChinese:true,treeTopology:true,actualFloat32NaN:grad.trace};report.passed=true;
}finally{await browser.close();server.close();await fs.writeFile('docs/worldme-v11/browser-qa.json',JSON.stringify(report,null,2));}
console.log('V11 browser and semantic checks passed');
