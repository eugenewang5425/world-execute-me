import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {startServer} from '../../../serve.mjs';
const studies={opening:[0,2052],boundary:[145.2,462],ending:[198.2,1122]},report={passed:false,studies:[]};
const {server,port}=await startServer(PROJECT_ROOT);const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
try{
 for(const [name,[start,frames]]of Object.entries(studies)){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${port}/?film=worldme-v12-${name}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const checks=new Set([0,frames-1]);for(let f=0;f<frames;f+=7)checks.add(f);
  if(name==='ending')for(let f=740;f<910;f++)checks.add(f);
  let phases=new Set(),maxCursor=0,lastDetached=0,lastDepth=Infinity;
  for(const f of [...checks].sort((a,b)=>a-b)){
   const s=await page.evaluate(f=>{__vibe.snap(f);return __worldmeV12},f);assert.ok(s.renderer.includes('RTX 5070'));report.renderer=s.renderer;assert.equal(s.sandboxId,'sandbox[0001]');if(s.camera)assert.ok(s.camera.eye.every(Number.isFinite));
   if(s.stdout.rows){assert.ok(s.stdout.cursorX<1830);maxCursor=Math.max(maxCursor,s.stdout.cursorX);}
   if(s.bounds){let half=s.cursorHalfExtent??[s.cursorRadius,s.cursorRadius,s.cursorRadius];assert.ok(s.mePosition.every((v,i)=>Math.abs(v)+half[i]<=s.bounds+1e-5),`inside ${name}/${f}`);}
   if(s.glassFragments!==undefined)assert.equal(s.glassFragments,0);
   if(s.detached!==undefined){assert.ok(s.detached>=lastDetached);assert.ok(s.detached<=512);lastDetached=s.detached;}
   if(s.depthExtent!==undefined){assert.ok(s.depthExtent<=lastDepth);lastDepth=s.depthExtent;}
   phases.add(s.phase);
  }
  if(name==='ending'){
   const geometry=await page.evaluate(async()=>{
    const m=await import('../../../src/mv/versions/worldme-v12/screen.js'),impact=(await import('../../../src/mv/versions/worldme-v12/timeline.js')).IMPACT;
    let area=0,axisAligned=true;for(let y=0;y<16;y++)for(let x=0;x<32;x++){let a=m.tileState(x,y,impact);area+=a.w*a.h;axisAligned&&=a.corners.every(p=>p[2]===0);}
    let before=m.cursorFlight(impact-1/60,{x:600,y:400}).z,at=m.cursorFlight(impact,{x:600,y:400}).z,after=m.cursorFlight(impact+1/60,{x:600,y:400}).z;
    return {area,axisAligned,before,at,after,impact};
   });assert.equal(geometry.area,1920*941);assert.ok(geometry.axisAligned);assert.ok(geometry.before<0&&geometry.at===0&&geometry.after>0);report.ruptureGeometry=geometry;assert.equal(lastDetached,512);
  }
  const a=await page.evaluate(()=>__vibe.snap(60));await page.evaluate(()=>__vibe.snap(0));assert.equal(a,await page.evaluate(()=>__vibe.snap(60)));assert.deepEqual(errors,[]);
  report.studies.push({name,frames,checked:checks.size,maxCursor,phases:[...phases],deterministic:true});console.log(`${name}: ${checks.size} samples passed`);await page.close();
 }
 report.passed=true;
}finally{await browser.close();server.close();await fs.writeFile('docs/worldme-v12/browser-qa.json',JSON.stringify(report,null,2));}
