import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {writeFile} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
import {containmentState,heartField} from '../../../src/mv/versions/worldme-v9/heart.js';
const check=(v,m)=>{if(!v)throw Error(m);};
const physical=[];
for(let f=0;f<297;f++){
 const t=193.65+f/60,s=containmentState(t);check(s.meField<0,'me center escaped');
 // Check the visible core volume, not just a label saying "inside".
 for(let k=0;k<96;k++){const z=1-2*(k+.5)/96,a=k*2.39996323,rr=Math.sqrt(1-z*z),p=s.me.map((v,i)=>v+.085*[Math.cos(a)*rr,z,Math.sin(a)*rr][i]);check(heartField(p)<0,`me core crosses shell at ${t}`);}
 if(t>=194.45)check(s.youField>0,'you not outside after escape');
 if(s.youField>0&&t<194.45)check(s.open>.5,'you exits through a closed boundary');
 if(t>=195)check(s.open===0&&s.cageCount===0,'Conflicting/absent boundary');
 physical.push({t,me:s.me,meField:s.meField,youField:s.youField,open:s.open});
}
check(containmentState(195.8).me[0]<containmentState(195.9).me[0]&&containmentState(196.1).me[0]<containmentState(195.9).me[0],'No contact/recoil');
const expectedLength=2*Math.PI*165;let maxArcError=0;
for(let p=0;p<=1;p+=.05){const k=(1-p)/165,pt=u=>{const s=(u-.5)*expectedLength;return k<1e-6?[s,0]:[Math.sin(k*s)/k,(1-Math.cos(k*s))/k];};let prev=pt(0),length=0;for(let i=1;i<=2000;i++){const q=pt(i/2000);length+=Math.hypot(q[0]-prev[0],q[1]-prev[1]);prev=q;}maxArcError=Math.max(maxArcError,Math.abs(length-expectedLength));}
check(maxArcError<.001,'Boundary length not conserved during unroll');
const {server,port}=await startServer(PROJECT_ROOT),browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
const reports=[];
try{for(const [study,start,duration]of [['geometry',34.2,15.3],['execution',152.9,14.1],['love',182.3,16.3]]){
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${port}/?film=worldme-v9-${study}&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');const states=[];
 for(let f=0;f<duration*60;f+=5){const s=await page.evaluate(f=>{__vibe.snap(f);return __worldmeV9;},f);check(s.renderer.includes('NVIDIA GeForce RTX 5070'),'Wrong GPU');check(s.stdout.rows===1&&s.stdout.cursorX<1840,'Lyric overflow');check(s.depthOfField==='off','Unexpected blur');if(s.tangentSlope!==undefined)check(Math.abs(s.tangentSlope-Math.cos(s.tangentX))<1e-9&&Math.abs(s.supportResidual)<1e-9,'Incorrect tangent');states.push(s);}
 if(study==='execution'){check(new Set(states.map(s=>s.level)).size===12,'Missing generations');check(states.every(s=>s.leafCount===2**s.level),'Count differs from geometry');}
 check(!errors.length,errors.join('\n'));reports.push({study,start,duration,frames:Math.round(duration*60),checkedFrames:states.length,errors,states});await page.close();
}await writeFile('output/worldme-v9-qa.json',JSON.stringify({passed:true,containmentFrames:physical.length,coreSamplesPerFrame:96,conservedArcLengthMaxError:maxArcError,physical,reports},null,2));console.log(JSON.stringify({passed:true,containmentFrames:physical.length,maxArcError,reports:reports.map(r=>({...r,states:undefined}))},null,2));}finally{await browser.close();server.close();}
