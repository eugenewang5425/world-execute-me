import {ROOT as PROJECT_ROOT} from '../lib/project-root.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {startServer} from '../../serve.mjs';
const studies={opening:[0,2052],geometry:[34.2,1206],training:[127.3,222],execution:[152.9,846],love:[186.15,1845]},report={passed:false,studies:[]};
const {server,port}=await startServer(PROJECT_ROOT);const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
try{
 for(const [name,[start,frames]]of Object.entries(studies)){
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${port}/?film=worldme-v13-${name}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
  const samples=new Set([0,frames-1]);for(let f=0;f<frames;f+=8)samples.add(f);if(name==='love')for(let f=1480;f<1570;f++)samples.add(f);
  let phases=new Set(),lastError=Infinity,maxStdout=0,maxGain=0,lastRing=Infinity;
  for(const f of [...samples].sort((a,b)=>a-b)){
   let s=await page.evaluate(f=>{__vibe.snap(f);return __worldmeV13},f);assert.ok(s.renderer.includes('RTX 5070'));report.renderer=s.renderer;phases.add(s.phase);maxGain=Math.max(maxGain,s.effects.gain);
   if(s.stdout.rows){assert.ok(s.stdout.cursorX<1830);maxStdout=Math.max(maxStdout,s.stdout.cursorX);}
   if(s.count!==undefined){assert.ok(s.count<=8);if(s.time>=10.4)assert.equal(s.count,8);if(s.time<17.41)assert.equal(s.relief,0);if(s.time<19.03)assert.equal(s.motion,0);assert.equal(s.noWallImpact,true);}
   if(s.noSlipResidual!==undefined)assert.ok(Math.abs(s.noSlipResidual)<1e-8);
   if(name==='training'){assert.ok(s.error<=lastError+1e-8);lastError=s.error;if(s.epoch>4){assert.ok(s.screenFront[0]>s.screenOrigin[0]);assert.ok(s.screenFront[1]<s.screenOrigin[1]);}}
   if(s.generation!==undefined){assert.equal(s.leafCount,2**s.generation);assert.equal(s.holdInversion,s.generation%2===1);}
   if(s.ringRadius!==undefined&&s.shrink>0){assert.ok(s.ringRadius<=lastRing+1e-8);lastRing=s.ringRadius;if(s.shrink>.995)assert.ok(s.planeExtent<2.01);}
   if(s.allRed)assert.equal(s.alive,0);
   if(s.cursorDepth!==undefined)assert.ok(s.cursorDepth<=1e-8,'cursor must not escape');
   if(s.fragments){assert.equal(s.outerBoundaryIntact,true);assert.equal(s.escaped,false);assert.ok(s.maxFragmentDepth<=0);}
  }
  if(name==='love'){
   const facts=await page.evaluate(async()=>{let e=await import('../../src/mv/versions/worldme-v13/ending.js'),fx=await import('../../src/mv/versions/worldme-v13/effects.js');return {before:e.flight(211.3),at:e.flight(12679/60),after:e.flight(211.6),questions:[fx.effectAt(Math.round(186.15*60)),fx.effectAt(Math.round(187.11*60))],windows:fx.FX.loveWindows.length};});assert.ok(facts.before.z<0);assert.equal(facts.at.z,0);assert.ok(facts.after.z<0);assert.ok(facts.questions.every(q=>q.gain>.9));assert.equal(facts.windows,4);report.finalImpact=facts;
  }
  let first=await page.evaluate(()=>__vibe.snap(60));await page.evaluate(()=>__vibe.snap(0));assert.equal(first,await page.evaluate(()=>__vibe.snap(60)));assert.deepEqual(errors,[]);
  report.studies.push({name,frames,checked:samples.size,phases:[...phases],maxStdout,maxShakeGain:maxGain,deterministic:true});console.log(`${name}: ${samples.size} samples passed`);await page.close();
 }
 report.passed=true;
}finally{await browser.close();server.close();await fs.writeFile('docs/worldme-v13/browser-qa.json',JSON.stringify(report,null,2));}
