import {camera,cameraPath,clamp,smooth,lerp,step,rand,mix3,C,L,R,WHITE,CYAN,gpu,cube,text,line,alpha,rot} from './common.js';
import {heartPoint} from '../worldme-v4/objects.js';
import {SANDBOX,WORLD_COUNT,landscape,boundary,sandboxWorld,arrayWorlds,drawCursor} from './sandbox.js';
import {terminal,transformScreen,screenPose,frozenScreen,cursorFlight,projectPixel,rupture,finalRows,SCREEN} from './screen.js';
import {IMPACT} from './timeline.js';
export function ending(c,t){
 if(t<203.2){
  const p=step(t,198.2,3.5),cam=cameraPath(t,[{t:198.2,eye:[.3,.4,8.6],target:[0,.1,0],fov:43},{t:200.2,eye:[3.5,3,11.4],target:[0,0,0],fov:44},{t:203.2,eye:[3.2,3.3,12],target:[0,0,-3],fov:47}]);
  const state=gpu(c,cam,r=>{
   for(let i=0;i<3400;i++){const hp=heartPoint(i,1.9),x=(i%68/67-.5)*3.55,z=(Math.floor(i/68)/49-.5)*3.55,y=-.9+.24*Math.sin(x*1.5+t*.2)*Math.cos(z*1.4)+.1*Math.sin(x*3+z*2),q=mix3(hp,[x,y,z],p);r.point(q,mix3(R,C,p),lerp(.055,.027,p));}
   boundary(r,[0,0,0],1,alpha(C,p),{build:p});drawCursor(r,[0,.15,0],C,1.1);if(p>.9)landscape(r,t,[0,0,0],1,0,C);
  });
  text(c,p<.8?'restore runtime / release state':'sandbox[0001] / original boundary',110,133,26,CYAN,'left',6);
  return {...state,phase:'heart data / return to original sandbox',sandboxId:SANDBOX.id,restoration:p};
 }
 if(t<208.4){
  const u=t-203.2,expose=step(t,203.2,.7),gather=step(t,204.1,2.2),flatten=step(t,206.3,2.1),eye=mix3([3.2,3.3,12+(1-gather)*expose*33],[0,0,10],flatten),cam=camera(eye,mix3([0,0,-3],[0,0,0],flatten),0,lerp(47,44,flatten));let visible=0;
  const pixelsPerUnit=540/Math.tan(44*Math.PI/360)/10;
  const scaleX=lerp(1,SCREEN.w/(4*pixelsPerUnit),flatten),scaleY=lerp(1,SCREEN.h/(4*pixelsPerUnit),flatten),scaleZ=1-flatten;
  const warp=p=>[p[0]*scaleX,p[1]*scaleY+flatten*55/pixelsPerUnit,p[2]*scaleZ];
  const state=gpu(c,cam,r=>{
   visible=arrayWorlds(r,cam,t,Math.max(.22,1-gather*.78),0,expose*(1-gather));
   const plane={line:(a,b,col)=>r.line(warp(a),warp(b),col),point:(p,col,size)=>r.point(warp(p),col,size),tri:(a,b,d,col)=>r.tri(warp(a),warp(b),warp(d),col)};
   boundary(plane,[0,0,0],1,C,{detail:1});
   if(flatten<.64){landscape(plane,t,[0,0,0],1,1,C);drawCursor(plane,[0,.15,0],C,1-flatten*.6);}
  });
  if(flatten>.58){c.save();c.globalAlpha=step(flatten,.58,.42);terminal(c,{rows:finalRows,cursor:Math.floor(t*2.1)%2===0});c.restore();}
  text(c,flatten<.6?`${Math.round(WORLD_COUNT*(1-gather))} / parallel simulations`:'',110,133,26,CYAN,'left',5);
  return {...state,phase:'parallel simulations recollect / terminal is outer boundary',sandboxId:SANDBOX.id,visibleWorlds:visible,gather,flatten,depthExtent:4*scaleZ,terminalTargetPixels:[SCREEN.w,SCREEN.h]};
 }
 if(t<IMPACT){
  const pose=screenPose(t),typed='world.execute(me);'.slice(0,Math.round(step(t,209.55,1.28)*18)),charge=step(t,210.83,IMPACT-210.83);c.save();transformScreen(c,pose);const cur=terminal(c,{command:typed,rows:finalRows,cursor:t<210.83,blink:Math.floor(t*2.1)%2?.2:1});
  if(charge>0){c.save();c.globalAlpha=charge*.24;for(let j=0;j<16;j++)line(c,[0,j*60],[1920,j*60],CYAN);for(let i=0;i<33;i++)line(c,[i*60,0],[i*60,941],CYAN);c.restore();}c.restore();
  if(charge>0){let flight=cursorFlight(t,cur),q=projectPixel([flight.x,flight.y,flight.z],pose),f=1200/(1200-flight.z)*pose.scale;c.save();c.fillStyle=WHITE;c.shadowColor=CYAN;c.shadowBlur=18+charge*20;c.fillRect(q[0]-9*f,q[1]-19*f,18*f,38*f);c.restore();}
  return {phase:'same terminal / cursor winds up',sandboxId:SANDBOX.id,terminalPose:pose,command:typed,charge,cursorShape:[18,38],cursorDepth:charge?cursorFlight(t,cur).z:0};
 }
 return {...rupture(c,t),sandboxId:SANDBOX.id};
}
