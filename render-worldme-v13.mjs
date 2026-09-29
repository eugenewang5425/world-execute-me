import {spawn} from 'node:child_process';
for(const [name,n]of Object.entries({opening:2052,geometry:1206,training:222,execution:846,love:1845}))await new Promise((ok,no)=>{
 const p=spawn(process.execPath,['render.mjs','--film',`worldme-v13-${name}`,`--frames=0:${n}`,`--frames-dir=frames-worldme-v13-${name}-r1`,'--workers=3','--encoder=h264_nvenc','--require-gpu=5070',`--out=output/worldme-v13-${name}.mp4`],{stdio:'inherit',windowsHide:true});p.on('error',no);p.on('exit',c=>c===0?ok():no(Error(`${name}: ${c}`)));
});
