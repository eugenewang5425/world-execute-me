import {spawn} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
const run=args=>new Promise((resolve,reject)=>{const p=spawn(ffmpeg,args,{stdio:['ignore','inherit','inherit']});p.on('error',reject);p.on('close',c=>c?reject(Error(`FFmpeg ${c}`)):resolve());});
const names=['travel','emotion'];
for(const name of names){
 await run(['-hide_banner','-v','error','-xerror','-i',`output/worldme-v5-${name}.mp4`,'-f','null','-']);
 await run(['-hide_banner','-v','error','-y','-i',`output/worldme-v5-${name}.mp4`,'-vf',`fps=2,scale=384:216,tile=5x${name==='travel'?4:6}`,'-frames:v','1','-update','1',`output/worldme-v5-${name}-contact.jpg`]);
 console.log(`${name}: full decode passed; contact sheet exported`);
}
await run(['-hide_banner','-v','error','-y',...names.flatMap(n=>['-i',`output/worldme-v5-${n}.mp4`]),'-filter_complex','[0:v]trim=duration=10,setpts=PTS-STARTPTS[v0];[0:a]atrim=duration=10,asetpts=PTS-STARTPTS[a0];[1:v]trim=duration=15,setpts=PTS-STARTPTS[v1];[1:a]atrim=duration=15,asetpts=PTS-STARTPTS[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-r','60','-c:a','aac','-b:a','192k','-movflags','+faststart','output/worldme-v5-two-studies.mp4']);
await run(['-hide_banner','-v','error','-xerror','-i','output/worldme-v5-two-studies.mp4','-f','null','-']);
await writeFile('output/worldme-v5-delivery.json',JSON.stringify({clips:names.map((name,i)=>({name,duration:[10,15][i],sourceStart:[54.3,108.55][i],file:`worldme-v5-${name}.mp4`,fullDecodePassed:true})),compilation:{file:'worldme-v5-two-studies.mp4',duration:25,fullDecodePassed:true},video:'1920x1080 / 60 fps / H.264',audio:'48 kHz stereo / AAC',script:'38 sections / all but S12 and S23-S24 remain unrendered'},null,2));
console.log('Two clips and 25-second compilation passed full decode.');
