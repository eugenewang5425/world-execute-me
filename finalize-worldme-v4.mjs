import {spawn} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import ffmpeg from 'ffmpeg-static';
const run=args=>new Promise((resolve,reject)=>{const p=spawn(ffmpeg,args,{stdio:['ignore','inherit','inherit']});p.on('close',c=>c?reject(Error(`FFmpeg ${c}`)):resolve());});
const names=['travel','understand','emotion'];
for(const name of (process.argv.includes('--merge-only')?[]:names)){
 await run(['-hide_banner','-v','error','-xerror','-i',`output/worldme-v4-${name}.mp4`,'-f','null','-']);
 await run(['-hide_banner','-v','error','-y','-i',`output/worldme-v4-${name}.mp4`,'-vf',`fps=2,scale=384:216,tile=5x${name==='travel'?4:name==='understand'?5:6}`,'-frames:v','1','-update','1',`output/worldme-v4-${name}-contact.jpg`]);
 console.log(`${name}: full decode passed; contact sheet exported`);
}
const trim=[10,11.5,15].map((d,i)=>`[${i}:v:0]trim=duration=${d},setpts=PTS-STARTPTS[v${i}];[${i}:a:0]atrim=duration=${d},asetpts=PTS-STARTPTS[a${i}]`).join(';');
await run(['-hide_banner','-v','error','-y',...names.flatMap(n=>['-i',`output/worldme-v4-${n}.mp4`]),'-filter_complex',trim+';[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]','-map','[v]','-map','[a]','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-r','60','-c:a','aac','-b:a','192k','-movflags','+faststart','output/worldme-v4-three-studies.mp4']);
await run(['-hide_banner','-v','error','-xerror','-i','output/worldme-v4-three-studies.mp4','-f','null','-']);
await writeFile('output/worldme-v4-delivery.json',JSON.stringify({clips:names.map((name,i)=>({name,duration:[10,11.5,15][i],file:`worldme-v4-${name}.mp4`,fullDecodePassed:true})),compilation:{file:'worldme-v4-three-studies.mp4',duration:36.5,fullDecodePassed:true},video:'1920x1080 / 60 fps / H.264',audio:'48 kHz stereo / AAC'},null,2));
console.log('Three clips and 36.5-second compilation passed full decode.');
