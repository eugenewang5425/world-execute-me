import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,rot,TAU,C,G,L,R,P,WHITE,CYAN,GOLD,RED,PURPLE,gpu,cube,curve,entity,circle,stars,text,line,path,dot,ps,alpha,project,tag,audio,facingWord} from './common.js';
const COUNT=[164.09,164.57,165.05,165.47,165.95,166.25,166.61];
export function languages(c,t){let idx=Math.min(5,Math.max(0,COUNT.findLastIndex(a=>t>=a))),age=t-COUNT[idx],a=age*3.5,cam=camera([Math.sin(a)*2.3,1.6,12],[0,0,0],.06*Math.sin(a),45),word=['Ein','Dos','Trois','넷','Fem','六'][idx];
 let state=gpu(c,cam,r=>{
  const off=idx%2?[-2.3,0,0]:[2.3,0,0];
  if(idx===0){for(let k=0;k<15;k++)cube(r,[off[0],0,-k*.62],4.5,alpha(k%2?R:L,.48),a*.12,0);}
  if(idx===1){for(let arm=0;arm<2;arm++)curve(r,u=>{let angle=u*TAU*3+a+arm*Math.PI;return[off[0]+Math.cos(angle)*2,(u-.5)*6,Math.sin(angle)*2]},arm?L:R,420,.05);}
  if(idx===2){for(let k=0;k<15;k++){let rad=2.8-k*.12;for(let j=0;j<3;j++){let q=j/3*TAU+a,z=-k*.25;r.line([off[0]+Math.cos(q)*rad,Math.sin(q)*rad,z],[off[0]+Math.cos(q+TAU/3)*rad,Math.sin(q+TAU/3)*rad,z],k%2?R:L);}}}
  if(idx===3){for(let i=0;i<4;i++){let q=i/4*TAU+a;cube(r,[off[0]+Math.cos(q)*2,Math.sin(q)*2,0],2,R,a,.4);entity(r,[off[0]+Math.cos(q)*2,Math.sin(q)*2,0],L,.1,t);}}
  if(idx===4){for(let j=0;j<5;j++)curve(r,u=>{let q=u*TAU;return rot([Math.cos(q)*2.8,Math.sin(q)*2.8,0],j/5*TAU+a,j*.4).map((v,k)=>v+off[k]);},j%2?R:L,180,.035);}
  if(idx===5){for(let side=0;side<6;side++)for(let j=0;j<170;j++){let axis=Math.floor(side/2),p=[(rand(j*7)-.5)*4.6,(rand(j*11)-.5)*4.6,(rand(j*13)-.5)*4.6];p[axis]=(side%2?1:-1)*2.3;p=rot(p,a*.4,.3);r.point(p.map((v,k)=>v+off[k]),side%2?R:L,.044);}}
 });
 const x=idx%2?1360:550;text(c,word,x,520,idx===3||idx===5?150:106,WHITE,'center',20);text(c,`${idx+1} / ${['DE','ES','FR','KO','SV','ZH'][idx]}`,x,602,25,RED,'center',8);
 if(t>=166.61){c.save();c.globalAlpha=step(t,166.61,.15);c.fillStyle='#060106';c.fillRect(0,0,1920,941);text(c,'EXECUTION',960,497,93,WHITE,'center',18);c.restore();}
 return {...state,phase:'multilingual / native script spatial counting',language:['de','es','fr','ko','sv','zh'][idx],word,number:idx+1,extraInversion:age<.045};
}
