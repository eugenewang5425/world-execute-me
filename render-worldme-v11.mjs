import {spawn} from 'node:child_process';
const studies={opening:2052,geometry:1272,sensation:444,roles:879,systems:2870,learning:231};
for(const [name,n]of Object.entries(studies))await new Promise((resolve,reject)=>{
 const p=spawn(process.execPath,['render.mjs','--film',`worldme-v11-${name}`,`--frames=0:${n}`,`--frames-dir=frames-worldme-v11-${name}-${name==='systems'?'r2':'r1'}`,'--workers=3','--encoder=h264_nvenc','--require-gpu=5070',`--out=output/worldme-v11-${name}.mp4`],{stdio:'inherit',windowsHide:true});p.on('exit',code=>code===0?resolve():reject(Error(`render ${name}: ${code}`)));p.on('error',reject);
});
