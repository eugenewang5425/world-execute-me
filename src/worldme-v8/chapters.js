import {camera,clamp,smooth,lerp,rand,mix3} from '../worldme-v5/world.js';
import {alpha,circle,box,cameraPath} from '../worldme-v4/objects.js';
import {facePanel,facingWord} from './panels.js';
import {at,beat,Y,W,C,P} from './scenes.js';
const TAU=Math.PI*2,step=(t,a,d=.3)=>smooth((t-a)/d),G=[.35,1,.5,1],V=[.68,.23,1,1];
export function chorus(r,t,q){
 const select=at(q,11),only=at(q,19),happy=at(q,26),run=at(q,29),execute=at(q,31),trapped=at(q,34),b=beat(t,q);let cam,phase;
 if(t<select){
  const give=step(t,at(q,6),.25),all=step(t,at(q,8),.23),hit=step(t,at(q,10),.25),orbit=hit*.75;
  cam=camera([Math.sin(orbit)*9,2-hit,12-hit*1.5],[0,.2,0],-.09+hit*.18,49+hit*5-b*2);cam.focus=12;cam.aperture=.3;r.begin(cam);
  facePanel(r,cam,[-4.8,3.1,-2],6.3,3.2,'memory / shared_orbit',['> signal.emit(all)','target: you'],C,{size:.34});
  for(let side of [-1,1]){const x=side*4.4;for(let i=0;i<1800;i++){const a=rand(i*3)*TAU+t*(side>0?-.5:.8),z=rand(i*7)*2-1,rad=(side>0?1.9:1.1)*(1+b*.055);r.point([x+Math.sqrt(1-z*z)*Math.cos(a)*rad,z*rad,Math.sqrt(1-z*z)*Math.sin(a)*rad],alpha(side>0?Y:C,.65+b*.25),.105);}facingWord(r,cam,side>0?'you':'me',[x,-2.5,0],.45,side>0?Y:C);}
  const arms=3+Math.floor(all*21);
  for(let k=0;k<arms;k++){
   const angle=k/arms*TAU,dy=Math.cos(angle)*2.8,dz=Math.sin(angle)*2.8,col=[C,Y,P,G][k%4];let prev;
   for(let j=0;j<65;j++){const u=j/64,p=[-4.4+u*8.8,dy*Math.sin(u*Math.PI),dz*Math.sin(u*Math.PI)];if(prev)r.line(prev,p,alpha(col,.2+give*.4));prev=p;}
   for(let j=0;j<74;j++){const u=(rand(j+k*67)+t*(.18+give*1.62))%1,p=[-4.4+u*8.8,dy*Math.sin(u*Math.PI),dz*Math.sin(u*Math.PI)];r.point(p,alpha(col,.2+give*(.5+.25*b)),.085+.045*all);}
  }
  if(hit)for(let ring=0;ring<7;ring++)circle(r,[4.4,0,0],2+ring*.35,alpha([Y,G,P][ring%3],hit*(.3-ring*.032)),'y',100);
  phase=t<at(q,6)?'condition / signal source':t<at(q,10)?'give / all channels':'stimulations / receptor ignition';
 }else if(t<at(q,21)){
  const collapse=step(t,only,.55),complete=step(t,at(q,20),.32),flip=step(t,at(q,14),.3);
  cam=camera([3*(1-collapse),4-flip*2-collapse,17-collapse*8],[0,0,0],-.2*(1-collapse),49-b*2);cam.focus=17-collapse*8;cam.aperture=.35;r.begin(cam);
  for(let i=0;i<12;i++){
   const x=(i%4-1.5)*4,y=(Math.floor(i/4)-1)*3.5,z=-Math.floor(i/4)*2,chosen=i===5,p=chosen?mix3([x,y,z],[0,0,0],collapse):[x*(1+collapse*3),y*(1+collapse*3),z-collapse*30];
   facePanel(r,cam,p,3.6,2.6,chosen?'pid 0001 / me':`candidate ${String(i).padStart(2,'0')}`,[chosen?'> keep(me)':'> pending'],chosen?Y:C,{size:.27,opacity:.82});
  }
  if(collapse>.3)for(let i=0;i<2300;i++){const a=rand(i*3)*TAU+t*.4,rad=1.6+(1-complete)*rand(i*7)*3;r.point([Math.cos(a)*rad,Math.sin(a)*rad,Math.sin(a*3)*.4],alpha(Y,.6+complete*.35),.09+rand(i)*.055);}
  phase=t<only?'candidates / two passes':t<at(q,20)?'only / keep me':'satisfaction / close the gap';
 }else{
  const gen=step(t,run,.6),exec=step(t,execute,.4),cage=step(t,trapped,.35),strange=step(t,at(q,37),.23)-step(t,at(q,38),.23);
  const motion=cameraPath(t,[
   {t:at(q,21),eye:[4,2,10],target:[0,.3,-2],roll:-.08,fov:48},
   {t:happy+.25,eye:[-3,1,8],target:[0,0,-2],roll:.12,fov:48},
   {t:run,eye:[-2,1,7],target:[0,0,-4],roll:.04,fov:50},
   {t:execute+.4,eye:[2,.5,3],target:[-1,0,-9],roll:-.08,fov:55},
   {t:trapped,eye:[0,-.4,-3],target:[0,0,-14],roll:0,fov:59},
   {t:at(q,37)+.18,eye:[3.5,2.5,-6],target:[0,0,-17],roll:.52,fov:55},
   {t:at(q,38)+.18,eye:[-3,-1,-8],target:[0,0,-20],roll:-.32,fov:53},
   {t:14.5,eye:[0,.2,-11],target:[0,0,-24],roll:0,fov:49}
  ]);
  cam=camera(motion.eye,motion.target,motion.roll,motion.fov-b*2);cam.focus=t<trapped?12:lerp(4.5,13,step(t,trapped+.25,1));cam.aperture=.1;cam.dofStrength=19;r.begin(cam);
  const warmth=step(t,happy,.2);
  for(let i=0;i<6800;i++){
   const a=rand(i*3)*TAU,side=i%2?1:-1,rad=2.3+rand(i*5)*.18,orbit=[Math.cos(a)*rad+side*2.2*(1-warmth),Math.sin(a*2+t)*.85,Math.sin(a)*rad];
   const gx=((i%35)-17)*.31,gy=(Math.floor(i/35)%14-6.5)*.28,gz=-Math.floor(i/(35*14))*1.9,p=mix3(orbit,[gx,gy,gz],gen);r.point(p,alpha([Y,C,P,G][i%4],.65+warmth*.28),.10+rand(i)*.045);
  }
  if(t<run)facePanel(r,cam,[0,3,-1],8.4,2.5,'pid 0001',['> make(you, happy)'],Y,{size:.39});
  if(t>=run&&t<trapped)facePanel(r,cam,[0,3.5,-2],11,2.8,'WORLD / request',['> me.requestExecution(world);'],Y,{size:.49});
  if(exec>.01)for(let k=0;k<8;k++)circle(r,[0,0,-k*3.4],3.4+k*.15,alpha(k%2?C:Y,.65*exec),'z',100);
  if(cage>.01){box(r,[0,0,-13.5],[13*cage,8*cage,35*cage],alpha(P,.85),null);for(let k=0;k<8;k++)r.line([-6.5,-4+k,-31],[6.5,-4+k,-31],alpha(P,.35*cage));}
  if(t>=at(q,39))facePanel(r,cam,[0,2,-22],9.5,3.4,'SIMULATION / locked',['> world.lockThing(me);','> world.lockThing(you);'],P,{size:.36});
  phase=t<happy?'condition / promise':t<run?'happy / shared orbit':t<execute?'run / world grows':t<trapped?'execute / creation':t<at(q,39)?'trapped / boundaries close':'strange simulation';
 }
 return {phase,billboardPanels:true,chapter:'S13-S16',beat:b,continuousSpace:t>=at(q,21)};
}
function fruit(r,t,kind,morph){
 const isEgg=kind==='eggplant',col=isEgg?V:P,rot=morph*.95;
 for(let iy=0;iy<31;iy++)for(let ix=0;ix<23;ix++){
  const y=(iy/30-.5)*5.2,u=(y+2.6)/5.2,rad=isEgg?Math.pow(Math.sin(Math.PI*u),.58)*(1.05+.65*u):Math.sqrt(Math.max(0,1-(y/2.55)**2))*2.35,cx=isEgg?Math.sin(u*Math.PI)*.45-.25:0,x=(ix/22-.5)*5.5;if(Math.abs(x-cx)>rad)continue;
  const a=Math.acos(clamp((x-cx)/Math.max(rad,.01),-1,1)),z=Math.sin(a)*rad*(ix%2?1:-1)*morph,p=[x*Math.cos(rot)+z*Math.sin(rot),-y,-x*Math.sin(rot)+z*Math.cos(rot)];
  if(morph<.95)r.glyph('@*:.'[(ix+iy)%4],p,[.24,0,0],[0,.3,0],alpha(col,1-morph));r.point(p,alpha(col,morph*.85),.10);
 }
 if(morph>.001)for(let i=0;i<4200;i++){
  const u=rand(i*3),y=(u-.5)*5.2,a=rand(i*7)*TAU,rad=isEgg?Math.pow(Math.sin(Math.PI*u),.58)*(1.05+.65*u):Math.sqrt(Math.max(0,1-(y/2.55)**2))*2.35,cx=isEgg?Math.sin(u*Math.PI)*.45-.25:0;
  const x=cx+Math.cos(a)*rad,z=Math.sin(a)*rad*morph,p=[x*Math.cos(rot)+z*Math.sin(rot),-y,-x*Math.sin(rot)+z*Math.cos(rot)];r.point(p,alpha(i%11?col:W,morph*.87),.085+rand(i*13)*.055);
 }
 for(let j=0;j<200;j++){const a=rand(j)*TAU,d=rand(j*3)*.9;r.point([Math.cos(a)*d,2.6+d*.45,Math.sin(a)*d*morph],alpha(G,.8),.08);}
}
export function biology(r,t,q){
 const nutrients=at(q,10),next=at(q,11),tomato=at(q,14),antioxidants=at(q,20),micro=t>=nutrients&&t<next+.13,exchange=t>=at(q,18),isEgg=t<next+.13;let cam,phase;
 if(micro||exchange){
  const trigger=micro?nutrients:at(q,18),u=t-trigger,m=step(t,trigger,.4);cam=camera([5-m*3,2,14-m*2],[0,0,0],micro?-.14:.10,48);cam.focus=13;cam.aperture=.5;r.begin(cam);
  const col=micro?G:P,depletion=step(t,trigger,micro?.48:.64);
  for(let side of [-1,1])for(let k=0;k<4;k++)circle(r,[side*3.6,0,-k*.35],1.8+k*.1,alpha(side<0?col:Y,.5),'z',100);
  for(let i=0;i<1800;i++){const a=rand(i*3)*TAU+t*.4,v=rand(i*7)*2-1,side=i%2?1:-1;r.point([side*3.6+Math.cos(a)*Math.sqrt(1-v*v)*1.8,v*1.8,Math.sin(a)*1.8],alpha(side<0?col:Y,.72*(side<0?1-depletion*.91:.35+depletion*.8)),.105);}
  const arrival=step(t,micro?trigger+.16:antioxidants,.45);
  for(let i=0;i<550;i++){const p=clamp(u*1.55+rand(i)*.3-.03),a=i*.24;r.point([lerp(-3.6,3.6,p),Math.sin(a)*.2+Math.sin(p*Math.PI)*.6,Math.cos(a)*.2],alpha(micro?G:C,.78),.06+rand(i*5)*.06);}
  if(arrival>.1)for(let k=0;k<5;k++)circle(r,[3.6,0,0],2+arrival*1.7+k*.28,alpha(Y,(1-arrival*.7)*.4),'z',100);
  facePanel(r,cam,[-4,3.5,-1],7.2,3.2,micro?'CELL / nutrient packet':'DONOR / electron',['> transfer(you)',`reserve: ${Math.round((1-depletion)*100)}%`],col,{size:.33});
  facePanel(r,cam,[4,3.5,-1],6.7,2.6,'RECEIVER',[micro?'membrane: open':arrival>.4?'shell: balanced':'shell: unpaired'],Y,{size:.33});
  phase=micro?'nutrients / through membrane':'antioxidants / electron exchange';
 }else{
  const morph=isEgg?step(t,at(q,4),.73):step(t,tomato,.55);cam=camera([morph*3,1,14-morph*2],[0,.2,0],isEgg?-.13:.1,48);cam.focus=13;cam.aperture=.4;r.begin(cam);fruit(r,t,isEgg?'eggplant':'tomato',morph);
  facePanel(r,cam,[-6.3,1.2,-1],6.7,3.8,'FORM / from text',[`> shape("${isEgg?'eggplant':'tomato'}")`,morph<.2?'ASCII -> volume':'points -> biology','target: you'],isEgg?V:P,{size:.32});
  if(morph>.2)for(let j=0;j<20;j++){const a=j/20*TAU;r.point([Math.cos(a)*4.3,Math.sin(a)*4.3,0],alpha(Y,.55),.10);}
  phase=`${isEgg?'eggplant':'tomato'} / ${morph<.3?'ASCII silhouette':'particle volume'}`;
 }
 return {phase,billboardPanels:true,chapter:'S17-S18'};
}
