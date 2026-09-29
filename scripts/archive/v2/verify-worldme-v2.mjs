import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu-rasterization','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text());});
 await page.goto(`http://127.0.0.1:${port}/index.html?film=worldme-v2&render=1`,{waitUntil:'networkidle0'});
 await page.waitForFunction('window.__vibe?.ready');
 const info=await page.evaluate(()=>({frames:__vibe.frames,fps:__vibe.fps,w:__vibe.w,h:__vibe.h}));
 const hash=x=>createHash('sha256').update(x).digest('hex');
 const a=hash(await page.evaluate(()=>__vibe.snap(336)));
 for(const f of [0,100,105,106,112,238,243,244,250,460,465,466,472,598,603,604,610,764,769,770,776,899])await page.evaluate(f=>__vibe.snap(f),f);
 const b=hash(await page.evaluate(()=>__vibe.snap(336)));
 const stats=await page.evaluate(()=>window.__worldmeV2Stats);
 const audio=await page.evaluate(async()=>{const raw=await fetch('/src/mv/versions/worldme-v2/excerpt.wav').then(r=>r.arrayBuffer());const c=new AudioContext();const a=await c.decodeAudioData(raw);const r={duration:a.duration,channels:a.numberOfChannels,sampleRate:a.sampleRate};await c.close();return r;});
 const report={...info,audio,gpu:stats,randomAccessDeterministic:a===b,errors};
 if(a!==b||errors.length||info.frames!==900||audio.duration!==15||audio.channels!==2)throw new Error(JSON.stringify(report));
 await writeFile('output/worldme-v2-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();server.close();}
