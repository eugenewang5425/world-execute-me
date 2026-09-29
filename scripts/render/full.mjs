import {ROOT as PROJECT_ROOT} from '../lib/project-root.mjs';
// Rebuild V13 from its source scenes at native UHD. Never use an old MP4 as
// a picture source. PNG frames stream through a bounded queue to NVENC.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import puppeteer from 'puppeteer-core';
import ffmpeg from 'ffmpeg-static';
import {startServer} from '../../serve.mjs';
import {videoCodec} from '../../video-codec.mjs';

const ROOT = PROJECT_ROOT, OUT = path.join(ROOT, 'output/v13-4k');
const DOC = path.join(ROOT, 'docs/worldme-v13/4k');
const PROBE = path.join(ROOT, 'node_modules/@ffprobe-installer/win32-x64/ffprobe.exe');
const FPS = 60, TOTAL = 13014, WIDTH = 3840, HEIGHT = 2160;
const WORKERS = Number(process.env.MV_WORKERS || 3);
const readJSON = async p => JSON.parse(await fs.readFile(path.join(ROOT, p), 'utf8'));
const FX = await readJSON('src/mv/versions/worldme-v13/effects.json');
await fs.mkdir(OUT, {recursive:true}); await fs.mkdir(DOC, {recursive:true});
const run = (command, args) => new Promise((resolve, reject) => {
  let stdout = '', stderr = '';
  const p = spawn(command, args, {windowsHide:true});
  p.stdout.on('data', b => stdout += b); p.stderr.on('data', b => stderr += b);
  p.on('error', reject); p.on('close', code => code ? reject(Error(stderr)) : resolve(stdout));
});
const metadata = async file => JSON.parse(await run(PROBE, ['-v','error','-show_entries',
  'stream=codec_name,codec_type,width,height,nb_frames,r_frame_rate,duration:format=duration,size,bit_rate','-of','json',file]));

// Resolve the historical edit decisions down to deterministic JS film/frame pairs.
const decisions = {};
for (const v of [10,11,12,13]) decisions[v] = await readJSON(`docs/worldme-v${v}/edit-decisions.json`);
function resolveFrame(v, frame) {
  if (v === 8) return {film:'worldme-v8', sourceFrame:frame};
  const c = decisions[v].cuts.find(c => frame >= (c.startFrame ?? Math.round(c.start*FPS)) &&
    frame < (c.startFrame ?? Math.round(c.start*FPS)) + c.frames);
  if (!c) throw Error(`Uncovered frame: V${v} / ${frame}`);
  const local = frame - (c.startFrame ?? Math.round(c.start*FPS));
  if (v === 10) {
    if (c.source === 'base') return resolveFrame(8, Math.round(c.sourceStart*FPS)+local);
    const version = ['geometry','execution','love'].includes(c.source) ? 9 : 10;
    return {film:`worldme-v${version}-${c.source}`, sourceFrame:Math.round(c.sourceStart*FPS)+local};
  }
  const source = c.source.match(/worldme-v(\d+)-(.+)\.mp4$/);
  if (!source) throw Error(`Unknown edit source: ${c.source}`);
  return source[2] === 'full' ? resolveFrame(+source[1], c.sourceFrame+local) :
    {film:`worldme-v${source[1]}-${source[2]}`, sourceFrame:c.sourceFrame+local};
}
const cuts = [];
for (let f=0; f<TOTAL; f++) {
  const s=resolveFrame(13,f), previous=cuts.at(-1);
  if (previous && previous.film===s.film && previous.sourceFrame+previous.frames===s.sourceFrame) previous.frames++;
  else cuts.push({...s,startFrame:f,frames:1});
}
if(process.argv.includes('--plan')) {
  console.log(JSON.stringify({fps:FPS,totalFrames:TOTAL,cuts},null,2));
  process.exit(0);
}
for (const [i,c] of cuts.entries()) c.file=path.join(OUT,`part-${String(i).padStart(2,'0')}.mp4`);
await fs.writeFile(path.join(DOC,'source-map.json'),JSON.stringify({fps:FPS,totalFrames:TOTAL,cuts},null,2));

