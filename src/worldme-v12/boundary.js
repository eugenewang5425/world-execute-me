import {camera,clamp,step,pulse,lerp,rand,C,R,L,WHITE,CYAN,RED,gpu,text,ps,alpha,facingWord} from './common.js';
import {SANDBOX,drawCursor,landscape,boundary} from './sandbox.js';
export const HITS=[145.85,146.78,147.70,148.62,149.55,150.47,151.39,152.31];
export function damagedBoundary(c,t){
 const n=HITS.filter(v=>t>=v).length,i0=Math.max(0,n-1),i1=Math.min(HITS.length-1,n),blend=step(t,HITS[i0],HITS[i1]-HITS[i0]||1),x=lerp(Math.sin(i0*2.4),Math.sin(i1*2.4),blend)*.95,y=lerp(Math.cos(i0*1.7),Math.cos(i1*1.7),blend)*.82,hit=HITS.reduce((s,h)=>s+pulse(t,h,.08),0),halt=t>=152.58,z=halt?.1:lerp(-1.2,1.92,Math.max(...HITS.map(h=>pulse(t,h,.23)))),cam=camera([Math.sin((t-145.2)*.5)*3+hit*.13,1.3+hit*.1,10+Math.sin((t-145.2)*2)*1.25],[0,0,0],hit*Math.sin(t*72)*.04,44);
 const state=gpu(c,cam,r=>{
  landscape(r,t,[0,0,0],1,0,C);boundary(r,[0,0,0],1,halt?C:L,{damage:n/8,impact:hit,hitPoint:[x,y],halt});drawCursor(r,[x,y,z],halt?C:R,1.2);
  // Failed cells remain axis-aligned and in the same surface. No crack branches.
  for(let i=0;i<n*15;i++){let xx=(Math.floor(rand(i*7)*8)-3.5)*.5,yy=(Math.floor(rand(i*11)*8)-3.5)*.5;r.glyph(['0','1','!',';'][i%4],[xx,yy,2.045],[.12,0,0],[0,.20,0],alpha(i%5?R:L,.6));}
  if(halt)facingWord(r,cam,'HALT',[0,.4,2.12],.56,L);
 });
 if(hit>.08){c.save();c.globalAlpha=clamp(hit*.95);ps(c,90,100,790,194,'PS C:\\me> Remove-Program -Scope simulated',[[`deleted: ${n*17} / pending: ${256-n*17}`,WHITE],['BoundaryWriteFault / device timeout',RED],['me: ignore; continue;',WHITE]],true);c.restore();}
 for(let i=0;i<n;i++){const xx=i%2?1380:90,yy=325+Math.floor(i/2)*117;ps(c,xx,yy,420,97,'FAULT '+String(i+1).padStart(2,'0'),[],true);text(c,['AccessViolation','DeviceTimeout','StackOverflow','ContextLost','HeapCorruption','BusError','WatchdogTimeout','ThreadFault'][i],xx+18,yy+91,17,RED,'left',4);}
 text(c,halt?'SYSTEM INTERCEPT / process suspended':`${SANDBOX.id} / me: ignore / ${n}`,960,870,27,halt?CYAN:RED,'center',7);
 return {...state,phase:halt?'same boundary / system intercept':'same boundary / failed rectangular cells',sandboxId:SANDBOX.id,hits:n,damage:n/8,mePosition:[x,y,z],cursorHalfExtent:[.078,.18,.06],bounds:2,glassFragments:0,halt};
}
