import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import {videoCodec} from '../../video-codec.mjs';
const out='output/v13-assembly',probe='node_modules/@ffprobe-installer/win32-x64/ffprobe.exe';await fs.mkdir(out,{recursive:true});
const FX=JSON.parse(await fs.readFile('src/mv/versions/worldme-v13/effects.json','utf8'));
function run(cmd,args){return new Promise((ok,no)=>{let stdout='',err='';const p=spawn(cmd,args,{windowsHide:true});p.stdout.on('data',b=>stdout+=b);p.stderr.on('data',b=>err+=b);p.on('error',no);p.on('exit',c=>c===0?ok(stdout):no(Error(err)));});}
// New shots already have the same effects in Canvas. Apply them only to inherited shots.
function postFilter(c){
 const a=c.startFrame,b=a+c.frames,events=FX.shake.filter(e=>e.frame<b&&e.frame+e.duration>a),flips=FX.inversions.filter(([x,y])=>x<b&&y>a),filters=[];
 if(events.length){const terms=events.map(e=>`${e.gain}*(1-(on-${e.frame-a})/${e.duration})*between(on,${e.frame-a},${e.frame-a+e.duration-1})`),gain=`min(1,${terms.join('+')})`;filters.push(`zoompan=z='1+0.036*(${gain})':x='iw/2-iw/(2*zoom)-14*sin((on+${a})*2.3)*(${gain})/zoom':y='ih/2-ih/(2*zoom)-9*cos((on+${a})*1.7)*(${gain})/zoom':d=1:s=1920x1080:fps=60`);}
 if(flips.length)filters.push(`negate=enable='${flips.map(([x,y])=>`between(n,${Math.max(0,x-a)},${Math.min(c.frames,y-a)-1})`).join('+')}'`);
 return {filter:filters.join(','),shakeEvents:events.length,inversionIntervals:flips.length};
}
const changes=[['opening',0,2052],['geometry',2052,1206],['training',7638,222],['execution',9174,846],['love',11169,1845]],cuts=[];let cursor=0;
for(const [name,start,frames]of changes){if(start>cursor)cuts.push({name:'base',source:'output/worldme-v12-full.mp4',sourceFrame:cursor,startFrame:cursor,frames:start-cursor});cuts.push({name,source:`output/worldme-v13-${name}.mp4`,sourceFrame:0,startFrame:start,frames});cursor=start+frames;}
if(cursor<13014)cuts.push({name:'base',source:'output/worldme-v12-full.mp4',sourceFrame:cursor,startFrame:cursor,frames:13014-cursor});
if(cuts.reduce((s,c)=>s+c.frames,0)!==13014)throw Error('Frame total');
for(let i=0;i<cuts.length;i++){
 const c=cuts[i];c.file=`${out}/part-${String(i).padStart(2,'0')}.mp4`;const post=c.name==='base'?postFilter(c):{filter:'',shakeEvents:0,inversionIntervals:0};c.postEffects={shakeEvents:post.shakeEvents,inversionIntervals:post.inversionIntervals};
 if(post.filter)await fs.writeFile(`${out}/filter-${i}.txt`,post.filter);
 await run(ffmpeg,['-y','-v','error','-ss',String(c.sourceFrame/60),'-i',c.source,'-an',...(post.filter?['-filter_script:v',`${out}/filter-${i}.txt`]:[]),'-frames:v',String(c.frames),'-r','60',...videoCodec('h264_nvenc'),'-video_track_timescale','15360',c.file]);
 const meta=JSON.parse(await run(probe,['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',c.file]));if(+meta.streams[0].nb_frames!==c.frames)throw Error('Cut length '+c.name);console.log(`cut ${i+1}/${cuts.length}: ${c.name} ${c.frames} frames / ${post.shakeEvents} inherited impulses`);
}
const quote=p=>path.resolve(p).replaceAll('\\','/').replaceAll("'","'\\''");
await fs.writeFile(`${out}/full.txt`,cuts.map(c=>`file '${quote(c.file)}'`).join('\n'));
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',`${out}/full.txt`,'-i','src/mv/versions/worldme-v8/full.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t','216.9','-movflags','+faststart','output/worldme-v13-full.mp4']);
const reel=cuts.filter(c=>c.name!=='base'),newFrames=reel.reduce((s,c)=>s+c.frames,0);await fs.writeFile(`${out}/reel.txt`,reel.map(c=>`file '${quote(c.file)}'`).join('\n'));
await run(ffmpeg,['-y','-v','error',...reel.flatMap(c=>['-i',`src/mv/versions/worldme-v13/${c.name}.wav`]),'-filter_complex',reel.map((c,i)=>`[${i}:a]`).join('')+`concat=n=${reel.length}:v=0:a=1[a]`,'-map','[a]','-c:a','pcm_s16le',`${out}/reel.wav`]);
await run(ffmpeg,['-y','-v','error','-f','concat','-safe','0','-i',`${out}/reel.txt`,'-i',`${out}/reel.wav`,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-t',String(newFrames/60),'-movflags','+faststart','output/worldme-v13-studies.mp4']);
const outputs=[];for(const [name,n]of [['full',13014],['studies',newFrames]]){const file=`output/worldme-v13-${name}.mp4`,meta=JSON.parse(await run(probe,['-v','error','-show_entries','stream=codec_type,codec_name,width,height,nb_frames,r_frame_rate,duration:format=duration,size','-of','json',file])),v=meta.streams.find(s=>s.codec_type==='video');if(+v.nb_frames!==n||v.width!==1920||v.height!==1080||v.r_frame_rate!=='60/1')throw Error(name+' metadata');await run(ffmpeg,['-v','error','-i',file,'-f','null','-']);outputs.push({file,meta,decode:'passed'});console.log(`${name}: ${n} frames decoded`);}
await fs.writeFile('docs/worldme-v13/edit-decisions.json',JSON.stringify({fps:60,cuts,newFrames,totalFrames:13014,effects:{totalWordImpulses:FX.shake.length,loveWindows:FX.loveWindows},outputs},null,2));
console.log('V13 complete film and revised-scene reel ready.');