// V13's inherited shots had a final word-shake / inversion pass. Keep its
// exact sum/clamp envelope and frame numbers, with pixel offsets doubled.
function postFilter(c) {
  if (c.film.startsWith('worldme-v13-')) return '';
  const a=c.startFrame,b=a+c.frames,filters=[];
  const events=FX.shake.filter(e=>e.frame<b && e.frame+e.duration>a);
  const flips=FX.inversions.filter(([x,y])=>x<b&&y>a);
  if(events.length){
    const gain=`min(1,${events.map(e=>`${e.gain}*(1-(on-${e.frame-a})/${e.duration})*between(on,${e.frame-a},${e.frame-a+e.duration-1})`).join('+')})`;
    filters.push(`zoompan=z='1+0.036*(${gain})':x='iw/2-iw/(2*zoom)-28*sin((on+${a})*2.3)*(${gain})/zoom':y='ih/2-ih/(2*zoom)-18*cos((on+${a})*1.7)*(${gain})/zoom':d=1:s=${WIDTH}x${HEIGHT}:fps=${FPS}`);
  }
  if(flips.length) filters.push(`negate=enable='${flips.map(([x,y])=>`between(n,${Math.max(0,x-a)},${Math.min(c.frames,y-a)-1})`).join('+')}'`);
  return filters.join(',');
}
const sourceHash=createHash('sha256');
for (const file of (await fs.readdir(path.join(ROOT,'src'),{recursive:true})).sort()) {
  if (/\.(js|json)$/.test(file)) sourceHash.update(file).update(await fs.readFile(path.join(ROOT,'src',file)));
}
sourceHash.update(JSON.stringify({cuts,FX,width:WIDTH,height:HEIGHT,codec:videoCodec('h264_nvenc')}));
const fingerprint=sourceHash.digest('hex');

