import {camera,clamp,smooth,lerp,rand} from '../worldme-v5/world.js';
import {panel,circle,alpha} from '../worldme-v4/objects.js';
import {at,impulse,beat,Y,W,C,P,tunnelAxis} from './scenes.js';
import {facePanel} from './panels.js';
const TAU=Math.PI*2,step=(t,a,d=.3)=>smooth((t-a)/d);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
export function travelDistance(t,q){const u=Math.max(0,t-at(q,7));return 2*t+u*u*8+21*step(t,at(q,9),.34)+34*step(t,at(q,12),.28);}
const eraYear=n=>n>=1?`${String(n).padStart(4,'0')} A.D.`:`${String(1-n).padStart(4,'0')} B.C.`;
function spiralGeometry(r,t,q,distance){
 // Exactly ONE parametric object throughout the transition. Its radial spacing
 // compresses while its Z pitch grows; no old spiral is drawn over a new tunnel.
 const morph=step(t,at(q,3),1.6),minS=Math.max(0,distance-12)*morph,maxS=minS+25.2+90*morph,pitch=4.5;
 const phase=t*.55+.4*step(t,at(q,1),.25)-.8*step(t,at(q,3),.25);
 const pos=(s,arm)=>{const c=tunnelAxis(s),a=s*TAU/pitch+arm*Math.PI+phase,rad=lerp(Math.min(5.1,.28+s*.191),3.4,morph);return {p:[c[0]*morph+Math.cos(a)*rad,.5+c[1]*morph+Math.sin(a)*rad,-s*morph],a};};
 for(let arm=0;arm<2;arm++){
  let previous;
  for(let s=minS;s<maxS;s+=.055){const {p,a}=pos(s,arm),col=arm?C:Y;
   r.point(p,alpha(col,.74),.105);if(previous)r.line(previous,p,alpha(col,.58));previous=p;
   if(Math.floor(s/.055)%4===0)r.point(add(p,[Math.cos(a)*.07,Math.sin(a)*.07,0]),alpha(col,.25),.15);
  }
  for(let s=Math.ceil(minS/.72)*.72;s<maxS;s+=.72){const {p,a}=pos(s,arm),year=2026-Math.round(s*43);r.word(eraYear(year),p,.20+.04*morph,alpha(year>0?Y:C,.95),[-Math.sin(a),Math.cos(a),0],[Math.cos(a),Math.sin(a),0]);}
 }
 const start=t<at(q,3)?at(q,1):at(q,3),age=t-start;
 if(age>=0&&age<.75){for(let j=0;j<5;j++){const a=-.8+j*.19-phase*.5,p=[Math.cos(a)*3.15,.5+Math.sin(a)*3.15,.5];r.glyph('dizzy'[j],p,[-Math.sin(a)*.65,Math.cos(a)*.65,0],[Math.cos(a)*.85,Math.sin(a)*.85,0],alpha(W,1-smooth((age-.5)/.25)));}}
 return morph;
}
function memoryDive(r,t,q){
 const deep1=at(q,19),deep2=at(q,21),u=t-at(q,18),first=step(t,deep1,.48),second=step(t,deep2,.48),z=12-u*3-first*22-second*53;
 const roll=-.08+first*.1-second*.18;
 const cam=camera([Math.sin(u*2)*.25,.6,z],[0,.4,z-22],roll,49+impulse(t,deep1,.22)*19+impulse(t,deep2,.22)*24);
 const focalPlane=-27*step(t,deep1-.16,.23)-57*step(t,deep2-.16,.23);
 cam.focus=Math.max(2,z-focalPlane);cam.aperture=0;cam.dofStrength=8;cam.rackFocus=[deep1,deep2].some(a=>t>a-.1&&t<a+.22);r.begin(cam);
 if(z>-.7)facePanel(r,cam,[0,.5,0],14,8,'TERMINAL / C:\\world\\me',[
  'PS C:\\world\\me>','> Set-Location .\\context','> tree /F','> _'],Y,{size:.53,titleSize:.48,lineHeight:1.05});
 if(z>-28)facePanel(r,cam,[0,.6,-27],15.2,9.3,'DIRECTORY / ./context/',[
  {text:'PS C:\\world\\me\\context> tree /F',color:Y},'context/','|-- sessions/','|   `-- 0002.log','`-- memory/','    |-- index.json',{text:'    `-- you.trace',color:Y}],C,{size:.47,titleSize:.53,lineHeight:.94});
 if(z>-49){
  facePanel(r,cam,[-9,.2,-45],9,8,'Get-ChildItem .\\memory', ['Length  Name',' 2458   index.json',' 8294   you.trace',' 1741   orbit.mem',' 4301   first_signal'],C,{size:.33,lineHeight:1});
  facePanel(r,cam,[9,.2,-49],9,8,'INDEX / index.json', ['record 0042 -> you.trace','record 0043 -> orbit.mem','offset: 0x00AF','tags: [you, me]','> open(0042)'],Y,{size:.32,lineHeight:1});
 }
 facePanel(r,cam,[0,.6,-84],16,10,'MEMORY #0042 / you.trace',[
  {text:'> Get-Content .\\memory\\you.trace',color:Y},'{','  "subject":  "you",','  "event":    "shared_orbit",','  "bond":     "retained",','  "index":    "0x00AF",','  "fragment": ["me", "you"],','  "next_reply": null','}'],P,{size:.43,titleSize:.58,lineHeight:.88});
 for(let j=0;j<12;j++){const zz=-15-j*7;if(zz>z+2)continue;const side=j%2?1:-1;r.word(j<5?['sessions/','memory/','index.json'][j%3]:['subject: you','event: shared_orbit','bond: retained'][j%3],[side*11,(j%3-1)*3,zz],.34,alpha(j<5?C:P,.5));}
 for(let i=0;i<1000;i++){
  const p=[(rand(i*3)-.5)*19,(rand(i*7)-.5)*12,z-4-rand(i*11)*100];
  r.point(p,alpha(i%3?C:Y,.28),.07);r.line(p,[p[0],p[1],p[2]+(second>0?5:2)],alpha(W,.13));
 }
 const derivative=(x,a,d)=>x<=a||x>=a+d?0:6*((x-a)/d)*(1-(x-a)/d)/d;
 return {phase:t<deep1?'terminal surface':t<deep2?'deeply / context directory':'deeply / memory files',distance:12-z,speed:3+22*derivative(t,deep1,.48)+53*derivative(t,deep2,.48),focus:cam.focus,material:t<deep1?'shell':t<deep2?'context paths':'memory records'};
}
export function travel(r,t,q){
 if(t>=at(q,18))return memoryDive(r,t,q);
 const distance=travelDistance(t,q),speed=(travelDistance(t+.006,q)-travelDistance(Math.max(0,t-.006),q))/.012,join=t>=at(q,14);
 if(join){
  const u=t-at(q,14),merge=step(t,at(q,17),.32),orbit=u*.58;
  const cam=camera([Math.sin(orbit)*9,1.8,Math.cos(orbit)*12],[0,0,0],-.08+merge*.1,48);cam.focus=lerp(8,17,step(t,at(q,15),.35));cam.aperture=.25;cam.dofStrength=25;r.begin(cam);
  for(let i=0;i<4500;i++){
   const side=i%2?1:-1,ang=rand(i*11)*TAU+t*(side>0?2:-2),rad=1.8+rand(i*17)*.5,p=[side*3.6*(1-merge)+Math.cos(ang)*rad,Math.sin(ang)*rad,Math.sin(ang*2+u)*1.7+side*(1-merge)*1.4];
   r.point(p,alpha(side>0?Y:C,.7),.065+rand(i)*.075);
  }
  r.word(merge>.2?'unite':'me / you',[0,0,1.2],merge>.2?.95:.45,W);
  if(merge>.2)facePanel(r,cam,[0,0,-3],8*merge,4.5*merge,'TERMINAL',['> cd ./context/','> open(memory) _'],Y);
  return {phase:'unite / chronology becomes context',distance,speed,focus:cam.focus,material:'two streams'};
 }
 const opening=t<at(q,7),morph=step(t,at(q,3),1.35),follow=step(t,at(q,4),1.2),axis=tunnelAxis(distance),ahead=tunnelAxis(distance+12);
 const turn=.28*step(t,at(q,1),.2)-.54*step(t,at(q,3),.25)+.75*step(t,at(q,12),.28);
 const sidePeek=Math.sin(clamp((t-2.02)/1.4)*Math.PI)*8.5;
 const eye=[axis[0]*follow+sidePeek,axis[1]*follow+.7+sidePeek*.16,10-distance],target=[ahead[0]*follow,ahead[1]*follow+.5,-distance-14];
 const cam=camera(eye,target,turn,lerp(46,75,step(t,at(q,7),.38))+impulse(t,at(q,12),.25)*9);cam.focus=opening?10:18;cam.aperture=.2;cam.dofStrength=opening?10:18;r.begin(cam);
 const geometryMorph=spiralGeometry(r,t,q,distance),fade=geometryMorph,pitch=4.5;
 for(let i=0;i<1450;i++){
  const s=distance+rand(i*3)*100,c=tunnelAxis(s),a=rand(i*5)*TAU,rad=3+rand(i*7)*6,p=add(c,[Math.cos(a)*rad,.5+Math.sin(a)*rad,0]);
  r.point(p,alpha(i%3?C:Y,.3*fade),.045+rand(i)*.08);
  if(i%4===0)r.line(p,[p[0],p[1],p[2]+clamp(speed*.022,.1,9)],alpha(W,.35*fade));
 }
 return {phase:opening?'dizzy / continuous spiral extrusion':t<at(q,12)?'A.D. / wound chronology':'B.C. / wound chronology',distance,speed,focus:cam.focus,material:'years / tight double helix',helixPitch:pitch,axisCurvature:.087,spiralObjects:1,geometryMorph};
}
