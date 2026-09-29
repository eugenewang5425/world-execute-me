import {camera,clamp,smooth,lerp,rand,mix3} from './world.js';
import {circle,panel,heartPoint,HEART,alpha,cameraPath} from '../worldme-v4/objects.js';
export const Y=[1,.94,.03,1],W=[.95,.98,1,1],C=[.10,.9,1,1],P=[1,.17,.44,1];
const TAU=Math.PI*2,chars='01<>/{}:;*+=!?';
export const at=(q,i)=>q.words[i].time;
const step=(t,a,d=.3)=>smooth((t-a)/d);
export const impulse=(t,a,d=.24)=>t<a?0:Math.exp(-(t-a)/d);
export const beat=(t,q)=>Math.max(0,...q.beats.map(x=>impulse(t,typeof x==='number'?x:x.time,.10)));
export function travelDistance(t,q){const u=Math.max(0,t-at(q,7));return 1.4*t+u*u*7.5+21*step(t,at(q,9),.32)+32*step(t,at(q,12),.26)+72*step(t,at(q,19),.26)+130*step(t,at(q,21),.23);}
export function travel(r,t,q){
 const open=step(t,at(q,1),1.8),b=beat(t,q),distance=travelDistance(t,q),speed=(travelDistance(t+.008,q)-travelDistance(Math.max(0,t-.008),q))/.016;
 const join=t>=at(q,14)&&t<at(q,18),a=at(q,19),d=at(q,21);
 let cam,phase;
 if(join){
  const u=t-at(q,14),merge=step(t,at(q,17),.35),orbit=u*.7;
  cam=camera([Math.sin(orbit)*12,2.5-merge*1.5,Math.cos(orbit)*14],[0,0,0],-.16+merge*.3,48+merge*10);
  cam.focus=lerp(9,21,step(t,at(q,15),.4));cam.aperture=1.8;r.begin(cam);
  for(let i=0;i<5000;i++){
   const side=i%2?1:-1,ang=rand(i*11)*TAU+t*(side>0?2:-2),rad=1.8+rand(i*17)*.5;
   const p=[side*3.8*(1-merge)+Math.cos(ang)*rad,Math.sin(ang)*rad,Math.sin(ang*2+u)*1.8+side*(1-merge)*2];
   const col=side>0?Y:C;
   if(i%6===0)r.glyph(chars[i%chars.length],p,[.14,0,0],[0,.2,0],alpha(col,.65));else r.point(p,alpha(col,.55),.04+rand(i)*.07);
  }
  circle(r,[0,0,0],2.3+merge,alpha(W,.4),'z',120);
  r.word(merge>.25?'unite':'me / you',[0,0,1.4],merge>.25?1.2:.55,W);
  phase=merge>.1?'unite / orbit resolves':'focus exchange / two streams';
 }else{
  const turn=.3*step(t,at(q,1),.22)-.72*step(t,at(q,3),.24)+.42*step(t,at(q,7),.3)+1.5*step(t,at(q,12),.28)-1.5*step(t,a,.3)+.6*step(t,d,.26);
  const z=10-distance,approach=step(t,at(q,7),.4),shake=impulse(t,at(q,12),.14)+impulse(t,d,.14);
  cam=camera([Math.sin(t*31)*shake*.11,1.1+Math.cos(t*27)*shake*.08,z],[0,.5,z-25],turn,lerp(46,72,open)+approach*10+impulse(t,a,.28)*9+impulse(t,d,.26)*14);
  cam.focus=lerp(5,35,step(t,at(q,7),.33))-(impulse(t,at(q,9),.3)+impulse(t,at(q,12),.3))*22;cam.aperture=1.6;r.begin(cam);
  if(t<2.8){panel(r,[0,0,-1],16,9,['pid 0001 / chronology','> ring = text("01<>*")','> extrude(ring, depth)','> travel(me, you)'],Y,0,.08);}
  const spacing=2.1,first=Math.max(0,Math.floor((distance-13)/spacing)),count=55;
  for(let k=first;k<first+count;k++){
   const gz=-k*spacing*lerp(.06,1,open),rad=3.4+.24*Math.sin(k*.44),col=(k%7<3?Y:k%7<5?C:W),rotation=k*.075+turn*.25;
   circle(r,[0,.5,gz],rad,alpha(col,.30+((k%4===0)? .24:0)),'z',64);
   for(let j=0;j<40;j++){
    const ang=j/40*TAU+rotation,p=[Math.cos(ang)*rad,.5+Math.sin(ang)*rad,gz];
    r.glyph(chars[(j+k)%chars.length],p,[-Math.sin(ang)*.26,Math.cos(ang)*.26,0],[Math.cos(ang)*.3,Math.sin(ang)*.3,0],alpha(col,.64));
   }
   if(k%8===0&&t>at(q,7))r.word(`t=${2026-k*97}`,[0,3.1,gz],.24,alpha(W,.7));
  }
  const tail=clamp(speed*.018,.05,12);
  for(let i=0;i<3400;i++){
   const ang=rand(i*3)*TAU,rad=2.8+rand(i*5)*8,p=[Math.cos(ang)*rad,.5+Math.sin(ang)*rad,z-1-rand(i*7)*112];
   const col=i%3?C:Y;r.point(p,alpha(col,.2+rand(i*9)*.4),.02+rand(i*13)*.07);
   if(i%4===0)r.line(p,[p[0],p[1],p[2]+tail],alpha(col,.2+clamp(speed/400)*.4));
  }
  if(t>a){for(let j=0;j<10;j++)circle(r,[0,.5,z-8-j*7],3.5,alpha(t>d?Y:P,.75),'z',88);}
  phase=t<at(q,7)?'ASCII aperture / opposing rolls':t<at(q,9)?'accelerating travel':t<at(q,12)?'A.D. impulse':t<a?'B.C. roll and velocity impulse':t<d?'deeply / first dive':'deeply / second dive';
 }
 return {phase,distance,speed,focus:cam.focus,wordAccent:join?'unite':t>a?'deeply':'travel',beat:b};
}