const {server,port}=await startServer(ROOT);
const browser=await puppeteer.launch({executablePath:process.env.MV_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:0,
  args:['--hide-scrollbars','--force-color-profile=srgb','--use-angle=d3d11','--enable-gpu-rasterization','--ignore-gpu-blocklist','--enable-gpu','--force-high-performance-gpu','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
const errors=[];
async function pageFor(film,scale=2) {
  const p=await browser.newPage();
  p.on('pageerror',e=>errors.push({film,error:e.message}));
  await p.setViewport({width:1920,height:1080,deviceScaleFactor:1});
  await p.goto(`http://127.0.0.1:${port}/index.html?render=1&film=${film}&scale=${scale}`,{waitUntil:'networkidle0'});
  await p.waitForFunction('window.__vibe?.ready');
  const proof=await p.evaluate(()=>({width:__vibe.w,height:__vibe.h,surfaces:__renderSurfaces,
    renderer:(window.__worldmeV13||window.__worldmeV12||window.__worldmeV11||window.__worldmeV10||window.__worldmeV9||window.__worldmeV8)?.renderer}));
  if(proof.width!==1920*scale || proof.height!==1080*scale) throw Error('Canvas resolution mismatch');
  if(!proof.renderer?.includes(process.env.MV_REQUIRE_GPU || 'NVIDIA')) throw Error(`Wrong GPU: ${proof.renderer}`);
  return {page:p,proof};
}
async function snapshot(page,frame) {
  const data=await page.evaluate(f=>__vibe.snap(f),frame);
  return Buffer.from(data.substring(data.indexOf(',')+1),'base64');
}
try {
  if(process.argv.includes('--qa')) {
    const times=[4,12,21,30,39,47,53.2,54.9,58,66,78,82,96,107,111,120,125,128.5,136,144,150,154,163,173,178,180,184,189,196,201,204,207,211.1,211.4,213,216.88];
    const qa=[];
    for(const scale of [1,2]) {
      let current=null,loaded=null;
      for(const t of times) {
        const globalFrame=Math.min(TOTAL-1,Math.round(t*FPS)),s=resolveFrame(13,globalFrame);
        if(s.film!==current){if(loaded)await loaded.page.close();loaded=await pageFor(s.film,scale);current=s.film;}
        const file=path.join(OUT,`qa-${scale}x-f${globalFrame}.png`);
        await fs.writeFile(file,await snapshot(loaded.page,s.sourceFrame));
        const surfaces=await loaded.page.evaluate(()=>window.__renderSurfaces);
        qa.push({globalFrame,...s,scale,file,...loaded.proof,surfaces});
        console.log(`QA ${scale}x ${t.toFixed(2)}s: ${s.film}`);
      }
      await loaded.page.close();
    }
    if(errors.length)throw Error(JSON.stringify(errors));
    await fs.writeFile(path.join(DOC,'native-qa.json'),JSON.stringify({fingerprint,qa,errors},null,2));
  } else {
    const reports=[],started=Date.now();
    for(const [index,c]of cuts.entries()) {
      const reportFile=c.file+'.json';
      let cached;try{cached=JSON.parse(await fs.readFile(reportFile,'utf8'));}catch{}
      if(cached?.fingerprint===fingerprint){
        const m=await metadata(c.file),v=m.streams.find(s=>s.codec_type==='video');
        if(+v.nb_frames===c.frames&&v.width===WIDTH&&v.height===HEIGHT){reports.push(cached);console.log(`Resume ${index+1}/${cuts.length}: ${c.film}`);continue;}
      }
      console.log(`Render ${index+1}/${cuts.length}: ${c.film}, ${c.frames} frames @ ${WIDTH}x${HEIGHT}`);
      const pages=await Promise.all(Array.from({length:WORKERS},()=>pageFor(c.film)));
      const partial=c.file.replace('.mp4','.partial.mp4'),filter=postFilter(c);
      const args=['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','pipe:0','-an'];
      if(filter)args.push('-vf',filter);
      args.push(...videoCodec('h264_nvenc'),'-video_track_timescale','15360','-movflags','+faststart',partial);
      const encoder=spawn(ffmpeg,args,{windowsHide:true,stdio:['pipe','ignore','pipe']});
      let encodeError='';encoder.stderr.on('data',b=>encodeError+=b);
      const finished=new Promise((ok,no)=>{encoder.on('error',no);encoder.on('close',code=>code?no(Error(encodeError)):ok());});
      // Install rejection handling immediately while frames are being produced.
      finished.catch(()=>{});
      const start=Date.now(),pending=new Map();
      for(let i=0;i<Math.min(WORKERS,c.frames);i++)pending.set(i,snapshot(pages[i].page,c.sourceFrame+i));
      for(let i=0;i<c.frames;i++) {
        const buffer=await pending.get(i);pending.delete(i);
        if(i+WORKERS<c.frames)pending.set(i+WORKERS,snapshot(pages[i%WORKERS].page,c.sourceFrame+i+WORKERS));
        if(!encoder.stdin.write(buffer))await once(encoder.stdin,'drain');
        if((i+1)%120===0 || i===c.frames-1)console.log(`  ${i+1}/${c.frames}, ${((Date.now()-start)/(i+1)).toFixed(0)} ms/frame`);
      }
      encoder.stdin.end();await finished;
      const surfaces=await pages[0].page.evaluate(()=>window.__renderSurfaces);
      await Promise.all(pages.map(p=>p.page.close()));
      const m=await metadata(partial),v=m.streams.find(s=>s.codec_type==='video');
      if(+v.nb_frames!==c.frames||v.width!==WIDTH||v.height!==HEIGHT||v.r_frame_rate!=='60/1')throw Error('Encoded cut mismatch');
      await fs.rename(partial,c.file);
      const report={...c,fingerprint,width:WIDTH,height:HEIGHT,proof:pages[0].proof,surfaces,postFilter:filter,elapsedSeconds:(Date.now()-start)/1000,meta:m};
      await fs.writeFile(reportFile,JSON.stringify(report,null,2));reports.push(report);
      if(errors.length)throw Error(JSON.stringify(errors));
    }
    const list=path.join(OUT,'concat.txt'),full=path.join(ROOT,'output/worldme-v13-full-4k.mp4');
    await fs.writeFile(list,cuts.map(c=>`file '${c.file.replaceAll('\\','/').replaceAll("'","'\\''")}'`).join('\n'));
    await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',list,'-i',path.join(ROOT,'src/mv/versions/worldme-v8/full.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t','216.9','-movflags','+faststart',full]);
    const meta=await metadata(full),v=meta.streams.find(s=>s.codec_type==='video');
    if(+v.nb_frames!==TOTAL||v.width!==WIDTH||v.height!==HEIGHT||v.r_frame_rate!=='60/1')throw Error('Final metadata mismatch');
    await run(ffmpeg,['-v','error','-i',full,'-f','null','-']);
    await fs.writeFile(path.join(DOC,'render-report.json'),JSON.stringify({file:full,fingerprint,nativeSource:true,meta,decode:'passed',workers:WORKERS,reports,errors,elapsedSeconds:(Date.now()-started)/1000},null,2));
    console.log(`DONE: ${full}`);
  }
} finally {await browser.close();server.close();}
