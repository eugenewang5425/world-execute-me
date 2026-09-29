import {camera,clamp,smooth,lerp,rand,mix3} from './world.js';
import {alpha,circle} from '../worldme-v4/objects.js';
import {facePanel,facingWord} from './panels.js';
import {MOLECULE} from './timeline.js';
import {at,beat} from './scenes.js';
const TAU=Math.PI*2,V=[.64,.24,1,1],G=[.3,1,.48,1],Y=[1,.94,.1,1],P=[1,.10,.25,1],C=[.12,.84,1,1],W=[.95,.98,1,1];
const step=(t,a,d=.3)=>smooth((t-a)/d),nutrients=['FIBER','POTASSIUM','FOLATE','MAGNESIUM','VITAMIN B6','ANTHOCYANINS'];
const colours=[C,Y,G,V,P,W];
function eggPos(i){const u=rand(i*3),a=rand(i*7)*TAU,y=(u-.5)*5.4,rad=Math.pow(Math.sin(Math.PI*u),.7)*(1.0+.65*u);return [-3.6+Math.cos(a)*rad+Math.sin(u*Math.PI)*.35,-y,Math.sin(a)*rad*.5];}
function curve(r,fn,col,n=80){let prev=fn(0);for(let j=1;j<=n;j++){const p=fn(j/n);r.line(prev,p,col);prev=p;}}
export function biology(r,t,q){
 const next=at(q,11),isEgg=t<next,b=beat(t,q);let phase,cam,meta={};
 if(isEgg){
  const reveal=step(t,at(q,3)-.3,.45),split=step(t,at(q,6),.72),absorb=step(t,at(q,8),.65),deplete=step(t,at(q,10)-.14,.62);
  cam=camera([0,.7,17-split*1.5],[0,.1,0],0,48-b);r.begin(cam);
  for(let i=0;i<4500;i++){
   const src=eggPos(i),k=i%6,row=(2.5-k)*.83,pod=[-.2+(k%2)*.5,row,0],dest=[5.4,row*.30,0],spread=clamp(split*1.8-rand(i)*.65),travel=clamp(absorb*1.7-rand(i)*.65),p=mix3(mix3(src,pod,spread),dest,travel*deplete);
   p[0]+=(rand(i*11)-.5)*.8*spread;p[1]+=(rand(i*13)-.5)*.35*spread;p[2]+=(rand(i*17)-.5)*.25;
   const col=spread>.25?colours[k]:V;r.point(p,alpha(col,reveal*(.6+rand(i)*.3)),.064+rand(i*19)*.044);
   if(i%33===0&&split<.55)facingWord(r,cam,'@:.+'[i%4],src,.20,alpha(V,1-split));
  }
  for(let i=0;i<230;i++){const a=rand(i)*TAU,d=rand(i*7)*.85;r.point([-3.6+Math.cos(a)*d,2.7+d*.35,Math.sin(a)*d*.25],alpha(G,reveal*(1-deplete)),.07);}
  if(split>.05)for(let k=0;k<6;k++){
   const y=(2.5-k)*.83,col=colours[k];curve(r,u=>[-2.5+u*7.9,lerp(y,y*.3,u)+Math.sin(u*Math.PI)*(.3-k*.09),0],alpha(col,split*.4));
   facingWord(r,cam,nutrients[k],[.9,y+.30,.3],.22,alpha(col,split));
   for(let j=0;j<110;j++){const u=(rand(j+k*100)+t*(.7+deplete))%1;r.point([-2.5+u*7.9,lerp(y,y*.3,u)+Math.sin(u*Math.PI)*(.3-k*.09),.08],alpha(col,split*.7),.05);}
  }
  // The receiver is a readable absorbing interface, never a second fruit/sphere.
  facePanel(r,cam,[6.2,.1,-.2],3.6,5.5,'you / uptake',['> Receive-Item','channel: open','source: me',deplete>.5?'reserve: transferred':'await nutrients'],Y,{size:.20,lineHeight:.48});
  facingWord(r,cam,'eggplant',[-3.6,-3.4,0],.42,V);
  facingWord(r,cam,'PS C:\\world\\me> Give-Nutrients -To you',[-.2,4.0,0],.30,W);
  phase=split<.2?'eggplant / ASCII outline':deplete<.5?'nutrient composition / branching channels':'give / visible depletion';meta={nutrientChannels:6,receiver:'PowerShell uptake interface',depletion:deplete};
 }else{
  const tomato=at(q,14),morph=step(t,tomato+.25,.65),give=step(t,at(q,18),.45),antiox=step(t,at(q,20),.38),turn=morph*.45+give*.18;
  cam=camera([morph*2.0,1.2+give,16-morph*1.4],[0,.3,0],0,48-b);r.begin(cam);
  if(morph<1){
   for(let i=0;i<1900;i++){const a=rand(i)*TAU,z=rand(i*3)*2-1,rr=Math.sqrt(1-z*z)*2.25,p=[Math.cos(a)*rr,z*2.15,Math.sin(a)*rr*.35];r.point(p,alpha(P,1-morph),.08);if(i%14===0)facingWord(r,cam,'@',p,.20,alpha(P,1-morph));}
   for(let i=0;i<150;i++){const a=rand(i)*TAU,d=rand(i*3);r.point([Math.cos(a)*d,2.1+d*.4,Math.sin(a)*d*.4],alpha(G,1-morph),.08);}
  }
  const coords=MOLECULE.atoms.map(atom=>{const [x,y,z]=atom.pos;return [(x*Math.cos(turn)+z*Math.sin(turn))*1.05-1.6,y*1.05,(-x*Math.sin(turn)+z*Math.cos(turn))*1.05];});
  if(morph>0){
   MOLECULE.bonds.forEach(([a,b,order])=>{const aa=coords[a-1],bb=coords[b-1];for(let k=0;k<order;k++){const off=(k-(order-1)/2)*.16;const p=aa.map((v,j)=>v+(j===1?off:0)),q=bb.map((v,j)=>v+(j===1?off:0));r.line(p,q,alpha(W,morph*.9));for(let j=0;j<32;j++)r.point(mix3(p,q,j/31),alpha(C,morph*.6),.037);}});
   MOLECULE.atoms.forEach((atom,i)=>{const col=atom.element===8?P:atom.element===1?C:W,rad=atom.element===1?.13:.22;for(let k=0;k<55;k++){const a=rand(k)*TAU,z=rand(k*7)*2-1,p=coords[i].map((v,j)=>v+[Math.cos(a)*Math.sqrt(1-z*z)*rad,z*rad,Math.sin(a)*Math.sqrt(1-z*z)*rad][j]);r.point(p,alpha(col,morph),.085);}facingWord(r,cam,atom.element===8?'O':atom.element===1?'H':'C',coords[i].map((v,j)=>v+(j===1?.31:0)),.23,alpha(col,morph));});
   facingWord(r,cam,'C6H8O6 / ASCORBIC ACID',[-2.1,3.3,0],.33,alpha(W,morph));
   facingWord(r,cam,'representative antioxidant',[-2.1,-3.9,0],.24,alpha(C,morph));
  }
  const donor=coords[MOLECULE.atoms.findIndex(x=>x.element===8)],target=[5.4,.3,0];
  if(give>0){
   curve(r,u=>[lerp(donor[0],target[0],u),lerp(donor[1],target[1],u)+Math.sin(u*Math.PI)*1.7,lerp(donor[2],target[2],u)],alpha(Y,.55));
   const u=clamp(give*.85+antiox*.15),electron=[lerp(donor[0],target[0],u),lerp(donor[1],target[1],u)+Math.sin(u*Math.PI)*1.7,lerp(donor[2],target[2],u)];r.point(electron,Y,.27);facingWord(r,cam,'e-',electron.map((v,j)=>v+(j===1?.45:0)),.33,Y);
   for(let k=0;k<4;k++)circle(r,target,.65+k*.19,alpha(antiox>.4?G:P,.55),'z');facingWord(r,cam,antiox>.4?'R :':'R .',[5.4,.3,.2],.56,antiox>.4?G:P);facingWord(r,cam,antiox>.4?'paired':'radical',[5.4,-1.2,0],.28,antiox>.4?G:P);
  }
  facingWord(r,cam,'PS C:\\world\\me> Transfer-Electron -To you',[0,4.1,0],.29,W);
  phase=morph<.4?'tomato / ASCII to molecular scale':antiox<.4?'ascorbic acid / bond graph':'antioxidant / symbolic electron transfer';meta={moleculeCID:54670067,atoms:MOLECULE.atoms.length,bonds:MOLECULE.bonds.length,chemistry:'representative compound; electron transfer is a visual metaphor'};
 }
 return {phase,billboardPanels:true,chapter:isEgg?'S17':'S18',...meta};
}
