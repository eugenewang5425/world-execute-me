import {spawnSync} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
const ffmpeg='node_modules/ffmpeg-static/ffmpeg.exe',probe='node_modules/@ffprobe-installer/win32-x64/ffprobe.exe';
function run(cmd,args){const r=spawnSync(cmd,args,{encoding:'utf8',maxBuffer:8e6});if(r.status!==0)throw Error(r.stderr||r.stdout);return r.stdout;}
const studies=['geometry','execution','love'];
const inputs=studies.flatMap(s=>['-i',`output/worldme-v9-${s}.mp4`]).concat(studies.flatMap(s=>['-i',`src/mv/versions/worldme-v9/${s}.wav`]));
run(ffmpeg,['-y','-v','error',...inputs,'-filter_complex','[0:v]setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[2:v]setpts=PTS-STARTPTS[v2];[v0][v1][v2]concat=n=3:v=1:a=0[v];[3:a][4:a][5:a]concat=n=3:v=0:a=1[a]','-map','[v]','-map','[a]','-c:v','h264_nvenc','-preset','p5','-cq','19','-b:v','0','-pix_fmt','yuv420p','-r','60','-c:a','aac','-b:a','320k','-t','45.7','-movflags','+faststart','output/worldme-v9-studies.mp4']);
console.log('Three-study reel encoded.');
const verification=[];
for(const s of [...studies,'studies']){const file=`output/worldme-v9-${s}.mp4`;const metadata=JSON.parse(run(probe,['-v','error','-show_entries','stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size','-of','json',file]));run(ffmpeg,['-v','error','-i',file,'-f','null','-']);verification.push({file,metadata,fullDecode:'passed'});console.log(`${file}: decoded in full`);}
await mkdir('output/v9-encoded-check',{recursive:true});
for(const [s,times]of [['geometry',[.3,2,4,6.3,7.5,9.5,10.8,12,14.6]],['execution',[.5,2,4.4,6,7.5,9,10.1,11.8,13.7]],['love',[.4,1.8,2.7,4.8,6.7,8.3,10,11.55,13.6,14.7,16.1]]]){for(const t of times)run(ffmpeg,['-y','-v','error','-ss',String(t),'-i',`output/worldme-v9-${s}.mp4`,'-frames:v','1',`output/v9-encoded-check/${s}-${t.toFixed(2)}.png`]);}
await writeFile('output/worldme-v9-delivery-qa.json',JSON.stringify({verification},null,2));
console.log(JSON.stringify(verification,null,2));
