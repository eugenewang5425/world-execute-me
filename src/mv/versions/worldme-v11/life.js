import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,rot,TAU,C,G,L,R,P,WHITE,CYAN,GOLD,RED,PURPLE,gpu,cube,curve,entity,circle,stars,text,line,path,dot,ps,alpha,project,tag,audio} from './common.js';
import {TARGETS} from './timeline.js';
function chart(c,x,y,w,title,fn,col,lo,hi,t){
 c.save();c.globalAlpha=.7;for(let i=0;i<=4;i++)line(c,[x,y+i*27],[x+w,y+i*27],'#223440');for(let i=0;i<8;i++)line(c,[x+i*w/8,y],[x+i*w/8,y+108],'#172630');c.restore();line(c,[x,y],[x,y+108],'#668995');line(c,[x,y+108],[x+w,y+108],'#668995');text(c,title,x,y-21,24,col,'left',5);text(c,String(hi),x-10,y+8,15,col,'right');text(c,String(lo),x-10,y+108,15,col,'right');
 path(c,u=>[x+u*w,y+108-(clamp((fn(t-(1-u)*2.5)-lo)/(hi-lo)))*108],180,col,2.7,8);dot(c,x+w,y+108-clamp((fn(t)-lo)/(hi-lo))*108,4,col);text(c,'t →',x+w-40,y+139,18,'#839baa');
}
export function sensation(c,t){
 const p=step(t,65.0,1.2),contact=step(t,66.1,.35),threshold=step(t,67.12,.15),cam=cameraPath(t,[{t:64.3,eye:[-.6,3,11],target:[0,.65,0],fov:43},{t:65.7,eye:[3.2,3.1,11],target:[0,.65,0],fov:44},{t:67.1,eye:[5.2,2.7,9.8],target:[.6,.6,0],fov:44},{t:68.4,eye:[2,3.1,13],target:[.4,.8,0],fov:43},{t:71.7,eye:[.2,2.5,12],target:[.2,.8,0],fov:43}]);
 const impact=.72+contact*.3;
 const state=gpu(c,cam,r=>{
  // Printed circuit me: orthogonal traces, chip and contacts; no second membrane.
  cube(r,[-2.9,.45,0],[3.2,2.3,.12],alpha(C,.55),0,0,.05);cube(r,[-3.2,.6,.14],[.85,.85,.12],L,0,0,.14);
  for(let k=0;k<12;k++){const yy=(k-5.5)*.14+.6;let pts=[[-3.2,yy,.20],[-2.0,yy,.2],[-2.0,yy*.62,.2],[lerp(-.8,1.0,p),yy*.62,.2]];for(let j=0;j<3;j++)r.line(pts[j],pts[j+1],alpha(C,.68));for(let i=0;i<3;i++){let q=((t*1.5+i/3+k*.07)%1)*3,j=Math.min(2,Math.floor(q));r.point(mix3(pts[j],pts[j+1],q-j),L,.075);}}
  // Lipid bilayer with a local voltage-gated aperture at the circuit contact.
  for(let iy=0;iy<47;iy++)for(let iz=0;iz<43;iz++){
   let y=(iy/46-.5)*4.6+.7,z=(iz/42-.5)*3.9,rr=Math.hypot(y-.7,z),bend=.13*(y-.7)**2+.1*z*z;
   const wave=pulse(t,67.15+rr*.24,.13),base=[1.1+bend,y,z];
   if(rr<.32+.18*threshold)continue;
   for(let sheet=0;sheet<2;sheet++){let q=[base[0]+sheet*.15+wave*.08,base[1],base[2]];r.point(q,sheet?alpha(G,.26+wave*.7):alpha(C,.32+wave*.68),.04+wave*.025);if(sheet===0&&iy%2===0)r.line(q,[q[0]+.15,q[1],q[2]],alpha(L,.15));}
  }
  for(let j=0;j<2;j++)curve(r,u=>{let a=u*TAU;return[1.11+j*.15,.7+Math.cos(a)*(.34+.18*threshold),Math.sin(a)*(.34+.18*threshold)]},threshold?G:C,100,.06);
  if(contact>0)for(let i=0;i<90;i++){let ph=(t*2+i/90)%1;r.point([.75+ph*1.8,.7+(rand(i*7)-.5)*.4,(rand(i*3)-.5)*.4],alpha(G,contact),.065);}
  if(threshold>0)for(let k=0;k<5;k++){let age=t-(67.12+k*.26);if(age<0||age>2.1)continue;let rad=age*2.3;curve(r,u=>{let a=u*TAU,y=Math.cos(a)*rad,z=Math.sin(a)*rad;return [1.1+.13*y*y+.1*z*z,y+.7,z]},alpha(k%2?G:C,(1-age/2.1)*.65),150,.043);}
 });
 tag(c,'me / circuit',[-3.2,.6,.25],cam,CYAN,-95);tag(c,'you / membrane',[1.35,1.8,0],cam,GOLD,90);
 const vin=x=>x<65.65?0:1.15*Math.exp(-Math.pow((x-66.2)/.43,2))+.45*Math.exp(-Math.pow((x-68.3)/.25,2));
 const current=x=>.9*Math.exp(-Math.pow((x-66.47)/.25,2))+.32*Math.exp(-Math.pow((x-68.48)/.21,2));
 const potential=x=>-70+105*Math.exp(-Math.pow((x-67.32)/.17,2))-15*Math.exp(-Math.pow((x-67.67)/.23,2))+12*Math.exp(-Math.pow((x-66.85)/.25,2));
 chart(c,145,757,455,'V / circuit',vin,CYAN,0,1.5,t);chart(c,740,757,455,'I / channel',current,WHITE,0,1,t);chart(c,1335,757,435,'Vm / action potential',potential,GOLD,-90,40,t);
 text(c,threshold?'threshold crossed → response':'stimulus → contact → integration',960,135,28,threshold?GOLD:CYAN,'center',6);
 return {...state,phase:'circuit contact / ion channel / action potential',circuitMe:true,membraneYou:true,contact,threshold,signals:{voltage:vin(t),current:current(t),membranePotential:potential(t)}};
}
function dna(c,t){const p=step(t,96.27,.36),cam=camera([.7,1.1,9.8],[0,.1,0],0,44);const state=gpu(c,cam,r=>{for(let side=0;side<2;side++)curve(r,u=>{let a=u*TAU*3+t*.75;return[Math.cos(a+side*Math.PI)*.7,(u-.5)*5.1,Math.sin(a+side*Math.PI)*.7]},side?mix3(G,P,p):mix3(C,G,p),300,.06);for(let i=0;i<35;i++){let a=i/34*TAU*3+t*.75,y=(i/34-.5)*5.1;r.line([Math.cos(a)*.7,y,Math.sin(a)*.7],[-Math.cos(a)*.7,y,-Math.sin(a)*.7],alpha(L,.3));}});
 text(c,'F',610,520,190,p<.5?WHITE:'#253b47','center',p<.5?18:0);text(c,'M',1320,520,190,p>.5?GOLD:'#253b47','center',p>.5?18:0);line(c,[785,450],[1135,450],p>.5?GOLD:CYAN,2,5);text(c,'gender parameter',960,155,27,CYAN,'center');text(c,`me.gender = "${p>.5?'M':'F'}"`,960,815,30,WHITE,'center',7);return {...state,phase:'F / M parameter switch',gender:p>.5?'M':'F'};}
