import {camera,clamp,smooth,lerp,rand} from '../worldme-v5/world.js';
import {panel,circle,alpha} from '../worldme-v4/objects.js';
import {at,impulse,beat,Y,W,C,P,tunnelAxis} from './scenes.js';
const TAU=Math.PI*2,step=(t,a,d=.3)=>smooth((t-a)/d);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
export function travelDistance(t,q){const u=Math.max(0,t-at(q,7));return 2*t+u*u*8+21*step(t,at(q,9),.34)+34*step(t,at(q,12),.28);}
const eraYear=n=>n>=1?`${String(n).padStart(4,'0')} A.D.`:`${String(1-n).padStart(4,'0')} B.C.`;
function spiral(r,t,q){
 const extrude=step(t,at(q,3),1.4),fade=1-step(t,at(q,7)-.35,.4),spin=t*1.5+step(t,at(q,1),.3)*.6-step(t,at(q,3),.3)*1.8;
 if(fade<=0)return;
 for(let arm=0;arm<2;arm++){
  let previous;
  for(let i=0;i<1550;i++){
   const u=i/1549,angle=u*TAU*5.6+spin+arm*Math.PI,rad=.28+u*4.8,p=[rad*Math.cos(angle),.5+rad*Math.sin(angle),-u*extrude*25];
   const col=arm?C:Y;
   r.point(p,alpha(col,.88*fade),.072+u*.045);
   r.point([p[0],p[1],p[2]+.09],alpha(col,.35*fade),.17);
   if(previous)r.line(previous,p,alpha(col,.65*fade));previous=p;
   if(i%67===0){r.word(eraYear(2026-Math.floor(i/67)*67),p,.16,alpha(W,fade));}
  }
 }
 // The semantic word lives on the spiral instead of remaining a flat title.
 const start=t<at(q,3)?at(q,1):at(q,3),age=t-start;
 if(age>=0&&age<.82){const word='dizzy';for(let j=0;j<word.length;j++){
  const a=-.8+j*.19-spin*.4,rad=3.15,p=[rad*Math.cos(a),.5+rad*Math.sin(a),.5];
  r.glyph(word[j],p,[-Math.sin(a)*.65,Math.cos(a)*.65,0],[Math.cos(a)*.85,Math.sin(a)*.85,0],alpha(W,1-smooth((age-.58)/.24)));
 }}
}
function memoryDive(r,t,q){
 const deep1=at(q,19),deep2=at(q,21),u=t-at(q,18),first=step(t,deep1,.48),second=step(t,deep2,.48),z=12-u*3-first*22-second*53;
 const roll=-.08+first*.1-second*.18;
 const cam=camera([Math.sin(u*2)*.25,.6,z],[0,.4,z-22],roll,49+impulse(t,deep1,.22)*19+impulse(t,deep2,.22)*24);
 cam.focus=t<deep2?lerp(11,24,first):lerp(5,30,second);cam.aperture=1.2;r.begin(cam);
 if(z>-.7)panel(r,[0,0,0],14,8,['pid 0001 / surface','> connect(me, you)','> open("context/you/")','> read(memory) _'],Y,0,0);
 const paths=['context/you/','sessions/0002/','memory/index.db','episodes/first_signal.mem','episodes/shared_orbit.mem','promises/unite.snapshot','recall/you.trace','memory/last_seen.mem'];
 const details=['token[0042] = you','attention: [0.08, 0.91, 0.01]','ptr -> 0x00AF / offset 2048','event: first contact','phase: in sync','commit: shared memory','checksum: retained','last_seen: shared_orbit'];
 for(let layer=0;layer<12;layer++){
  const zz=-9-layer*9.8;if(zz>z+3)continue;
  const col=layer<3?C:layer<7?Y:P;
  // Alternating shelves reveal a new readable file at each depth, never one repeated wall.
  for(let side of [-1,1]){
   const j=(layer+(side>0?1:0))%paths.length;
   panel(r,[side*(5.4+.3*Math.sin(layer)),.7+(layer%2)*.8,zz],7.6,5.0,[paths[j],details[j],`block ${String(layer*8192).padStart(6,'0')}`,side>0?'you -> [bound]':'me -> [retained]'],col,0,side*.2);
  }
  for(let k=0;k<55;k++){
   const x=(rand(k+layer*71)-.5)*13,y=(rand(k*3+layer*13)-.5)*7;
   if(Math.abs(x)<2.3&&Math.abs(y)<2)continue;
   r.word(layer<4?['[context]','[you]','->','{ }'][k%4]:['0x00AF','01 10','last_seen','...','you','crc:OK'][k%6],[x,y,zz-3],.17+rand(k)*.12,alpha(col,.4));
  }
 }
 if(t>=deep2){
  const fade=step(t,deep2,.12);r.word('memory / you.trace',[0,1.6,-86],1.0,alpha(P,fade));
  r.word('last_seen: shared_orbit',[0,.2,-86],.43,alpha(W,fade));
  r.word('> retain(you) _',[0,-1,-86],.48,alpha(Y,fade));
 }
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
  const cam=camera([Math.sin(orbit)*9,1.8,Math.cos(orbit)*12],[0,0,0],-.08+merge*.1,48);cam.focus=lerp(8,17,step(t,at(q,15),.35));cam.aperture=1.2;r.begin(cam);
  for(let i=0;i<4500;i++){
   const side=i%2?1:-1,ang=rand(i*11)*TAU+t*(side>0?2:-2),rad=1.8+rand(i*17)*.5,p=[side*3.6*(1-merge)+Math.cos(ang)*rad,Math.sin(ang)*rad,Math.sin(ang*2+u)*1.7+side*(1-merge)*1.4];
   r.point(p,alpha(side>0?Y:C,.7),.065+rand(i)*.075);
  }
  r.word(merge>.2?'unite':'me / you',[0,0,1.2],merge>.2?.95:.45,W);
  if(merge>.2)panel(r,[0,0,-3],8*merge,4.5*merge,['context/you/','> open(memory) _'],Y);
  return {phase:'unite / chronology becomes context',distance,speed,focus:cam.focus,material:'two streams'};
 }
 const opening=t<at(q,7),morph=step(t,at(q,3),1.35),follow=step(t,at(q,4),1.2),axis=tunnelAxis(distance),ahead=tunnelAxis(distance+12);
 const turn=.28*step(t,at(q,1),.2)-.54*step(t,at(q,3),.25)+.75*step(t,at(q,12),.28);
 const sidePeek=Math.sin(clamp((t-2.02)/1.4)*Math.PI)*8.5;
 const eye=[axis[0]*follow+sidePeek,axis[1]*follow+.7+sidePeek*.16,10-distance],target=[ahead[0]*follow,ahead[1]*follow+.5,-distance-14];
 const cam=camera(eye,target,turn,lerp(46,75,step(t,at(q,7),.38))+impulse(t,at(q,12),.25)*9);cam.focus=opening?10:18;cam.aperture=opening?.45:1.0;r.begin(cam);
 spiral(r,t,q);
 const fade=step(t,at(q,3),1.0),minS=Math.max(0,distance-12),first=Math.floor(minS/.72),pitch=4.5;
 for(let strand=0;strand<2;strand++){
  let prev;
  // Dense, continuous wound strands; the labels themselves are chronological marks.
  for(let i=0;i<2100;i++){
   const s=minS+i*.055,c=tunnelAxis(s),a=s*TAU/pitch+strand*Math.PI,rad=3.4,p=add(c,[Math.cos(a)*rad,.5+Math.sin(a)*rad,0]),col=strand?C:Y;
   r.point(p,alpha(col,.62*fade),.115);if(prev)r.line(prev,p,alpha(col,.5*fade));prev=p;
   if(i%4===0)r.point(add(p,[Math.cos(a)*.12,Math.sin(a)*.12,0]),alpha(col,.3*fade),.15);
  }
  for(let k=first;k<first+158;k++){
   const s=k*.72,c=tunnelAxis(s),a=s*TAU/pitch+strand*Math.PI,p=add(c,[Math.cos(a)*3.43,.5+Math.sin(a)*3.43,0]);
   const year=2026-Math.round(s*43),col=year>0?Y:C;
   r.word(eraYear(year),p,.24,alpha(col,.92*fade),[-Math.sin(a),Math.cos(a),0],[Math.cos(a),Math.sin(a),0]);
  }
 }
 for(let i=0;i<1450;i++){
  const s=distance+rand(i*3)*100,c=tunnelAxis(s),a=rand(i*5)*TAU,rad=3+rand(i*7)*6,p=add(c,[Math.cos(a)*rad,.5+Math.sin(a)*rad,0]);
  r.point(p,alpha(i%3?C:Y,.3*fade),.045+rand(i)*.08);
  if(i%4===0)r.line(p,[p[0],p[1],p[2]+clamp(speed*.022,.1,9)],alpha(W,.35*fade));
 }
 if(t>=at(q,8)&&t<at(q,14)){
  const isBC=t>=at(q,12),gate=tunnelAxis(distance+19);
  r.word(isBC?'0044 B.C.':'2026 A.D.',[gate[0],gate[1]+.8,gate[2]],1.42,W);
  r.word(isBC?'BEFORE COMMON ERA':'COMMON ERA',[gate[0],gate[1]-.55,gate[2]],.35,alpha(isBC?C:Y,.85));
 }
 return {phase:opening?'dizzy / planar spiral grows depth':t<at(q,12)?'A.D. / wound chronology':'B.C. / wound chronology',distance,speed,focus:cam.focus,material:'years / tight double helix',helixPitch:pitch,axisCurvature:.087};
}
