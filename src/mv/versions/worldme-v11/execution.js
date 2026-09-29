import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,rot,TAU,C,G,L,R,P,WHITE,CYAN,GOLD,RED,PURPLE,gpu,cube,curve,entity,circle,stars,text,line,path,dot,ps,alpha,project,tag,audio,facingWord} from './common.js';
const EX=[152.99,153.95,154.85,155.75,156.71,157.61,158.57,159.47,160.37,161.33,162.23,163.13];
const COUNT=[164.09,164.57,165.05,165.47,165.95,166.25,166.61];
function treePosition(level,index,rotation){let spread=9*Math.pow(.52,Math.floor(level/2)),x=0,y=0;for(let k=1;k<=level;k++){let bit=index>>(level-k)&1,sign=bit?1:-1;if(k%2)x+=sign*9*Math.pow(.52,Math.floor(k/2))*.35;else y+=sign*9*Math.pow(.52,Math.floor(k/2))*.24;}return rot([x,y,-level*.26+1.5],rotation,.13*Math.sin(rotation));}
export function executions(c,t){let generation=EX.filter(a=>t>=a).length,grow=step(t,EX[Math.max(0,generation-1)],.3),rotation=(t-152.9)*.22+.1*generation,cam=camera([Math.sin(rotation)*2,1.4,13.2+generation*.08],[0,0,-.2],Math.sin(rotation)*.045,45);
 if(t>=164.09)return languages(c,t);
 let state=gpu(c,cam,r=>{for(let level=0;level<=generation;level++){let size=1<<level;for(let i=0;i<size;i++){const p=treePosition(level,i,rotation),parent=treePosition(Math.max(0,level-1),i>>1,rotation),q=level===generation?mix3(parent,p,grow):p;if(level)r.line(parent,q,alpha(level===generation?L:R,level===generation?.95:.52));r.point(q,level===generation?L:R,level<4?.12:.035);}}});
 text(c,'processes',110,151,25,RED,'left',6);text(c,(2**generation).toLocaleString('en-US'),110,237,74,WHITE,'left',10);
 if(t>=157.61&&t<159.35)ps(c,110,620,685,210,'PS C:\\me> Resume-Process -After HALT',[['guard: overridden in simulated world',WHITE],['Remove-Program -Next other.exe',RED],['me: ignore; queue resumed',WHITE]],true);
 else if(t>159.35)text(c,`deletion queue resumed / ${Math.floor((t-159.35)*95)} removed`,110,839,23,RED,'left',6);
 return {...state,phase:'execution / accumulating rotating binary tree',generation,leafCount:2**generation,bypass:t>=157.61,grow,rotation,extraInversion:EX.some(a=>t>=a&&t<a+.065)};
}
function languages(c,t){let idx=Math.min(5,Math.max(0,COUNT.findLastIndex(a=>t>=a))),age=t-COUNT[idx],a=age*3.5,cam=camera([Math.sin(a)*2.3,1.6,12],[0,0,0],.06*Math.sin(a),45),word=['Ein','Dos','Trois','넷','Fem','六'][idx];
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
// Square sheets and the same connections survive the transformation into weapons.
export function layered(c,t){
 const cycle=t<171.51?0:t<175.11?1:2,begin=[167,171.51,175.11][cycle],fire=[170.55,174.27,177.99][cycle],u=t-begin,charge=step(t,fire-.8,.65),attack=step(t,fire,.28),phase=(t-167)*2.15,rotY=(t-167)*.33,cam=cameraPath(t,[{t:167,eye:[6,5.5,14],target:[0,0,0],fov:43},{t:168.65,eye:[4,3,12],target:[0,.5,0],fov:43},{t:170.15,eye:[4,1,10],target:[0,1,0],fov:46},{t:171.51,eye:[-5,4,14],target:[0,0,0],fov:45},{t:173.8,eye:[2,2,11],target:[0,.5,0],fov:44},{t:175.11,eye:[5,4,13],target:[0,0,0],fov:43},{t:177.8,eye:[1,2,10],target:[0,1,0],fov:45},{t:178.83,eye:[-2,2.5,15],target:[0,1,-1],fov:45}]);
 const levelCount=5,active=Math.floor(phase)%levelCount,positions=Array.from({length:5},(_,layer)=>Array.from({length:25},(_,i)=>{let p=[(i%5-2)*.52,(layer-2)*1.48,(Math.floor(i/5)-2)*.52];const collapse=charge*.87,core=[0,1,0];return rot(p.map((v,j)=>lerp(v,core[j],collapse)),rotY,.02);}));
 let state=gpu(c,cam,r=>{
  // Visible packets progress along the exact connections that flash the receiving sheet.
  for(let layer=0;layer<4;layer++)for(let i=0;i<25;i++)for(let k=0;k<3;k++){
   let j=(i*7+k*9)%25,a=positions[layer][i],b=positions[layer+1][j],flow=((phase-layer)%5+5)%5,hot=flow<1;
   r.line(a,b,alpha(hot?G:R,(hot?.75:.29)*(1-attack)));if(hot&&attack<.9){let q=mix3(a,b,flow);r.point(q,L,.065+charge*.045);r.line(mix3(a,b,Math.max(0,flow-.09)),q,L);}
  }
  if(attack<1)for(let layer=0;layer<5;layer++)positions[layer].forEach((p,i)=>{
   const lit=layer===active||charge>.25,col=lit?G:[1,.25,.13,1],alphaV=(lit?.65:.22)*(1-attack),right=rot([.44*(1-charge*.7),0,0],rotY),up=rot([0,0,.44*(1-charge*.7)],rotY);
   r.quad(p,right,up,alpha(col,alphaV));r.point(p,alpha(lit?L:R,(lit?1:.65)*(1-attack)),lit?.065:.035);
  });
  if(charge>.1)entity(r,[0,1,0],L,.10+charge*.32,t,550);
  const elapsed=t-fire;
  for(let k=0;k<14;k++){
   const angle=k/14*TAU,dist=5.1,pos=[Math.cos(angle)*dist,1+Math.sin(angle)*dist*.62,-2.2+Math.sin(angle*2)*1.2];
   let hit=step(elapsed,.13+k*.017,.16),drift=hit*(.4+rand(k)*.6);
   if(attack<1){const output=rot([0,lerp(2.96,1,charge*.87),0],rotY);r.line(output,pos,alpha(P,(.12+.20*charge)*(1-attack)));}
   cube(r,pos.map((v,j)=>v+(j===1?drift:0)),.5,alpha(hit?R:P,hit?.23:.62),hit*3+k,.15);
   if(elapsed>=0){let progress=clamp((elapsed-k*.018)/.42),ball=mix3([0,1,0],pos,progress);curve(r,u=>mix3([0,1,0],ball,u),alpha(G,(1-progress)*.85),40,.045);entity(r,ball,progress>.92?R:G,.105+.06*attack,t,90);if(progress>.92)for(let m=0;m<15;m++){let a=m/15*TAU;let e=Math.max(0,elapsed-.42-k*.018);r.point([pos[0]+Math.cos(a)*e*3,pos[1]+Math.sin(a)*e*3,pos[2]+(rand(m+k)-.5)*e*5],alpha(m%3?R:L,clamp(1-e)),.056);}}
  }
 });
 if(attack<.8){for(let layer=0;layer<5;layer++){let q=project(rot([-1.7,(layer-2)*1.48,0],rotY),cam);text(c,`layer ${layer+1}`,clamp(q[0]-120,90,1750),clamp(q[1],110,870),20,layer===active?GOLD:'#ad5b65','right',layer===active?6:0);}}
 text(c,attack>.1?'EXECUTION / discharge':charge>.1?'converge / charge':'propagate / activate',115,130,27,attack>.1?WHITE:GOLD,'left',8);
 return {...state,phase:attack>.1?'light spheres / attack along network routes':'rotating layered network / highlighted reception',layers:5,activeLayer:active,rotation:rotY,charge,attack,cycle,extraInversion:t>=fire&&t<fire+.085};
}
