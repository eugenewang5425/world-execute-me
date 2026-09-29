import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {startServer} from '../../../serve.mjs';
const learn=JSON.parse(await fs.readFile('src/mv/versions/worldme-v10/learning.json','utf8'));
const grad=JSON.parse(await fs.readFile('src/mv/versions/worldme-v10/gradient.json','utf8'));
const cues=JSON.parse(await fs.readFile('src/mv/versions/worldme-v8/full.json','utf8'));
const best=learn.states[learn.bestIndex],late=learn.states.at(-1);
assert.ok(late.train<best.train*.4&&late.val>best.val*1.5);
let residual=0;
for(const s of [learn.states[0],best,late])for(const ix of [0,31,73,150]){
  const x=learn.grid[ix];let v=[x,x*x];
  for(let k=0;k<3;k++){v=s.biases[k].map((b,j)=>b+v.reduce((sum,q,i)=>sum+q*s.weights[k][i][j],0));if(k<2)v=v.map(Math.tanh);}
  residual=Math.max(residual,...v.map((q,i)=>Math.abs(q-s.curve[ix][i])));
}
assert.ok(residual<2e-5);
const analytic=grad.depth*grad.h0**2*grad.initialGain**(2*grad.depth-1);
assert.ok(Math.abs(analytic-grad.gradNorm)<1e-8);
assert.ok(grad.safeLoss<grad.lossBefore&&grad.unsafeLoss>grad.lossBefore);
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
const report={passed:false,modelResidual:residual,early:{step:best.step,train:best.train,val:best.val},late:{step:late.step,train:late.train,val:late.val},gradient:{analytic,recorded:grad.gradNorm,safeLoss:grad.safeLoss,unsafeLoss:grad.unsafeLoss},studies:[]};
try {
  for(const [study,start,duration]of [['sensation',64.3,7.4],['collapse',123.55,29.35],['learning',182.3,3.85]]){
    const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/?film=worldme-v10-${study}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
    const frames=new Set([0,Math.round(duration*60)-1]);
    for(let f=0;f<duration*60;f+=7)frames.add(f);
    // Include every frame surrounding all visual inversion events.
    const inversionTimes=cues.words.filter(w=>['stimulations','only','erase','disheartened','illegal','arguments','studied','love'].includes(w.word.toLowerCase())).map(w=>w.time).concat([146.93,148.7]);
    for(const t of inversionTimes)if(t>=start&&t<start+duration)for(let f=Math.round((t-start)*60)-3;f<Math.round((t-start)*60)+12;f++)if(f>=0&&f<duration*60)frames.add(f);
    let minContrast=255,maxCursor=0;const phases=new Set();
    for(const f of [...frames].sort((a,b)=>a-b)){
      const v=await page.evaluate(f=>{__vibe.snap(f);const s=__worldmeV10,c=document.querySelector('canvas').getContext('2d'),x=Math.floor(s.stdout.cursorX);const a=c.getImageData(x+5,988,1,1).data,b=c.getImageData(80,1050,1,1).data;return {state:s,contrast:Math.max(...[0,1,2].map(i=>Math.abs(a[i]-b[i])))};},f);
      assert.ok(v.state.renderer.includes('RTX 5070'));
      assert.equal(v.state.stdout.rows,1);assert.ok(v.state.stdout.cursorX<1830);
      assert.ok(v.state.camera.eye.every(Number.isFinite));assert.equal(v.state.depthOfField,'off');
      assert.ok(v.contrast>100,`${study}/${f}: cursor contrast ${v.contrast}`);
      minContrast=Math.min(minContrast,v.contrast);maxCursor=Math.max(maxCursor,v.state.stdout.cursorX);phases.add(v.state.phase);
    }
    const stable=await page.evaluate(()=>__vibe.snap(60));await page.evaluate(()=>__vibe.snap(0));const repeat=await page.evaluate(()=>__vibe.snap(60));assert.equal(stable,repeat,'Non-deterministic frame');
    assert.deepEqual(errors,[]);report.studies.push({study,frames:Math.round(duration*60),checked:frames.size,minCursorContrast:minContrast,maxCursor,phases:[...phases],deterministic:true});await page.close();
  }
  report.passed=true;
} finally {await browser.close();server.close();await fs.writeFile('output/worldme-v10-qa.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));