export function emotion(r,t,q){
 const exits=[21,24,27,30,33,36].map(i=>at(q,i)),level=exits.filter(x=>t>=x).length,iso=t>=at(q,39),b=beat(t,q),join=step(t,at(q,15),1.05);
 let eye,roll,fov,focus,target=[0,0,0];
 if(level){
  eye=[Math.sin(level*.8)*3,2.4,20+level*3.2];roll=(level%2?1:-1)*(.035+level*.035);fov=52+level*2;
  focus=level%2?8:24;
 }else{
  const motion=cameraPath(t,[
   {t:0,eye:[-5,1,13],target:[-2.5,0,0],fov:46},
   {t:at(q,3)+.23,eye:[5,1,12],target:[2.5,0,0],fov:46,roll:-.12},
   {t:at(q,6)+.24,eye:[-6,2,11],target:[0,0,0],fov:52,roll:.12},
   {t:at(q,8)+.26,eye:[0,10,9],target:[0,-.5,0],fov:55},
   {t:at(q,9)+.22,eye:[-7,1,12],target:[-1,0,0],fov:46,roll:-.12},
   {t:at(q,12)+.23,eye:[7,1,12],target:[1,0,0],fov:46,roll:.12},
   {t:at(q,15)+.22,eye:[0,2,11],target:[0,.5,0],fov:49},
   {t:at(q,17)+.24,eye:[0,.6,11.8],target:[0,.5,0],fov:48},
   {t:exits[0],eye:[0,.6,12.3],target:[0,.5,0],fov:48}
  ]);eye=motion.eye;target=motion.target;roll=motion.roll;fov=motion.fov;
  focus=t<at(q,8)?10:lerp(8,15,step(t,at(q,12),.4));
 }
 if(iso){eye=[0,0,24];roll=0;fov=48;focus=24;}
 const hit=exits.reduce((n,a)=>Math.max(n,impulse(t,a,.10)),0)*(level/6);
 const cam=camera([eye[0]+Math.sin(t*71)*hit*.3,eye[1]+Math.cos(t*61)*hit*.19,eye[2]],target,roll,fov);cam.focus=focus;cam.aperture=level?2.3:1.5;r.begin(cam);
 if(!iso){
  if(!level)for(let side of [-1,1])panel(r,[side*6,-1,-1],5.2,5.5,[`pid 000${side>0?2:1}`,side>0?'> you.signal()':'> me.listen()','phase: pending','> sync()'],side>0?Y:C,-.15,side*-.26);
  for(let i=0;i<6800;i++){
   const side=i%2?1:-1,ang=rand(i*7)*TAU,v=rand(i*11)*2-1,rad=1.8+rand(i*13)*.5;
   const sp=[side*3.2+Math.cos(ang)*Math.sqrt(1-v*v)*rad,v*rad,Math.sin(ang)*rad];
   const h=heartPoint(i,2.7),go=step(t,exits[i%6],.5),dist=go*(5+rand(i*17)*20);
   const p=mix3(sp,h,join);p[0]+=side*dist;p[1]+=dist*(rand(i*19)-.1);p[2]-=dist;
   const wave=.17*Math.sin(ang*5-t*(t<at(q,8)?3.2:6));p[1]+=wave;
   const base=side>0?Y:C,palette=[C,Y,P,[.3,1,.55,1],[.7,.3,1,1]],colour=palette[Math.floor(rand(i*29)*5)];
   const col=base.map((v,k)=>lerp(v,colour[k],join*.9)),opacity=(.44+HEART[i][3]*.5)*(1-go*.8);
   if(i%17===0)r.glyph(chars[i%chars.length],p,[.09,0,0],[0,.12,0],alpha(col,opacity));else r.point(p,alpha(col,opacity),.045+rand(i*23)*.075);
  }
  if(!level)for(let side of [-1,1])for(let k=0;k<7;k++){
   const age=(t*1.6+k/7)%1;circle(r,[side*3.2*(1-join),-.4,-1-k*.22],.8+age*(t>at(q,8)?5:3),alpha(side>0?Y:C,(1-age)*.5),'y',96);
  }
  if(level){
   const n=level*3;
   for(let j=n-1;j>=0;j--){
    const column=(j%3)-1,row=Math.floor(j/3),z=7-row*3.7;
    panel(r,[column*(7+level*.4),row*1.7-3,z],9.6,6,[`pid 0001 / await ${j+1}`,`> await you --round ${String(2**Math.min(12,j)).padStart(3,'0')}`,'response: null',j<4?'status: waiting':'why? / :( / ???','> await you _'],j%2?Y:W,(j%2?1:-1)*level*.023,column*-.12);
   }
  }
 }
 return {phase:iso?'isolation / one cursor':level?`await overload / round ${level}`:t<at(q,8)?'two signal fields':t<at(q,17)?'resonance / join':'completion',level,exits,iso,beat:b,focus};
}
