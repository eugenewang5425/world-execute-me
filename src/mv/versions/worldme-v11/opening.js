import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,TAU,C,G,L,WHITE,CYAN,GOLD,gpu,cube,curve,entity,stars,text,line,dot,ps,alpha,audio,facingWord} from './common.js';
function terrain(r,t,scale=1,origin=[0,0,0],bright=.5){
 for(let ix=-16;ix<=16;ix++)for(let iz=-12;iz<=12;iz++){
  let x=ix*.22,z=iz*.22,h=(Math.sin(x*1.2+t*.2)*Math.cos(z*1.4)+.22*Math.sin(x*3+z*2))*.43;
  let p=[origin[0]+x*scale,origin[1]+(-.6+h)*scale,origin[2]+z*scale];r.point(p,alpha(C,bright),.035*scale);
  if(ix<16)r.line(p,[p[0]+.22*scale,origin[1]+(-.6+(Math.sin((x+.22)*1.2+t*.2)*Math.cos(z*1.4)+.22*Math.sin((x+.22)*3+z*2))*.43)*scale,p[2]],alpha(C,bright*.35));
 }
 entity(r,[origin[0],origin[1]+.15*scale,origin[2]],L,.23*scale,t,120);
}
export function opening(c,t){
 const beat=audio(t);
 if(t<5.11){let p=smooth(t/5),s=lerp(2.3,1,p);c.save();c.translate(960,460);c.scale(s,s);c.translate(-lerp(550,960,p),-lerp(277,460,p));ps(c,360,210,1200,515,'PS C:\\world> _',[['Initialize-Object -Name me',CYAN],['runtime: waiting for power','#5c849a']]);if(Math.floor(t*2)%2===0){c.fillStyle=CYAN;c.fillRect(547,253,13,27)};c.restore();return {phase:'cursor / pull back',terminalScale:s};}
 if(t<19.4){
  const protection=step(t,8.29,.5),assembly=step(t,10.99,1.4),world=step(t,16.33,1.5),shrink=step(t,18.37,1.03);
  const cam=cameraPath(t,[{t:5.11,eye:[0,.5,9],target:[0,0,0],fov:43},{t:7.8,eye:[1.5,1.4,10],target:[0,0,0],fov:42},{t:10.4,eye:[3,4,11],target:[0,0,0],fov:44},{t:14.4,eye:[-2,2,9],target:[0,0,0],fov:42},{t:17.8,eye:[4,4,10],target:[0,0,0],fov:44},{t:19.4,eye:[3,2,12],target:[0,0,0],fov:44}]);
  const state=gpu(c,cam,r=>{
   stars(r,t,.1);
   if(t<10.99){for(let k=0;k<7;k++){let y=(k-3)*.25;curve(r,u=>[-7+u*7,y*(1-u),0],alpha(C,.42),90);let p=(t*1.9+k*.15)%1;entity(r,[-7+p*7,y*(1-p),0],C,.07,t,35);}entity(r,[0,0,0],L,.25+beat.attack*.06,t);if(protection>0)cube(r,[0,0,0],2.3*protection,alpha(C,protection),.15,.05);}
   else if(t<16.33){for(let k=0;k<27;k++){let x=(k%3-1),y=(Math.floor(k/3)%3-1),z=(Math.floor(k/9)-1);let spread=lerp(2.3,.53,assembly);cube(r,[x*spread,y*spread,z*spread],.42,alpha(k%3?C:L,.65),t*.1*(1-assembly),0,.025);}if(t>12.67){let p=step(t,12.67,2.58);cube(r,[0,0,0],[1.7,1.7+p*.8,1.7],L,t*.04,0);}}
   else {const scale=lerp(1,.32,shrink);terrain(r,t,scale);cube(r,[0,0,0],[lerp(8,2.8,shrink),lerp(4,2.8,shrink),lerp(7,2.8,shrink)],alpha(L,world*.65),0,0,.018);}
  });
  const states=t<7?['Enable-Power','voltage: 0 -> 1']:t<10.99?['Enable-Protection','boundary: closed']:t<12.67?['New-Object -Name me','components: 27 / assembled']:t<16.33?['Set-Parameters','mass: 1.00  /  state: initialized']:['Start-Simulation','world -> sandbox[0]'];
  ps(c,100,110,580,142,'PS C:\\world> '+states[0],[[states[1],CYAN]]);
  return {...state,phase:states[0],protection,assembly,worldScale:lerp(1,.32,shrink)};
 }
 const u=t-19.4,copy=step(t,19.4,1.6),flight=step(t,21,1.4),advance=Math.max(0,t-21)*6.4,finish=step(t,32.5,1.7);
 let eye=[lerp(3,Math.sin(u*.55)*2.3,flight),lerp(2,Math.sin(u*.35)*1.6,flight),lerp(12,6-advance,flight)],target=[0,0,eye[2]-18];
 if(t>30.3){let q=step(t,30.3,2.2);eye=[lerp(eye[0],8,q),lerp(eye[1],5,q),eye[2]];target=[0,0,eye[2]-12];}
 const cam=camera(eye,target,Math.sin(u*.8)*.075*(1-finish),48+beat.attack*2);
 const state=gpu(c,cam,r=>{
  for(let iz=0;iz<23;iz++)for(let ix=-2;ix<=2;ix++)for(let iy=-1;iy<=1;iy++){
   const center=[ix*5*copy,iy*4.5*copy,-iz*5.8*copy];if(center[2]>eye[2]+4||center[2]<eye[2]-72)continue;
   const active=ix===0&&iy===0,col=active?L:C,light=.2+.38*pulse((t*2.17)%8,iz%8,.7);
   cube(r,center,2.8,alpha(col,light+.17),0,0,.015);entity(r,center,alpha(col,.9),.09,t,32);
   if(active){for(let j=0;j<9;j++)r.line([center[0]-1.1,center[1]-.72,center[2]+(j-4)*.24],[center[0]+1.1,center[1]-.72+Math.sin(j+t)*.12,center[2]+(j-4)*.24],alpha(C,.3));}
   if(iy===0&&ix!==0)facingWord(r,cam,`sim[${String(iz*15+(ix+2)*3+1).padStart(3,'0')}]`,[center[0],center[1]+1.55,center[2]],.18,alpha(C,.75));
  }
 });
 text(c,'SIMULATION / parallel worlds',105,127,24,CYAN,'left',5);text(c,`${Math.round(1+344*copy)} instances`,105,169,20,'#859baa');
 if(t>32.5){const q=finish;c.save();c.globalAlpha=q;c.fillStyle='#05080b';c.fillRect(0,0,1920,941);const size=lerp(490,250,q);c.translate(960,450);for(let i=0;i<120;i++){let x=(rand(i*7)-.5)*size*2,y=(rand(i*11)-.5)*size*2;dot(c,x,y,2.2,CYAN);}c.restore();}
 return {...state,phase:'parallel sandbox traversal',instances:345,travelDistance:advance,cameraContinuous:true};
}
