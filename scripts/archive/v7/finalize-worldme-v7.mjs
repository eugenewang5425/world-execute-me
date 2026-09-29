import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {writeFile,readFile} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
import {videoCodec} from '../../../video-codec.mjs';
const run=args=>new Promise((resolve,reject)=>{const p=spawn(ffmpeg,args,{stdio:['ignore','inherit','inherit']});p.on('error',reject);p.on('close',c=>c?reject(Error(`FFmpeg ${c}`)):resolve());});
const names=['travel','chorus','biology','emotion'],durations=[10,14.5,7.5,15],starts=[54.3,64.3,78.8,108.55];
const probe=async file=>JSON.parse((await promisify(execFile)('node_modules/@ffprobe-installer/win32-x64/ffprobe.exe',['-v','error','-show_streams','-show_format','-of','json',file])).stdout);
const clips=[];
for(const [i,name]of names.entries()){
 const file=`output/worldme-v7-${name}.mp4`;
 await run(['-hide_banner','-v','error','-xerror','-i',file,'-f','null','-']);
 const meta=await probe(file),v=meta.streams.find(x=>x.codec_type==='video'),a=meta.streams.find(x=>x.codec_type==='audio');
 if(+v.nb_frames!==durations[i]*60||v.width!==1920||v.height!==1080||v.r_frame_rate!=='60/1'||+a.channels!==2)throw Error(`Bad media ${name}`);
 await run(['-hide_banner','-v','error','-y','-i',file,'-vf',`fps=2,scale=384:216,tile=5x${Math.ceil(durations[i]*2/5)}`,'-frames:v','1','-update','1',`output/worldme-v7-${name}-contact.jpg`]);
 clips.push({name,duration:durations[i],sourceStart:starts[i],file,fullDecodePassed:true,video:v,audio:a,render:JSON.parse(await readFile(file+'.render.json'))});
 console.log(`${name}: full decode passed, ${v.nb_frames} frames, ${a.sample_rate} Hz stereo`);
}
const inputs=[...names.flatMap(n=>['-i',`output/worldme-v7-${n}.mp4`]),...names.flatMap(n=>['-i',`src/${['travel','emotion'].includes(n)?'worldme-v4':'worldme-v7'}/${n}.wav`])];
const filters=durations.map((d,i)=>`[${i}:v]trim=duration=${d},setpts=PTS-STARTPTS[v${i}];[${i+4}:a]atrim=duration=${d},asetpts=PTS-STARTPTS[a${i}]`).join(';')+';'+names.map((_,i)=>`[v${i}][a${i}]`).join('')+'concat=n=4:v=1:a=1[v][a]';
const output='output/worldme-v7-four-studies.mp4';
await run(['-hide_banner','-v','error','-y',...inputs,'-filter_complex',filters,'-map','[v]','-map','[a]',...videoCodec('h264_nvenc'),'-r','60','-c:a','aac','-b:a','192k','-movflags','+faststart',output]);
await run(['-hide_banner','-v','error','-xerror','-i',output,'-f','null','-']);
const meta=await probe(output),v=meta.streams.find(x=>x.codec_type==='video');if(+v.nb_frames!==2820||Math.abs(+v.duration-47)>.001)throw Error('Compilation duration/frame count');
await writeFile('output/worldme-v7-delivery.json',JSON.stringify({clips,compilation:{file:output,duration:47,frames:2820,encoder:'h264_nvenc',fullDecodePassed:true},video:'1920x1080 / 60 fps / H.264',audio:'48 kHz stereo / AAC from original WAV',script:'38 sections; S12-S18 and S23-S24 rendered; remaining sections are designs'},null,2));
console.log('Four clips and 47-second compilation verified.');
