import {spawn} from 'node:child_process';
for(const [name,n]of Object.entries({opening:2052,boundary:462,ending:1122}))await new Promise((ok,no)=>{
 const p=spawn(process.execPath,['render.mjs','--film',`worldme-v12-${name}`,`--frames=0:${n}`,`--frames-dir=frames-worldme-v12-${name}-r1`,'--workers=3','--encoder=h264_nvenc','--require-gpu=5070',`--out=output/worldme-v12-${name}.mp4`],{stdio:'inherit',windowsHide:true});p.on('error',no);p.on('exit',c=>c===0?ok():no(Error(`${name}: ${c}`)));
});
