import {ROOT as PROJECT_ROOT} from '../lib/project-root.mjs';
// Split a user-supplied, aligned PCM WAV without downloading or synthesizing audio.
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import ffmpeg from 'ffmpeg-static';

const root=PROJECT_ROOT,source=path.join(root,'src/mv/versions/worldme-v8/full.wav');
const wav=await fs.readFile(source).catch(()=>{throw Error('Supply your legally obtained, aligned src/mv/versions/worldme-v8/full.wav first.');});
if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('Expected a PCM WAV file');
let format=null,dataBytes=0;
for(let p=12;p+8<=wav.length;){const id=wav.toString('ascii',p,p+4),n=wav.readUInt32LE(p+4);if(id==='fmt ')format={encoding:wav.readUInt16LE(p+8),channels:wav.readUInt16LE(p+10),rate:wav.readUInt32LE(p+12),bits:wav.readUInt16LE(p+22)};if(id==='data')dataBytes=n;p+=8+n+(n%2);}
if(!format||format.encoding!==1||format.channels!==2||format.rate!==48000||format.bits!==16)throw Error('Expected 48 kHz, stereo, 16-bit PCM WAV');
const duration=dataBytes/(48000*4);
if(Math.abs(duration-216.9)>1/60)throw Error(`Timeline expects 216.9 seconds, received ${duration}`);
const ranges={
  9:{geometry:[34.2,15.3],execution:[152.9,14.1],love:[182.3,16.3]},
  10:{sensation:[64.3,7.4],collapse:[123.55,29.35],learning:[182.3,3.85]},
  11:{opening:[0,34.2],geometry:[34.2,21.2],sensation:[64.3,7.4],roles:[93.9,14.65],systems:[131,2870/60],learning:[182.3,3.85]},
  12:{opening:[0,34.2],boundary:[145.2,7.7],ending:[198.2,18.7]},
  13:{opening:[0,34.2],geometry:[34.2,20.1],training:[127.3,3.7],execution:[152.9,14.1],love:[186.15,30.75]},
};
for(const [version,scenes]of Object.entries(ranges))for(const [name,[start,length]]of Object.entries(scenes)){
  const output=path.join(root,`src/mv/versions/worldme-v${version}/${name}.wav`);
  await new Promise((ok,no)=>{const child=spawn(ffmpeg,['-y','-v','error','-ss',String(start),'-i',source,'-t',String(length),'-c:a','pcm_s16le',output],{windowsHide:true,stdio:['ignore','ignore','pipe']});let error='';child.stderr.on('data',b=>error+=b);child.on('error',no);child.on('close',code=>code?no(Error(error)):ok());});
  console.log(`Prepared V${version} / ${name}`);
}