const land=(lon,lat)=>{
 const ell=(x,y,rx,ry)=>((lon-x)/rx)**2+((lat-y)/ry)**2<1;
 return ell(-105,44,36,27)||ell(-72,9,15,22)||ell(-61,-24,20,30)||ell(20,4,24,36)||ell(50,48,48,20)||ell(108,35,36,28)||ell(134,-25,21,15)||ell(-40,73,17,13)||lat<-74;
};
function earth(c,t){let p=step(t,99.39,1.25),spin=lerp(-.5,Math.PI-.5,p),cam=camera([0,2.3,10.2],[0,0,0],0,43);let state=gpu(c,cam,r=>{
 for(let j=0;j<84;j++)for(let k=0;k<160;k++){let lat=-Math.PI/2+j/83*Math.PI,lon=k/160*TAU,phi=lon+spin,normal=[Math.cos(lat)*Math.sin(phi),Math.sin(lat),Math.cos(lat)*Math.cos(phi)],sun=Math.max(0,normal[0]*-.65+normal[2]*.6),a=.12+sun*.88,terrain=land(k/160*360-180,lat*180/Math.PI);r.point(normal.map(v=>v*2.7),terrain?[.45*a,.95*a,.73*a,.88]:[.13*a,.5*a,.95*a,.67],terrain?.078:.055);}
 for(let j=0;j<8;j++)circle(r,[0,0,0],2.74+j*.012,alpha(C,.025),'z',170);
 r.line([-.4,-3.1,0],[.4,3.1,0],alpha(L,.5));entity(r,[-5.1,1.2,0],G,.38,t,220);
 });text(c,'AM',565,420,98,p<.5?GOLD:'#344657','center',p<.5?15:0);text(c,'PM',1360,610,98,p>.5?CYAN:'#344657','center',p>.5?15:0);text(c,`${String(Math.floor(6+p*12)).padStart(2,'0')}:00`,960,820,39,WHITE,'center',7);return {...state,phase:'Earth rotation / day night',earthAngle:spin,hour:6+p*12};}
