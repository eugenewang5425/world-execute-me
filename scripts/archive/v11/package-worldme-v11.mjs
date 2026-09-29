import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import {videoCodec} from '../../../video-codec.mjs';
const out='output/v11-assembly',probe='node_modules/@ffprobe-installer/win32-x64/ffprobe.exe';await fs.mkdir(out,{recursive:true});
function run(cmd,args){return new Promise((ok,no)=>{let stdout='',err='';const p=spawn(cmd,args,{windowsHide:true});p.stdout.on('data',b=>stdout+=b);p.stderr.on('data',b=>err+=b);p.on('error',no);p.on('exit',c=>c===0?ok(stdout):no(Error(err)));});}
const changes=[['opening',0,2052],['geometry',2052,1272],['sensation',3858,444],['roles',5634,879],['systems',7860,2870],['learning',10938,231]],cuts=[];let cursor=0;
for(const [name,start,frames]of changes){if(start>cursor)cuts.push({name:'base',source:'output/worldme-v10-full.mp4',sourceFrame:cursor,startFrame:cursor,frames:start-cursor});cuts.push({name,source:`output/worldme-v11-${name}.mp4`,sourceFrame:0,startFrame:start,frames});cursor=start+frames;}
if(cursor<13014)cuts.push({name:'base',source:'output/worldme-v10-full.mp4',sourceFrame:cursor,startFrame:cursor,frames:13014-cursor});
if(cuts.reduce((s,c)=>s+c.frames,0)!==13014)throw Error('Frame total');
for(let i=0;i<cuts.length;i++){let c=cuts[i];c.file=`${out}/part-${String(i).padStart(2,'0')}.mp4`;await run(ffmpeg,['-y','-v','error','-ss',String(c.sourceFrame/60),'-i',c.source,'-an','-frames:v',String(c.frames),'-r','60',...videoCodec('h264_nvenc'),'-video_track_timescale','15360',c.file]);let meta=JSON.parse(await run(probe,['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',c.file]));if(+meta.streams[0].nb_frames!==c.frames)throw Error('Cut length '+c.name);console.log(`cut ${i+1}/${cuts.length}: ${c.name} ${c.frames} frames`);}
const quote=p=>path.resolve(p).replaceAll('\\','/').replaceAll("'","'\\''");
await fs.writeFile(`${out}/full.txt`,cuts.map(c=>`file '${quote(c.file)}'`).join('\n'));
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',`${out}/full.txt`,'-i','src/mv/versions/worldme-v8/full.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t','216.9','-movflags','+faststart','output/worldme-v11-full.mp4']);
const reel=cuts.filter(c=>c.name!=='base'),newFrames=reel.reduce((s,c)=>s+c.frames,0);await fs.writeFile(`${out}/reel.txt`,reel.map(c=>`file '${quote(c.file)}'`).join('\n'));
await run(ffmpeg,['-y','-v','error',...reel.flatMap(c=>['-i',`src/mv/versions/worldme-v11/${c.name}.wav`]),'-filter_complex',reel.map((c,i)=>`[${i}:a]`).join('')+`concat=n=${reel.length}:v=0:a=1[a]`,'-map','[a]','-c:a','pcm_s16le',`${out}/reel.wav`]);
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',`${out}/reel.txt`,'-i',`${out}/reel.wav`,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t',String(newFrames/60),'-movflags','+faststart','output/worldme-v11-studies.mp4']);
const outputs=[];for(const [name,n]of [['full',13014],['studies',newFrames]]){const file=`output/worldme-v11-${name}.mp4`,meta=JSON.parse(await run(probe,['-v','error','-show_entries','stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration:format=duration,size','-of','json',file])),v=meta.streams.find(s=>s.codec_type==='video');if(+v.nb_frames!==n||v.width!==1920||v.height!==1080||v.r_frame_rate!=='60/1')throw Error(name+' metadata');await run(ffmpeg,['-v','error','-i',file,'-f','null','-']);outputs.push({file,meta,decode:'passed'});console.log(`${name}: ${n} frames decoded`);}
await fs.writeFile('docs/worldme-v11/edit-decisions.json',JSON.stringify({fps:60,cuts,newFrames,totalFrames:13014,outputs},null,2));
console.log('V11 full and changed-shot reel ready.');
