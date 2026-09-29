import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,rot,TAU,C,G,L,R,P,WHITE,CYAN,GOLD,RED,gpu,cube,curve,entity,circle,stars,text,line,path,dot,ps,alpha,project,tag,audio,facePanel,facingWord} from './common.js';
import {GRAD} from './timeline.js';
export function challenge(c,t){const age=t-131,count=Math.min(12,Math.max(0,Math.floor((t-132.74)*3.6)+1)),impact=pulse(t,132.74,.1)+pulse(t,133.35,.1),illegal=step(t,136.52,.5),cam=cameraPath(t,[{t:131,eye:[0,1,11],target:[0,0,0],fov:44},{t:132.6,eye:[0,.6,7.5],target:[0,.5,0],fov:44},{t:133.2,eye:[.2,.5,10],target:[0,0,0],fov:46},{t:135.3,eye:[4.8,2.6,12],target:[0,0,-1],fov:44},{t:138.4,eye:[-1.5,1,10],target:[0,0,-1],fov:43}]);
 cam.eye[0]+=impact*.15;
 const state=gpu(c,cam,r=>{
  cube(r,[0,0,1],[6.4,4.1,.08],alpha(L,.6),0,0,.025);
  let z=-3+step(t,131.36,1.38)*3.6-impact*.4;entity(r,[0,.3,z],R,.3+impact*.13,t,480);
  for(let i=0;i<Math.min(count,9);i++){let pos=[-.9+i*.26,-.5+i*.13,-1.4-i*.55],rows=i===count-1?['IllegalArgumentException','you.opinion = false','God is always true.']:['opinion("you are here")','expected: true','received: false'];facePanel(r,cam,pos,6.4,2.55,`PowerShell / exception ${String(i+1).padStart(2,'0')}`,rows,R,{size:.22,titleSize:.24,lineHeight:.43});}
  for(let j=0;j<18;j++){let a=j/18*TAU,rad=impact*3;curve(r,u=>[Math.cos(a)*rad*u,Math.sin(a)*rad*u+.3,1.02],alpha(R,impact*.6),15,.025);}
 });
 if(t<133.88)text(c,'me → world',960,825,27,RED,'center',8);else{ps(c,100,100,825,171,'PS C:\\me> Test-Argument -Author you',[[illegal>.4?'you wrote: existence = false':'inspecting call stack ...',WHITE],['IllegalArgumentException: expected true',RED]],true);if(illegal>.4)text(c,'you?',1530,495,76,WHITE,'center',13);}
 return {...state,phase:'challenge / collision / ordered error stack',errorWindows:count,illegalParameter:illegal,impact};
}
export function iterations(c,t){const forward=step(t,138.4,1.95),back=step(t,140.35,.9),burst=step(t,141.25,.9),z=7-forward*78+back*46,cam=camera([Math.sin((t-138.4)*2)*.7,Math.sin(t)*.35,z],[0,0,z-16],Math.sin(t*2)*.075+burst*.28,52+burst*15),active=Math.round(31*(1-forward+back*.6));
 const state=gpu(c,cam,r=>{
  for(let k=0;k<32;k++)for(let ix=-1;ix<=1;ix++)for(let iy=-1;iy<=1;iy++){
   let center=[ix*5.3,iy*4.7,-k*2.9],id=k*9+(ix+1)*3+iy+1,explode=burst*(.35+rand(id)*2.5);center=center.map((v,j)=>v+(rand(id*17+j*41)-.5)*explode*18);
   if(center[2]>cam.eye[2]+8||center[2]<cam.eye[2]-95)continue;
   let hot=Math.abs(k-Math.round(forward*31-back*18))<2;
   cube(r,center,[3.2,3.2,1.5],alpha(burst>0?L:hot?G:C,hot?.95:.33),burst*(rand(id*11)-.5)*8,burst*(rand(id*7)-.5)*7,.014);
   if(ix===0&&iy===0){facingWord(r,cam,`layer ${String(k+1).padStart(2,'0')}`, [center[0]-1.3,center[1]+1.25,center[2]+.9],.2,hot?L:C);entity(r,center,burst>0?R:G,.06,t,30);}
   if(k<31&&burst<.1)r.line(center,[ix*5.3,iy*4.7,-(k+1)*2.9],alpha(hot?G:C,.5));
  }
  if(burst>0)for(let i=0;i<1300;i++){let a=rand(i)*TAU,rr=burst*(2+rand(i*7)*20),y=(rand(i*11)-.5)*20*burst;r.point([Math.cos(a)*rr,y,cam.eye[2]-10+Math.sin(a)*rr],i%3?R:L,.05+rand(i)*.05);}
 });
 text(c,t<140.35?'FORWARD / 32 layers':t<141.25?'BACKPROP / ∂L/∂θ':'NaN',120,165,t<141.25?32:112,t<141.25?CYAN:RED,'left',15);
 text(c,t<140.35?`state ${Math.min(32,1+Math.floor(forward*31))}/32`:t<141.25?'gradient: 4.415e3 → ∞':'float32  /  ∞ − ∞',125,221,24,WHITE,'left',7);
 return {...state,phase:t<140.35?'forward cube traversal':t<141.25?'backprop retreat':'NaN / cube explosion',forward,back,burst,realOverflow:GRAD.trace,extraInversion:(t>=141.25&&t<141.36)||(t>=141.53&&t<141.6)};
}
const CODE=['PS C:\\world> Invoke-Training -Unroll 32','for ($k=0; $k -lt 32; $k++) {','$h[$k+1] = $weight * $h[$k]','$grad += $h[$k] * $adjoint[$k]','}  # backward traversal','$weight -= $rate * $grad','loss: Infinity','gradient: NaN','InvalidOperation: state corrupted'];
export function falling(c,t){const u=t-142.5;c.fillStyle='#130007';c.fillRect(0,0,1920,941);text(c,'>_ PowerShell',100,106,25,WHITE,'left',7);line(c,[100,127],[1820,127],RED,2,8);
 for(let col=0;col<12;col++)for(let row=0;row<19;row++){
  let delay=col*.145+row*.012,age=Math.max(0,u-delay),fall=age*age*210,angle=age*(.35+rand(col*17+row)*1.6)*(col%2?1:-1),x=105+col*151+(rand(col*31+row)-.5)*age*45,y=175+row*34+fall;
  if(y>1150)continue;c.save();c.translate(x,y);c.rotate(angle);let str=CODE[row%CODE.length].slice((col%4)*3,(col%4)*3+11);text(c,str,0,0,20,(col+row)%3?RED:WHITE,'left',5);c.restore();
 }
 return {phase:'PowerShell / left-to-right code column collapse',firstColumnFall:u*u*210,lastColumnFall:Math.max(0,u-11*.145)**2*210};
}
const HITS=[145.85,146.78,147.70,148.62,149.55,150.47,151.39,152.31];
function cracks(r,x,y,seed,amount){for(let k=0;k<14;k++){let a=k/14*TAU+rand(seed*7+k)*.25,prev=[x,y,2.012];for(let j=1;j<=6;j++){let rr=j*.36*amount,q=[clamp(x+Math.cos(a)*rr+(rand(k*13+j+seed)-.5)*.17,-1.98,1.98),clamp(y+Math.sin(a)*rr+(rand(k*19+j+seed)-.5)*.17,-1.98,1.98),2.012];r.line(prev,q,alpha(k%4?L:R,.5));if(j%2===0)r.line(q,[clamp(q[0]+Math.cos(a+.7)*.36,-1.98,1.98),clamp(q[1]+Math.sin(a+.7)*.36,-1.98,1.98),2.015],alpha(L,.33));prev=q;}}}
export function sandbox(c,t){const n=HITS.filter(v=>t>=v).length,last=HITS[Math.max(0,n-1)],next=HITS.find(v=>v>=t)??HITS.at(-1),hit=HITS.reduce((s,v)=>s+pulse(t,v,.072),0),halt=t>=152.58,i0=Math.max(0,n-1),i1=Math.min(HITS.length-1,n),blend=step(t,HITS[i0],HITS[i1]-HITS[i0]||1),xp=lerp(Math.sin(i0*2.4),Math.sin(i1*2.4),blend)*.95,yp=lerp(Math.cos(i0*1.7),Math.cos(i1*1.7),blend)*.82,near=.6+.4*Math.sin((t-145.2)*2),z=halt?.1:lerp(-1.2,1.72,Math.max(...HITS.map(h=>pulse(t,h,.23)))),cam=camera([Math.sin((t-145.2)*.5)*3+hit*.13,1.3+hit*.1,lerp(11.5,8.5,near)],[0,0,0],hit*Math.sin(t*72)*.045,44);
 const state=gpu(c,cam,r=>{
  cube(r,[0,0,0],4,halt?C:L,0,0,.022);entity(r,[xp,yp,z],halt?C:R,.26,t,600);
  for(let i=0;i<n;i++)cracks(r,Math.sin(i*2.4)*.95,Math.cos(i*1.7)*.82,i,step(t,HITS[i],.17));
  for(let k=0;k<n*12;k++){const q=[(rand(k*7)-.5)*9,(rand(k*11)-.5)*6,-3-rand(k)*8];r.point(q,alpha(R,.55),.025);}
  if(halt){for(let k=0;k<10;k++){let y=-2+k*.44;r.line([-2,y,2.03],[2,y,2.03],alpha(C,.55));}facingWord(r,cam,'HALT',[0,.4,2.1],.56,L);}
 });
 if(hit>.08){c.save();c.globalAlpha=clamp(hit*.95);ps(c,90,100,790,194,'PS C:\\me> Remove-Program -Scope simulated',[[`deleted: ${n*17}   /   pending: ${256-n*17}`,WHITE],['MemoryAccessFault / device timeout',RED],['me: ignore; continue;',WHITE]],true);c.restore();}
 for(let i=0;i<Math.min(n,8);i++){const xx=i%2?1380:90,yy=325+Math.floor(i/2)*117;ps(c,xx,yy,420,97,'FAULT '+String(i+1).padStart(2,'0'),[],true);text(c,['AccessViolation','DeviceTimeout','StackOverflow','ContextLost','HeapCorruption','BusError','WatchdogTimeout','ThreadFault'][i],xx+18,yy+91,17,RED,'left',4);}
 text(c,halt?'SYSTEM INTERCEPT / process suspended':`me: ignore   /   impact ${n}`,960,865,30,halt?CYAN:RED,'center',7);
 return {...state,phase:halt?'system intercept / frozen':'sandbox impacts / accumulating cracks',hits:n,shake:hit,halt,mePosition:[xp,yp,z],sphereRadius:.26,boxHalfExtent:2};
}
