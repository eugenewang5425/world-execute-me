import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,C,G,L,WHITE,CYAN,GOLD,gpu,cube,curve,entity,stars,text,line,dot,ps,alpha,audio} from './common.js';
import {terminal,transformScreen,SCREEN} from './screen.js';
import {SANDBOX,WORLD_COUNT,drawCursor,landscape,boundary,sandboxWorld,arrayWorlds} from './sandbox.js';
export function opening(c,t){
 const beat=audio(t);
 if(t<5.11){
  const p=smooth(t/5),probe=document.createElement('canvas').getContext('2d'),cursor=terminal(probe),pose={scale:lerp(3.25,1,p),focus:[lerp(cursor.x+9,960,p),lerp(cursor.y+19,485,p)]};
  c.save();transformScreen(c,pose);terminal(c,{cursor:true,blink:Math.floor(t*2.1)%2?.16:1,rows:t>3.3?['sandbox[0001] / unallocated']:[]});c.restore();
  return {phase:'same PowerShell / cursor close-up',terminalPose:pose,cursorShape:[18,38],sandboxId:SANDBOX.id};
 }
 if(t<16.33){
  const guard=step(t,8.29,.45),assembly=step(t,10.99,1.4),cam=cameraPath(t,[{t:5.11,eye:[0,.8,11],target:[0,0,0],fov:43},{t:8.29,eye:[2,2,11],target:[0,0,0],fov:43},{t:11,eye:[4,3.5,12],target:[0,0,0],fov:44},{t:14,eye:[-2,2,10],target:[0,0,0],fov:43},{t:16.33,eye:[3.2,3.6,12],target:[0,0,0],fov:44}]);
  const state=gpu(c,cam,r=>{
   stars(r,t,.08);
   if(t<10.99){for(let k=0;k<7;k++){let yy=(k-3)*.24;curve(r,u=>[-7+u*7,yy*(1-u),0],alpha(C,.5),90,.035);let q=(t*1.8+k*.12)%1;r.point([-7+q*7,yy*(1-q),0],L,.12);}drawCursor(r,[0,0,0],C,1.3);if(guard>0)boundary(r,[0,0,0],.45,C,{build:guard});}
   else {for(let k=0;k<27;k++){let p=[k%3-1,Math.floor(k/3)%3-1,Math.floor(k/9)-1],spread=lerp(2.1,.48,assembly);cube(r,p.map(v=>v*spread),.36,alpha(C,.65*(1-step(t,13.57,1.5))));}drawCursor(r,[0,.15,0],C,lerp(.2,1.3,assembly));if(t>12.67){for(let j=0;j<12;j++){let a=j/12*Math.PI*2;curve(r,u=>[Math.cos(a)*lerp(4,.08,u),Math.sin(a)*lerp(2.5,.15,u),0],alpha(C,.15),32);let q=step(t,12.67+j*.09,.7);r.point([Math.cos(a)*lerp(4,.08,q),Math.sin(a)*lerp(2.5,.15,q),0],L,.06);}}}
  });
  const command=t<8.29?'Enable-Power':t<10.99?'Enable-Protection':t<12.67?'New-Object -Name me':'Initialize-Parameters';
  ps(c,100,105,645,143,'PS C:\\world> '+command,[[t<10.99?'process: me / active':'position: [0,0,0] / identity: cursor',CYAN]]);
  return {...state,phase:command,sandboxId:SANDBOX.id,identity:'cursor'};
 }
 if(t<21.5){
  const birth=step(t,16.33,1),shrink=step(t,18.37,1.03),scale=lerp(1.95,1,shrink),guard=step(t,19.4,.35),tap=pulse(t,20.02,.19)+pulse(t,20.94,.16),pos=[lerp(0,1.90,clamp(tap)),.15,0];
  const cam=cameraPath(t,[{t:16.33,eye:[3.2,3.6,12],target:[0,0,0],fov:44},{t:17.7,eye:[5,4.6,13],target:[0,0,0],fov:46},{t:19.4,eye:[3.2,3.2,11.5],target:[0,0,0],fov:43},{t:20.05,eye:[5.2,2,10],target:[.5,.1,0],fov:44},{t:21.5,eye:[3.2,3.3,12],target:[0,0,-3],fov:47}]);
  const state=gpu(c,cam,r=>{
   landscape(r,t,[0,0,0],scale*birth,1,C);drawCursor(r,pos.map(v=>v*scale),C,scale*1.3);
   boundary(r,[0,0,0],scale,C,{build:step(t,18.37,.85),detail:t>18.37?1:0,impact:tap*.7});
   if(t>=19.4){for(let k=0;k<9;k++){let y=(k-4)*.45;r.line([2,y,-2],[2,y,2],alpha(tap>.45?G:C,.23+tap*.5));}if(tap>.12)for(let k=0;k<7;k++)r.point([2,.15+(k-3)*.13,0],L,.08*tap);}
  });
  ps(c,100,105,650,171,'PS C:\\world> '+(t<18.37?'New-World':'Start-Simulation'),[[`${SANDBOX.id} / ${t<19.4?'allocating space':'bounds: ±2.00'}`,CYAN],[t<19.4?'world -> container':'escape denied / position clamped',t<19.4?WHITE:GOLD]]);
  return {...state,phase:t<18.37?'world construction':t<19.4?'world shrinks inside sandbox':'sandbox constraint / visible rebound',worldScale:scale,sandboxId:SANDBOX.id,mePosition:pos,cursorRadius:.085,bounds:2,tap,build:birth};
 }
 const u=t-21.5,spread=step(t,21.5,1.4),flight=step(t,21.5,2),advance=Math.max(0,u-1)*7.8,finish=step(t,32.5,1.7),eye=[3.2+.42*Math.sin(u*.6)*flight,3.3+.35*Math.sin(u*.9)*flight,12-advance*flight],target=[lerp(0,2.6,flight),lerp(0,1.6,flight),eye[2]-15];
 const cam=camera(eye,target,.065*Math.sin(u*.65)*flight,47+beat.attack*1.5);
 let visible=0;const state=gpu(c,cam,r=>{
  // The primary simulation remains fixed while its siblings move to their slots.
  sandboxWorld(r,cam,[0,0,0],1,t,{label:true,col:C,detail:1});
  if(spread>.03)visible=arrayWorlds(r,cam,t,Math.max(.20,spread),0,spread);
 });
 text(c,`${WORLD_COUNT.toLocaleString('en-US')} / parallel simulations`,110,133,26,CYAN,'left',5);text(c,'same world · independent boundaries',110,177,20,'#819baa');
 if(finish>0){
  // Match the next V11 dimension shot's exact initial point coordinates and view.
  c.save();c.globalAlpha=finish;c.fillStyle='#030609';c.fillRect(0,0,1920,941);c.restore();
  const cloudCam=camera([0,2.3,11],[0,0,0],0,43);
  c.save();c.globalAlpha=finish;gpu(c,cloudCam,r=>{for(let i=0;i<180;i++)r.point([(rand(i*7)-.5)*5,(rand(i*11)-.5)*4,(rand(i*13)-.5)*3],alpha(C,.9),.075);});c.restore();
 }
 return {...state,phase:'parallel sandbox array / corridor flight',sandboxId:SANDBOX.id,worldCount:WORLD_COUNT,visibleWorlds:visible,travelDistance:advance,pointCloudJoin:finish};
}
