import {camera,step,mix3,alpha,C,L,R,G,gpu,cube,text,ps,WHITE,RED,CYAN} from './common.js';
import {drawCursor} from './sandbox.js';
import {languages} from './languages.js';
export const EX=[152.99,153.95,154.85,155.75,156.71,157.61,158.57,159.47,160.37,161.33,162.23,163.13];
export function nodePosition(id,generation){let p=[0,0,0];for(let d=0;d<generation;d++){const axis=d%3,bit=(id>>(generation-1-d))&1;p[axis]+=(bit?1:-1)*[4.5,3.1,3.1][axis]/2**(Math.floor(d/3)+1);}return p;}
const VIEWS=[[0,1.4,14],[8,2.4,12],[-6,7,12],[-8,-1.5,13],[7,5,13],[-6,3,12]];
export function executions(c,t){
 if(t>=164.09)return languages(c,t);
 const generation=EX.filter(a=>t>=a).length,now=EX[Math.max(0,generation-1)],grow=step(t,now,.35),previous=VIEWS[Math.max(0,generation-1)%VIEWS.length],next=VIEWS[generation%VIEWS.length],cam=camera(mix3(previous,next,grow),[0,0,0],.04*Math.sin(generation),45),count=2**generation;
 const state=gpu(c,cam,r=>{
  if(!generation)drawCursor(r,[0,0,0],C,2);
  else for(let id=0;id<count;id++){
   const parent=nodePosition(id>>1,generation-1),dest=nodePosition(id,generation),p=mix3(parent,dest,grow),scale=generation<4?.20:generation<7?.13:.07;
   // Current generation is a spatial lattice; no binary tree accumulated behind it.
   r.line(parent,p,alpha(R,.55*(1-grow)));r.quad(p,[scale*.40,0,0],[0,scale,0],L);r.point(p,C,scale*.40);
   for(let d=0;d<Math.min(generation,3);d++){let neighbor=id^(1<<d);if(neighbor>id)r.line(p,mix3(nodePosition(neighbor>>1,generation-1),nodePosition(neighbor,generation),grow),alpha(R,.21));}
  }
  if(generation>=3)cube(r,[0,0,0],[5.3,3.9,3.9],alpha(R,.24));
 });
 text(c,`generation ${String(generation).padStart(2,'0')} / ${Math.min(3,generation)}D`,108,149,27,RED,'left',6);text(c,count.toLocaleString('en-US'),108,238,76,WHITE,'left',9);
 if(t>=157.61&&t<159.35)ps(c,108,665,690,197,'PS C:\\me> Resume-Process -After HALT',[['guard: overridden in simulated world',WHITE],['Remove-Program -Next other.exe',RED],['me: ignore; queue resumed',WHITE]],true);
 else if(t>=159.35)text(c,`deletion queue resumed / ${Math.floor((t-159.35)*95)} removed`,110,839,23,RED,'left',6);
 return {...state,phase:'cursor division / 1D 2D 3D spatial lattice',generation,dimensions:Math.min(3,generation),leafCount:count,grow,holdInversion:generation%2===1,cameraDirection:generation%VIEWS.length,bypass:t>=157.61};
}
