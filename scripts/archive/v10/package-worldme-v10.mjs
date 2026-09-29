import {ROOT as PROJECT_ROOT} from '../../lib/project-root.mjs';
// Frame-exact assembly; continuous original WAV avoids AAC splice gaps.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import ffmpeg from 'ffmpeg-static';
import {videoCodec} from '../../../video-codec.mjs';
const probe='node_modules/@ffprobe-installer/win32-x64/ffprobe.exe';
const root=PROJECT_ROOT,out=path.join(root,'output/v10-assembly');
await fs.mkdir(out,{recursive:true});
function run(cmd,args){return new Promise((resolve,reject)=>{let data='',error='';const p=spawn(cmd,args,{windowsHide:true});p.stdout.on('data',b=>data+=b);p.stderr.on('data',b=>error+=b);p.on('error',reject);p.on('exit',code=>code===0?resolve(data):reject(Error(error||data||String(code))));});}
const sources={base:'output/worldme-v8-full.mp4',geometry:'output/worldme-v9-geometry.mp4',sensation:'output/worldme-v10-sensation.mp4',collapse:'output/worldme-v10-collapse.mp4',execution:'output/worldme-v9-execution.mp4',learning:'output/worldme-v10-learning.mp4',love:'output/worldme-v9-love.mp4'};
const cuts=[
  [0,34.2,'base',0], [34.2,49.2,'geometry',0], [49.2,64.3,'base',49.2],
  [64.3,71.7,'sensation',0], [71.7,123.55,'base',71.7], [123.55,152.9,'collapse',0],
  [152.9,167,'execution',0], [167,182.3,'base',167], [182.3,186.15,'learning',0],
  [186.15,198.2,'love',3.85], [198.2,216.9,'base',198.2]
].map(([start,end,source,sourceStart],index)=>({index,start,end,source,sourceStart,frames:Math.round((end-start)*60)}));
if(cuts.reduce((s,c)=>s+c.frames,0)!==13014)throw Error('Assembly frame count');
for(const c of cuts){
  const file=path.join(out,`part-${String(c.index).padStart(2,'0')}.mp4`);
  await run(ffmpeg,['-y','-v','error','-ss',String(c.sourceStart),'-i',sources[c.source],'-an','-frames:v',String(c.frames),'-r','60',...videoCodec('h264_nvenc'),'-video_track_timescale','15360',file]);
  const meta=JSON.parse(await run(probe,['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',file]));
  if(Number(meta.streams[0].nb_frames)!==c.frames)throw Error(`Wrong piece length ${c.index}`);
  console.log(`assembled ${c.index+1}/${cuts.length}: ${c.start.toFixed(2)}–${c.end.toFixed(2)} ${c.source}`);
}
const quote=p=>path.resolve(p).replaceAll('\\','/').replaceAll("'","'\\''");
const concat=path.join(out,'full-concat.txt');
await fs.writeFile(concat,cuts.map(c=>`file '${quote(path.join(out,`part-${String(c.index).padStart(2,'0')}.mp4`))}'`).join('\n'));
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',concat,'-i','src/mv/versions/worldme-v8/full.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t','216.9','-movflags','+faststart','output/worldme-v10-full.mp4']);
const reelParts=['sensation','collapse','learning'];
// Use video-only pieces so input AAC priming cannot shift the reel video clock.
await fs.writeFile(path.join(out,'reel-concat.txt'),[3,5,8].map(i=>`file '${quote(path.join(out,`part-${String(i).padStart(2,'0')}.mp4`))}'`).join('\n'));
await run(ffmpeg,['-y','-v','error','-i','src/mv/versions/worldme-v10/sensation.wav','-i','src/mv/versions/worldme-v10/collapse.wav','-i','src/mv/versions/worldme-v10/learning.wav','-filter_complex','[0:a][1:a][2:a]concat=n=3:v=0:a=1[a]','-map','[a]','-c:a','pcm_s16le',path.join(out,'reel.wav')]);
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',path.join(out,'reel-concat.txt'),'-i',path.join(out,'reel.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t','40.6','-movflags','+faststart','output/worldme-v10-studies.mp4']);
const verification=[];
for(const [name,expected]of [['sensation',444],['collapse',1761],['learning',231],['studies',2436],['full',13014]]){
  const file=`output/worldme-v10-${name}.mp4`,metadata=JSON.parse(await run(probe,['-v','error','-show_entries','stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size','-of','json',file]));
  const video=metadata.streams.find(s=>s.codec_type==='video');
  if(Number(video.nb_frames)!==expected||video.width!==1920||video.height!==1080||video.r_frame_rate!=='60/1')throw Error(`Invalid output: ${name}`);
  await run(ffmpeg,['-v','error','-i',file,'-f','null','-']);
  verification.push({file,metadata,fullDecode:'passed'});console.log(`${name}: ${expected} frames decoded`);
}
const hashes={};for(const file of ['src/mv/versions/worldme-v10/anim.js','src/mv/versions/worldme-v10/learning.json','src/mv/versions/worldme-v10/gradient.json','src/mv/versions/worldme-v8/full.wav'])hashes[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');
await fs.writeFile('output/worldme-v10-delivery-qa.json',JSON.stringify({cuts,totalFrames:13014,newFrames:2436,verification,hashes},null,2));
await fs.mkdir('docs/worldme-v10',{recursive:true});
await fs.writeFile('docs/worldme-v10/edit-decisions.json',JSON.stringify({fps:60,cuts,totalFrames:13014,newFrames:2436,hashes},null,2));
console.log('Full revision and new-shot reel ready.');
