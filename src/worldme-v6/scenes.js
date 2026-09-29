import {camera,clamp,smooth,lerp,rand,mix3} from '../worldme-v5/world.js';
import {circle,panel,heartPoint,HEART,alpha,cameraPath} from '../worldme-v4/objects.js';
export const Y=[1,.94,.03,1],W=[.95,.98,1,1],C=[.10,.9,1,1],P=[1,.17,.44,1];
const TAU=Math.PI*2,chars='01<>/{}:;*+=!?';
export const at=(q,i)=>q.words[i].time;
const step=(t,a,d=.3)=>smooth((t-a)/d);
export const impulse=(t,a,d=.24)=>t<a?0:Math.exp(-(t-a)/d);
export const beat=(t,q)=>Math.max(0,...q.beats.map(x=>impulse(t,typeof x==='number'?x:x.time,.10)));
// The axis itself coils; the two tightly pitched strands wrap that moving axis.
// Rings on a straight tube cannot substitute for this spatial path.
export function tunnelAxis(s){const a=s*.087;return [2.2*(Math.cos(a)-1),1.45*Math.sin(a),-s];}
export function emotion(r,t,q){
 const exits=[21,24,27,30,33,36].map(i=>at(q,i)),level=exits.filter(x=>t>=x).length,iso=t>=at(q,39),b=beat(t,q),join=step(t,at(q,15),1.05);
 const sourceX=6.2,waveStart=at(q,6),waveK=7.2,waveSpeed=6.3;
 let eye,roll,fov,focus,target=[0,0,0];
 if(level){
  eye=[Math.sin(level*.8)*3,2.4,20+level*3.2];roll=(level%2?1:-1)*(.035+level*.035);fov=52+level*2;
  focus=level%2?8:24;
 }else{
  const motion=cameraPath(t,[
   {t:0,eye:[0,22,.8],target:[0,-1,0],fov:51},
   {t:waveStart+.12,eye:[0,22,.8],target:[0,-1,0],fov:51},
   {t:at(q,8)+.16,eye:[0,8,22],target:[0,-1,0],fov:50},
   {t:at(q,9)+.18,eye:[0,1.5,25],target:[0,-1,0],fov:46},
   {t:at(q,12)+.23,eye:[5,2.2,24],target:[0,-1,0],fov:47},
   {t:at(q,15)+.22,eye:[0,2,11],target:[0,.5,0],fov:49},
   {t:at(q,17)+.24,eye:[0,.6,11.8],target:[0,.5,0],fov:48},
   {t:exits[0],eye:[0,.6,12.3],target:[0,.5,0],fov:48}
  ]);eye=motion.eye;target=motion.target;roll=motion.roll;fov=motion.fov;
  focus=Math.hypot(...eye.map((v,i)=>v-target[i]));
 }
 if(iso){eye=[0,0,24];roll=0;fov=48;focus=24;}
 const hit=exits.reduce((n,a)=>Math.max(n,impulse(t,a,.10)),0)*(level/6);
 const cam=camera([eye[0]+Math.sin(t*71)*hit*.3,eye[1]+Math.cos(t*61)*hit*.19,eye[2]],target,roll,fov);cam.focus=focus;cam.aperture=level?2.3:t<at(q,15)?.35:1.2;r.begin(cam);
 if(!iso){
  if(!level)for(let side of [-1,1])panel(r,[side*8.5,-1,-3],4.6,5.5,[`pid 000${side>0?2:1}`,side>0?'> you.signal()':'> me.listen()','phase: pending','> sync()'],side>0?Y:C,-.15,side*-.26);
  const waveGain=step(t,at(q,6),.25)*(1-step(t,at(q,15),.55)),vibration=step(t,at(q,8),.17);
  for(let i=0;i<6800;i++){
   const side=i%2?1:-1,ang=rand(i*7)*TAU,v=rand(i*11)*2-1,rad=1.8+rand(i*13)*.5;
   const sp=[side*sourceX+Math.cos(ang)*Math.sqrt(1-v*v)*rad,v*rad,Math.sin(ang)*rad];
   const h=heartPoint(i,2.7),go=step(t,exits[i%6],.5),dist=go*(5+rand(i*17)*20);
   const p=mix3(sp,h,join);p[0]+=side*dist;p[1]+=dist*(rand(i*19)-.1);p[2]-=dist;
   const wave=(.035+waveGain*.09)*Math.sin(ang*5-t*(t<at(q,8)?3.2:9));p[1]+=wave;
   const base=side>0?Y:C,palette=[C,Y,P,[.3,1,.55,1],[.7,.3,1,1]],colour=palette[Math.floor(rand(i*29)*5)];
   const col=base.map((v,k)=>lerp(v,colour[k],join*.9)),opacity=(.44+HEART[i][3]*.5)*(1-go*.8)*(1-waveGain*.4);
   if(i%23===0)r.glyph(chars[i%chars.length],p,[.09,0,0],[0,.12,0],alpha(col,opacity));else r.point(p,alpha(col,opacity),(.055+rand(i*23)*.085)*(1+waveGain*.1));
  }
  if(!level&&waveGain>.001){
   // Two coherent radial sources are added at every sample. Nodes and reinforced
   // antinodes belong to the summed field, not to decorative overlapping rings.
   const gain=waveGain*(.32+.10*vibration),elapsed=Math.max(0,t-waveStart),phase=elapsed*waveK*waveSpeed;
   const sample=d=>Math.sin(d*waveK-phase)*Math.exp(-d*.018)*smooth((elapsed*waveSpeed-d)/.8);
   for(let ix=0;ix<184;ix++)for(let iz=0;iz<100;iz++){
    const x=(ix/183-.5)*26,z=(iz/99-.5)*14,da=Math.hypot(x+sourceX,z),db=Math.hypot(x-sourceX,z);
    const aa=sample(da),bb=sample(db),sum=aa+bb;
    const constructive=aa*bb>0,energy=Math.abs(sum)/2;
    const col=constructive?W:(x<0?C:Y);
    const arrived=Math.abs(aa)+Math.abs(bb)>.008;
    if(arrived)r.point([x,-1.9+sum*gain,z],alpha(col,waveGain*(.10+energy*.83)),(.032+energy*.13));
    if(arrived&&ix%4===0&&iz<99){const z2=z+14/99,da2=Math.hypot(x+sourceX,z2),db2=Math.hypot(x-sourceX,z2),s2=sample(da2)+sample(db2);r.line([x,-1.9+sum*gain,z],[x,-1.9+s2*gain,z2],alpha(col,.30*waveGain));}
   }
   for(let side of [-1,1])for(let ring=0;ring<16;ring++){
    const radius=elapsed*waveSpeed-ring*TAU/waveK,col=side>0?Y:C;if(radius<=0||radius>13)continue;
    for(let j=0;j<150;j++){
     const a=j/150*TAU,p=[side*sourceX+Math.cos(a)*radius,-1.7+Math.sin(radius*waveK-phase)*gain,Math.sin(a)*radius];
     r.point(p,alpha(col,waveGain*(1-radius/14)*.62),.08+.025*vibration);
    }
   }
   r.word('wave(me) + wave(you)',[0,4.1,-2],.43,alpha(W,waveGain));
   r.word('antinodes / nodes',[0,3.4,-2],.28,alpha(Y,waveGain));
  }
  if(level){
   const n=level*3;
   for(let j=n-1;j>=0;j--){
    const column=(j%3)-1,row=Math.floor(j/3),z=7-row*3.7;
    panel(r,[column*(7+level*.4),row*1.7-3,z],9.6,6,[`pid 0001 / await ${j+1}`,`> await you --round ${String(2**Math.min(12,j)).padStart(3,'0')}`,'response: null',j<4?'status: waiting':'why? / :( / ???','> await you _'],j%2?Y:W,(j%2?1:-1)*level*.023,column*-.12);
   }
  }
 }
 return {phase:iso?'isolation / one cursor':level?`await overload / round ${level}`:t<at(q,6)?'two signal fields':t<at(q,15)?'vibrations / two-source interference':t<at(q,17)?'resonance / join':'completion',level,exits,iso,beat:b,focus,interference:!level&&t>=at(q,6)&&t<at(q,15)+.55,sourceSeparation:sourceX*2,waveFrequency:waveK*waveSpeed/TAU};
}