function roles(c,t){let swap=step(t,103.71,.6),trance=step(t,105.35,2),theta=(t-100.83)*.18,me=[lerp(-1.9,1.9,swap),lerp(1.55,-1.55,swap),0],you=me.map(v=>-v),cam=camera([Math.sin(theta)*3,1.2,12],[0,0,0],Math.sin(t)*.025,43);
 const state=gpu(c,cam,r=>{
  for(let k=0;k<2;k++){let y=k?1.55:-1.55;r.quad([0,y-.3,0],[5,0,0],[0,0,2.7],alpha(k?G:C,.06));for(let j=-4;j<=4;j++)r.line([j*.5,y-.3,-1.35],[j*.5,y-.3,1.35],alpha(L,.14));}
  entity(r,me,C,.3,t);entity(r,you,G,.3,t);let top=me[1]>0?me:you,bottom=me[1]>0?you:me;
  for(let k=0;k<8;k++){let off=(k-3.5)*.07,a=[top[0]+off,top[1]-.2,.1],b=[bottom[0]+off,bottom[1]+.2,.1];r.line(a,b,alpha(L,.16));let flow=(t*1.5+k*.09)%1;r.point(mix3(a,b,flow),L,.065);}
  if(trance)for(let j=0;j<13;j++)curve(r,u=>{let a=u*TAU,rad=2+j*.12;return[Math.cos(a)*rad,Math.sin(a)*rad*.68,Math.sin(a*3+t*5+j*.2)*.3]},alpha(j%2?P:C,trance*.16),150,.032);
 });
 tag(c,'me',me,cam,CYAN,-85);tag(c,'you',you,cam,GOLD,85);text(c,'S',734,350,94,swap<.5?CYAN:GOLD,'center',12);text(c,'M',1186,690,94,swap<.5?GOLD:CYAN,'center',12);text(c,'control ↓',960,457,23,WHITE,'center',5);return {...state,phase:'role hierarchy / exchange / trance',mePosition:me,youPosition:you,role:swap<.5?'S':'M'};
}
export function lifeRoles(c,t){return t<97.05?dna(c,t):t<100.83?earth(c,t):roles(c,t);}
export function learning(c,t){const p=clamp((t-182.3)/3.55),epoch=Math.floor(p*80),record=TARGETS.states[epoch],cam=camera([0,.5,13],[0,.3,0],0,43),flow=(t-182.3)*2.4;
 let state=gpu(c,cam,r=>{
  const layers=[6,13,13,6],nodes=layers.map((n,j)=>Array.from({length:n},(_,i)=>[-6.7+j*1.18,(i-(n-1)/2)*.27+.3,Math.sin(j*.8)*.1]));
  for(let j=0;j<3;j++)for(let i=0;i<layers[j];i++)for(let k=0;k<layers[j+1];k++){let a=nodes[j][i],b=nodes[j+1][k];r.line(a,b,alpha(j%2?P:C,.08+rand(i*19+k)*.12));let q=(flow-j*.18)%1;if(k%4===0&&q>0)r.point(mix3(a,b,q),L,.038);}
  nodes.forEach((layer,j)=>layer.forEach(pt=>{r.point(pt,j===3?G:L,.09);if(j===3)r.line(pt,[-1.4,.3,0],alpha(G,.32));}));
  curve(r,u=>[lerp(-1.4,.2,u),.3,0],G,80,.045);
  for(let i=0;i<TARGETS.target.length;i++){let a=TARGETS.initial[i],b=TARGETS.target[i],res=record.residual;let x=b[0]+(a[0]-b[0])*res,y=b[1]+(a[1]-b[1])*res;r.point([3.9+x*.79,.3+y*.79,Math.sin(i*2.4)*res*2],mix3(C,G,p),.095+.05*res);}
 });
 ps(c,110,130,640,194,'PS C:\\me> Learn-Form -Target love',[[`step ${epoch}/80   lr 0.12`,CYAN],[`reconstruction loss ${record.loss.toExponential(2)}`,GOLD],['coordinate parameters → output',WHITE]]);
 text(c,'ENCODE',390,813,24,CYAN,'center',5);text(c,p>.93?'LOVE / resolved':'LOVE / reconstructing',1350,813,24,GOLD,'center',5);
 return {...state,phase:'left network / particle LOVE reconstruction',epoch,loss:record.loss,particleCount:TARGETS.target.length,outputResidual:record.residual,networkIsSchematic:true};
}
