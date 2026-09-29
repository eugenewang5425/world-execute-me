import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
import puppeteer from 'puppeteer-core';
import {readFile,writeFile} from 'node:fs/promises';
import {startServer} from '../../../serve.mjs';
import {segments} from '../../../src/mv/versions/worldme-v8/director.mjs';
const q=JSON.parse(await readFile('src/mv/versions/worldme-v8/full.json','utf8'));
const check=(v,m)=>{if(!v)throw Error(m);};
check(segments.length===38&&segments[0].start===0&&segments.at(-1).end===216.9,'Full coverage');
segments.forEach((s,i)=>check(!i||s.start===segments[i-1].end,`Gap before ${s.id}`));
q.words.forEach((w,i)=>check(w.time>=0&&w.end>w.time&&(!i||w.time>=q.words[i-1].time),`Word order ${i}`));
q.lines.forEach(l=>check(l.lastWord>l.firstWord&&l.end>l.start,'Invalid line'));
const {server,port}=await startServer(PROJECT_ROOT);
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:180000,args:['--use-angle=d3d11','--enable-gpu','--force-high-performance-gpu']});
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${port}/?film=worldme-v8&render=1`,{waitUntil:'networkidle0'});await page.waitForFunction('window.__vibe?.ready');
 const times=[...new Set([...q.words.map(w=>w.time+.09),...segments.flatMap(s=>[s.start+.02,(s.start+s.end)/2,s.end-.02]),62.3,62.6,63.2,63.5,108.85,112,121.65,122,138.5,150,207.9,208.1,214.5])].sort((a,b)=>a-b);
 const states=[];
 for(const t of times){
  const s=await page.evaluate(t=>{__vibe.snap(Math.floor(t*60));return __worldmeV8;},t);
  check(s.renderer.includes('NVIDIA GeForce RTX 5070'),'Wrong GPU');check(s.camera.eye.every(Number.isFinite)&&s.camera.target.every(Number.isFinite),'Nonfinite camera');
  check(s.points+s.glyphs+s.lines>0||s.closeTerminal||s.iso,`Blank scene ${t}`);
  check(!s.stdout.background&&s.stdout.rows<=1&&s.stdout.glow&&!s.topHud,'Overlay regression');
  check(!s.stdout.cursorX||s.stdout.cursorX<1845,`Lyric overflow ${t}`);
  const focusWindow=(t>=62.37&&t<=62.69)||(t>=63.27&&t<=63.59);
  check(s.camera.aperture===0&&s.camera.dofStrength<=10,'Excessive depth blur');
  check(s.camera.dofStrength===0||focusWindow,`Unexpected DOF ${t}`);
  if(t>=19.4&&t<34.2||t>=138.4&&t<152.99||t>198.2&&t<208)check(!s.stdout.text,`Stale lyric in instrumental ${t}`);
  states.push(s);
 }
 check(!errors.length,errors.join('\n'));
 check(new Set(states.map(s=>s.section)).size===38,'Missing sections');
 check(states.some(s=>s.moleculeCID===54670067&&s.atoms===20&&s.bonds>0),'Molecular structure absent');
 check(states.some(s=>s.nutrientChannels===6&&s.depletion>.6),'Nutrient transfer absent');
 check(states.some(s=>s.geometryMorph===0)&&states.some(s=>s.geometryMorph===1),'Tunnel morph incomplete');
 check(states.filter(s=>s.geometryMorph!==undefined).every(s=>s.spiralObjects===1),'Double tunnel');
 const eras=states.filter(s=>s.era);check(eras.length>4&&eras.every((s,i)=>!i||s.era.signedYear<eras[i-1].era.signedYear),'Static/reversing year counter');
 const finalLeft=states.filter(s=>s.sample==='emotion'&&s.level===6&&!s.iso);
 check(finalLeft.every(s=>s.stdout.colour==='#ff0927'&&s.terminalPalette.text==='#ff0927'),'Final left colour');
 check(states.some(s=>s.sample==='emotion'&&s.mePresence===0&&s.youPresence===1),'You-first intro');
 const audio=await page.evaluate(async()=>{const a=new AudioContext(),b=await a.decodeAudioData(await fetch('/src/mv/versions/worldme-v8/full.wav').then(r=>r.arrayBuffer()));const s={duration:b.duration,channels:b.numberOfChannels,sampleRate:b.sampleRate};await a.close();return s;});
 check(Math.abs(audio.duration-216.9)<.001&&audio.channels===2&&audio.sampleRate===48000,'Audio length/format');
 const report={passed:true,frames:13014,duration:216.9,checkpoints:states.length,audio,errors,sections:38,words:q.words.length,sharpFrames:states.filter(s=>!s.camera.dofStrength).length,rackFocusFrames:states.filter(s=>s.camera.dofStrength).map(s=>s.time),states};
 await writeFile('output/worldme-v8-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,states:undefined},null,2));
}finally{await browser.close();server.close();}
