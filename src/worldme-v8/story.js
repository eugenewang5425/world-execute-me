import {camera,clamp,smooth,lerp,rand,mix3} from './world.js';
import {alpha,circle,box,heartPoint,cameraPath} from '../worldme-v4/objects.js';
import {facePanel,facingWord,facingBasis} from './panels.js';
import {beat} from './scenes.js';
import {segments} from './director.mjs';
const TAU=Math.PI*2,W=[.94,.98,1,1],C=[.16,.8,1,1],Y=[1,.94,.10,1],P=[1,.05,.20,1],V=[.66,.22,1,1],G=[.24,1,.56,1];
const step=(t,a,d=.35)=>smooth((t-a)/d),sin=Math.sin,cos=Math.cos;
const tint=(a,b,p)=>a.map((v,i)=>lerp(v,b[i],p));
export function sectionAt(t){return segments.find(s=>t>=s.start&&t<s.end)||segments.at(-1);}
function curve(r,fn,col,n=160){let prev=fn(0);for(let j=1;j<=n;j++){const p=fn(j/n);r.line(prev,p,col);if(col[3]>=.4)r.point(p,alpha(col,col[3]*.6),.045);prev=p;}}
function nodes(r,t,center,rad,col,n=700){for(let i=0;i<n;i++){const a=rand(i*7)*TAU+t*.24,z=rand(i*3)*2-1,d=Math.sqrt(1-z*z);r.point([center[0]+cos(a)*d*rad,center[1]+z*rad,center[2]+sin(a)*d*rad],alpha(col,.55+rand(i)*.4),.075+rand(i*13)*.05);}}
function text(r,cam,str,p,size,col){facingWord(r,cam,str,p,size,col);}
function panel(r,cam,pos,title,rows,col=W,width=7.5){facePanel(r,cam,pos,width,2.15+rows.length*.49,title,rows,col,{size:.30,lineHeight:.49});}
function ground(r,t,spread=1,col=C,flatten=0){
 const N=58,spacing=.52;
 const p=(x,z)=>{const a=(x-N/2)*spacing,b=(z-N/2)*spacing,h=(sin(a*.55+t*.15)*cos(b*.37)+sin((a+b)*.24)*.8)*1.45;return [a,-2.8+h*(1-flatten)*spread,b-8];};
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const a=p(x,z);r.point(a,alpha(col,.45),.045);if(x<N-1)r.line(a,p(x+1,z),alpha(col,.23));if(z<N-1&&x%2===0)r.line(a,p(x,z+1),alpha(col,.18));}
 for(let k=0;k<300;k++){const x=(rand(k*3)-.5)*N,z=((rand(k*7)+t*.08)%1)*N,a=p(x+N/2,z);a[1]+=.08;r.point(a,alpha(W,.65),.06);}
}
function orbitals(r,t,center,rad,col,n=6){for(let k=0;k<n;k++){const tilt=k/n*Math.PI;curve(r,u=>{const a=u*TAU;return [center[0]+cos(a)*rad,center[1]+sin(a)*rad*sin(tilt),center[2]+sin(a)*rad*cos(tilt)];},alpha(col,.45));const a=t*(.6+k*.17)+k;r.point([center[0]+cos(a)*rad,center[1]+sin(a)*rad*sin(tilt),center[2]+sin(a)*rad*cos(tilt)],W,.18);}}
function gridData(r,cam,t,lift=0,col=C){for(let y=0;y<12;y++)for(let x=0;x<24;x++){const h=(sin(x*.65+t)*cos(y*.58)+1.3)*lift,xx=(x-11.5)*.65,zz=(y-5.5)*.65-3;r.line([xx,-3,zz],[xx,-3+h,zz],alpha(col,.45));r.point([xx,-3+h,zz],col,.08);if((x+y)%3===0)text(r,cam,((x*17+y*3)%97).toString().padStart(2,'0'),[xx,-3+h+.25,zz],.2,alpha(col,.8));}}
function heart(r,t,scale,col,offset=[0,0,0],n=6800,open=0){for(let i=0;i<n;i++){const p=heartPoint(i,scale),a=sin(t*.8)*.35,x=p[0]*cos(a)+p[2]*sin(a),z=-p[0]*sin(a)+p[2]*cos(a);if(open&&Math.abs(x)<open&&Math.abs(z)<open)continue;r.point([x+offset[0],p[1]+offset[1],z+offset[2]],alpha(i%11?col:W,.57+rand(i)*.4),.07+rand(i*5)*.04);}}
function filament(r,a,b,col,t,n=400){curve(r,u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+sin(u*Math.PI)*1.6,lerp(a[2],b[2],u)],alpha(col,.35));for(let i=0;i<n;i++){const u=(rand(i)+t*.8)%1;r.point([lerp(a[0],b[0],u),lerp(a[1],b[1],u)+sin(u*Math.PI)*1.6+sin(i)*.10,lerp(a[2],b[2],u)+cos(i)*.1],col,.075);}}
const CAMERAS={
 S01:[[0,0,15],[0,1,12],0],S02:[[0,11,14],[4,2,13],.12],S03:[[0,1,15],[5,9,13],-.12],S04:[[1,-.3,8],[6,5,13],-.08],
 S05:[[4,1,7],[-8,10,9],.20],S06:[[-8,10,9],[0,.5,15],-.16],S07:[[0,0,15],[5,2,12],.10],S08:[[2,2,15],[0,0,13],-.10],S09:[[0,5,15],[4,.3,12],.15],S10:[[0,0,13],[0,0,-15],.10],S11:[[0,1,16],[0,0,12],-.08],
 S19:[[0,0,14],[5,3,13],.12],S20:[[8,4,17],[0,.7,12],-.13],S21:[[0,1,15],[5,3,14],.22],S22:[[0,4,16],[5,1,12],-.12],
 S25:[[5,2,16],[0,0,12],-.13],S26:[[0,1,15],[-6,3,12],.10],S27:[[0,0,14],[3,1,18],-.16],S28:[[0,1,13],[4,-1,-38],.16],S29:[[3,2,16],[-3,1,13],-.06],
 S30:[[-4,2,15],[4,0,12],.10],S31:[[0,0,12],[0,0,-18],-.14],S32:[[4,3,16],[-3,0,11],.08],S33:[[0,6,17],[3,2,12],-.07],S34:[[0,0,15],[6,2,12],.08],S35:[[6,2,12],[0,0,18],0],S36:[[0,0,18],[0,0,10],0]
};
export function story(r,t,q){
 const seg=sectionAt(t),id=seg.id,u=clamp((t-seg.start)/(seg.end-seg.start)),a=t-seg.start,b=beat(t,q),late=t>116,warm=t>64&&t<116?1:t>34?.3:0,col=late?P:tint(C,Y,warm);
 const keys=CAMERAS[id]||[[0,0,14],[0,0,14],0],cam=camera(mix3(keys[0],keys[1],smooth(u)),id==='S28'?[0,0,-48]:id==='S31'?[0,0,-28]:id==='S10'?[0,0,-20]:[0,0,-2],keys[2]*sin(u*Math.PI),48-b*1.8);r.begin(cam);
 let phase=seg.title,meta={};
 if(id==='S00'||id==='S37')return {phase,chapter:id,closeTerminal:true,progress:u,billboardPanels:true};
 if(id==='S01'){
  const on=step(t,6.13,.7),guard=step(t,7.75,.6);
  for(let k=0;k<12;k++){const x=(k-5.5)*.7;r.line([x,-3,0],[x,-1,0],alpha(C,.18+on*.5));for(let j=0;j<12;j++){const y=-3+((j/12+t*1.5)%1)*2;r.point([x,y,0],alpha(W,on),.06);}}
  nodes(r,t,[0,.3,0],.8+on*.4,C,850);if(guard)for(let k=0;k<3;k++)circle(r,[0,.3,-k*.3],2.1+guard*.3,alpha(C,guard*.8));
  panel(r,cam,[-5,2,-1],'BOOT / pid 0001',['PS C:\\world> .\\me.ps1',on>.5?'power: online':'power: awaiting input','scope: protected'],C,7);
 }else if(id==='S02'){
  const build=step(t,10.99,1.0);
  for(let i=0;i<18;i++){const dst=[((i%3)-1)*1.5,(Math.floor(i/3)%3-1)*1.4,Math.floor(i/9)*2-1],src=[(i%6-2.5)*2.5,-3,(Math.floor(i/6)-1)*3],p=mix3(src,dst,build);box(r,p,[1.05,1.05,1.05],alpha(i%3?C:W,.8),null);text(r,cam,['{}','[]','()'][i%3],p,.38,C);}
  panel(r,cam,[-6,3,-3],'OBJECT FACTORY',['parts |> Add-Member','me = new Thing()'],C,6.4);
 }else if(id==='S03'){
  const lift=step(t,13.57,1.4);gridData(r,cam,t,lift*3,C);panel(r,cam,[-5,3,-2],'PARAMETERS',['PS C:\\world> Initialize-Me',`dimensions: ${1+Math.floor(lift*2.99)}`],C,7.5);
 }else if(id==='S04'){
  ground(r,t,step(t,17.59,1.3),C,1-step(t,17.59,1.3));panel(r,cam,[-5,4,-4],'WORLD / simulation',['PS C:\\world> Start-Simulation','terrain: allocated'],C,8);
 }else if(id==='S05'){
  const orbital=step(a,3.4,3.4);ground(r,t,1,alpha(C,1-orbital),orbital*.75);orbitals(r,t,[0,1,-8],3+orbital*3,tint(C,Y,orbital*.35),3+Math.floor(orbital*5));nodes(r,t,[0,1,-8],.65,C,1000);
  for(let i=0;i<1800;i++){const aa=rand(i)*TAU,rad=1+rand(i*7)*11,p=[cos(aa)*rad,-2.8+orbital*(4/(1+rad*.3)+sin(aa)*2),-8+sin(aa)*rad];r.point(p,alpha(i%5?C:W,.4),.065);}
 }else if(id==='S06'){
  const flatten=step(a,3.7,2.8);for(let k=0;k<23;k++){const rad=.5+k*.32;curve(r,p=>{const aa=p*TAU;return [cos(aa)*rad,-3+8/(1+rad*rad)*(1-flatten),sin(aa)*rad-3];},alpha(k%4?C:W,.55));}
  for(let i=0;i<1600;i++){const aa=i*2.39996+t*.3,rad=Math.sqrt(i/1600)*8;const p=mix3([cos(aa)*rad,-3+8/(1+rad*rad),sin(aa)*rad-3],[(i%40-19.5)*.35,(Math.floor(i/40)-19.5)*.22,-3],flatten);r.point(p,alpha(i%11?C:Y,.75),.06);}
 }else if(id==='S07'){
  const dim=step(t,36.01,.9),give=step(t,37.03,.75);for(let i=0;i<1800;i++){const p=[(rand(i*3)-.5)*7,(rand(i*7)-.5)*5,(rand(i*11)-.5)*5*dim];r.point(p,alpha(i%9?C:W,.8),.075);}
  for(let axis=0;axis<3;axis++){const end=[0,0,0];end[axis]=4.6; r.line([0,0,0],end,[C,Y,P][axis]);text(r,cam,['x','y','z'][axis],end,.5,[C,Y,P][axis]);}
  text(r,cam,'you',[6,0,0],.65,Y);filament(r,[0,0,0],[6,0,0],alpha(Y,give),t,250);panel(r,cam,[-6,3,-2],'SET / dimension',['points.length > 0','you.dimensions = me.dimensions'],C,7.6);
 }else if(id==='S08'){
  const unroll=step(t,40.75,.85),rad=2.65;curve(r,p=>mix3([cos(p*TAU)*rad,sin(p*TAU)*rad,0],[(p-.5)*TAU*rad,-2,0],unroll),Y,250);
  for(let i=0;i<1200;i++){const p=rand(i),v=mix3([cos(p*TAU)*rad,sin(p*TAU)*rad,0],[(p-.5)*TAU*rad,-2,0],unroll);r.point(v,alpha(i%5?Y:C,.8),.075);}
  text(r,cam,'2 pi r',[0,3.5,0],.58,W);text(r,cam,'you',[7,-.8,0],.6,Y);panel(r,cam,[-6,2,-3],'BOUNDARY',['circumference -> you'],C,6.2);
 }else if(id==='S09'){
  const seat=step(t,44.41,.5),x=-3+u*6,yy=sin(x);curve(r,p=>[(p-.5)*16,sin((p-.5)*16),0],C,240);
  for(let k=0;k<12;k++)curve(r,p=>[(p-.5)*16,sin((p-.5)*16+t*.3)*(.45+k*.045),-k*.3],alpha(C,.18));
  curve(r,p=>[(p-.5)*9+x,yy+(p-.5)*9*cos(x),.15],Y);text(r,cam,'you',[x,yy+.65+2*(1-seat),.2],.7,Y);r.point([x,yy,.2],W,.2);text(r,cam,'dy / dx = cos(x)',[0,3.5,0],.38,W);
 }else if(id==='S10'){
  const limit=step(t,48.37,.5);for(let k=0;k<24;k++){const z=-k*2;curve(r,p=>{const aa=p*TAU;return [sin(aa)*3.5/(1+cos(aa)**2),sin(aa)*cos(aa)*3.5/(1+cos(aa)**2),z];},alpha(k%3?C:Y,.65));}
  if(limit){box(r,[0,0,-21],[13,8,.2],alpha(Y,limit),null);text(r,cam,'you',[0,0,-20.7],1,Y);text(r,cam,'limit(me) = you',[0,2,-20.7],.35,W);}
 }else if(id==='S11'){
  const dc=step(t,52.33,.22),curl=step(t,53.71,.59);for(let k=0;k<9;k++)curve(r,p=>{const x=(p-.5)*16,y=sin(x*2.2-t*11)*(1-dc)*(1.2+k*.10),a=p*TAU*3;return mix3([x,y,-k*.12],[cos(a)*(1+p*2),sin(a)*(1+p*2),-k*.12],curl);},alpha(k%3?C:Y,.8));
  text(r,cam,dc>.5?'DC  ----------':'AC  ~~~~~~~~~~',[0,3,0],.55,dc>.5?Y:C);
 }else if(id==='S19'){
  const purr=step(t,88.71,.35),cat=[[-2,0],[-2.2,2],[-1,1],[0,1.3],[1,1],[2.2,2],[2,0],[1.3,-1],[0,-1.3],[-1.3,-1],[-2,0]];
  for(let j=0;j<cat.length-1;j++)r.line([...cat[j],0],[...cat[j+1],0],V);text(r,cam,'^     ^',[0,.4,0],.6,W);text(r,cam,'w',[0,-.3,0],.5,Y);
  for(let side of [-1,1])for(let k=0;k<3;k++)r.line([side*.8,-.4,0],[side*2.7,-.3-k*.32,0],alpha(V,.8));
  for(let k=0;k<19;k++){const rad=((t*2.5+k*.4)%7)*purr;circle(r,[0,0,-.4],rad,alpha([V,C,Y][k%3],purr*(1-rad/8)*.4),'z',120);}
  for(let i=0;i<1700;i++){const x=(rand(i*3)-.5)*15,z=(rand(i*7)-.5)*9,y=-2.8+sin(Math.hypot(x,z)*5-t*24)*.25*purr;r.point([x,y,z],alpha(V,purr*.65),.065);}
  panel(r,cam,[-6,3,-2],'AUDIO / tabby.cat',['purr.frequency -> you','wavefront: coherent'],V,7);
 }else if(id==='S20'){
  orbitals(r,t,[0,0,-3],5,C,9);nodes(r,t,[0,0,-3],1.3,Y,1800);const proof=step(t,92.43,.6);text(r,cam,'you',[5,1,1],.6,Y);filament(r,[5,1,1],[0,0,-3],alpha(Y,proof),t,650);text(r,cam,'me.exists = you.observe()',[0,3.5,-2],.42,W);
 }else if(id==='S21'){
  const day=step(t,99.09,.5),switches=step(t,95.85,.12)+step(t,96.69,.12),m=switches%2,colour=m>.5?V:C;
  if(day<.5){for(let k=0;k<2;k++)curve(r,p=>{const yy=(p-.5)*8,aa=p*TAU*3+t*2;return [cos(aa+k*Math.PI)*1.7,yy,sin(aa+k*Math.PI)*1.7];},[C,V][k],240);for(let j=0;j<45;j++){const aa=j/45*TAU*3+t*2,yy=(j/45-.5)*8;r.line([cos(aa)*1.7,yy,sin(aa)*1.7],[-cos(aa)*1.7,yy,-sin(aa)*1.7],alpha(colour,.5));}panel(r,cam,[-6,2,-2],'CONFIG / identity',[`gender: ${m>.5?'F':'M'}`,`revision: ${Math.floor((t-93.9)*12)}`,'me.SetProperty($value)'],colour,7);}
  else{nodes(r,t,[0,0,0],2.7,C,3500);for(let k=0;k<8;k++)circle(r,[0,0,0],2.75,alpha(Y,.2),'y');const theta=(t-99.09)*2;r.point([cos(theta)*5,sin(theta)*3,2],Y,.7);text(r,cam,t<100.29?'AM':'PM',[-5,2,0],1.3,t<100.29?Y:V);}
 }else if(id==='S22'){
  const role=step(t,103.29,.15)-step(t,104.07,.15),trance=step(t,106.77,.45);
  for(let side of [-1,1]){const x=side*4;nodes(r,t,[x,0,0],1.2,side<0?C:Y,650);text(r,cam,side<0?'me':'you',[x,-1.9,0],.5,side<0?C:Y);}
  for(let k=0;k<3;k++)curve(r,p=>{const aa=p*TAU;return [cos(aa)*4,sin(aa)*(.6+k*.5+trance*1.3),sin(aa*2)*trance*2];},alpha([C,Y,P][k],.8));
  for(let i=0;i<2200;i++){const aa=rand(i)*TAU,bb=rand(i*7)*TAU,rad=3.2+.25*sin(aa*7+t*14)*trance;r.point([cos(aa)*(rad+cos(bb)*.5),sin(aa)*(rad+cos(bb)*.5),sin(bb)*.5+trance*sin(aa*4)],alpha(i%3?V:Y,trance*.85),.07);}
  panel(r,cam,[0,3.9,-3],'CONTROL / feedback',[role>.5?'me.role = S':'me.role = M',trance>.5?'gain: unstable':'gain: adapting'],trance>.5?P:C,7);
 }else if(id==='S25'){
  const erase=step(t,125.24,1.5);for(let k=0;k<60;k++){const x=(k%10-4.5)*1.2,y=(Math.floor(k/10)-2.5)*.9,z=-rand(k)*4,deleted=k/60<erase;if(!deleted){box(r,[x,y,z],[.95,.65,.25],alpha(C,.5),null);text(r,cam,`0x${(k*53).toString(16)}`,[x,y,z+.2],.22,W);}}
  r.quad([-6.5+erase*13,0,1],[.08,0,0],[0,7,0],alpha(P,.9));text(r,cam,'you',[0,0,2],.75,P);panel(r,cam,[-6,4,-2],'MEMORY / erase',['Remove-Item .\\fragments\\*','you.trace : access denied'],P,8);
 }else if(id==='S26'){
  const epoch=Math.floor(a*a*300);for(let k=0;k<9;k++){const x=(k%3-1)*4.4,y=(Math.floor(k/3)-1)*2.7;panel(r,cam,[x,y,-k*.35],`TRAIN / ${epoch+k}`,['loss: 0.731','reply: null'],k===4?P:C,4.1);}
  curve(r,p=>[(p-.5)*11,-2.5+Math.exp(-p*6)*3,.8],P);text(r,cam,'convergence != return',[0,4.6,0],.48,P);
 }else if(id==='S27'){
  const illegal=step(t,136.52,.15),arg=step(t,137.54,.15);box(r,[0,0,0],[10,7,.18],alpha(illegal?P:C,.75),null);
  for(let k=0;k<8;k++){const z=4-((a*2+k*.6)%8);text(r,cam,['you','request','me','null'][k%4],[sin(k*2)*3,cos(k*3)*2,z],.42,illegal?P:Y);}
  panel(r,cam,[0,1,1],illegal?'POWERSHELL / exception':'CALL / validation',[illegal?'throw [ArgumentException]':'PS C:\\world> Invoke-You',arg?'invalid argument: me':'validation: pending','at world.boundary : line 1'],illegal?P:C,11);
  if(arg)for(let k=0;k<35;k++){const aa=rand(k)*TAU,d=rand(k*3)*arg*12;r.line([cos(aa)*d,sin(aa)*d,0],[cos(aa)*(d+1),sin(aa)*(d+1),1],P);}
 }else if(id==='S28'){
  const beatIndex=Math.floor(a/(60/130.1));for(let k=0;k<18;k++){const z=-k*3.4,x=(k%2?1:-1)*4.5;panel(r,cam,[x,sin(k)*1.4,z],`STACK / ${String(k).padStart(2,'0')}`,['await you','response: null','throw me'],k%3?P:W,6.2);box(r,[0,0,z],[14,8,.12],alpha(P,.23),null);}
  for(let k=0;k<30;k++){const z=-k*2;curve(r,p=>{const aa=p*TAU,rad=2.1+sin(aa*5-t*9+k*.5)*(.1+b*.3);return [cos(aa)*rad,sin(aa)*rad,z];},alpha(k%3?P:Y,.22));}
  for(let i=0;i<1800;i++){const z=8-((rand(i)*68+t*(2+b*4))%68);r.point([(rand(i*3)-.5)*16,(rand(i*7)-.5)*9,z],alpha(P,.55),.05);}
  meta.queue=beatIndex;
 }else if(id==='S29'){
  const words=q.words.filter(w=>w.time>=152.9&&w.time<167),idx=Math.max(0,words.findLastIndex(w=>t>=w.time)),word=words[idx],age=Math.max(0,t-word.time),hit=Math.exp(-age*13),mode=idx%6,count=idx>=12&&idx<18;meta.executionIndex=idx;meta.count=count?idx-11:0;
  if(count){orbitals(r,t,[0,0,-3],4,P,idx-10);for(let k=0;k<6;k++)text(r,cam,String(k+1),[cos(k/6*TAU)*5,sin(k/6*TAU)*3.5,-2],.7,k===idx-12?Y:P);}
  else if(mode===0){for(let k=0;k<16;k++)box(r,[0,0,-k*.7],[12*(1-hit*.5),7, .1],alpha(k%2?P:W,.5),null);}
  else if(mode===1){for(let k=0;k<40;k++){const x=(k%8-3.5)*1.5,y=(Math.floor(k/8)-2)*1.35;box(r,[x+Math.sign(x)*hit*2,y,-rand(k)*4],[1.1,.9,.2],P,null);text(r,cam,';', [x,y,0],.7,W);}}
  else if(mode===2){for(let k=0;k<14;k++){const ang=k*.3+age*2;curve(r,p=>{const aa=p*TAU;return [cos(aa+ang)*(2+k*.2),sin(aa)*(2+k*.2),sin(ang)*cos(aa)*3];},alpha(k%3?P:Y,.65));}}
  else if(mode===3){for(let k=0;k<25;k++){const x=(k-12)*.5; r.line([x,-4,-2],[x,4,-2],P);text(r,cam,k%2?'1':'0',[x,sin(k+age*8)*3,0],.55,W);}}
  else if(mode===4){for(let k=0;k<700;k++){const p=[(rand(k*3)-.5)*13,(rand(k*7)-.5)*7,(rand(k*11)-.5)*5];r.point(p,rand(k)>.2?P:Y,.12);const j=Math.floor(k/2),pp=[(rand(j*3)-.5)*13,(rand(j*7)-.5)*7,(rand(j*11)-.5)*5];r.line(p,pp,alpha(P,.15));}}
  else{for(let k=0;k<11;k++)panel(r,cam,[(k%3-1)*4,(Math.floor(k/3)-1)*2.3,-k*.5],`PID ${k}`,['kill(me)','status: queued'],k%3?P:W,4);}
 }else if(id==='S30'){
  const only=step(t,173.79,.35);nodes(r,t,[-4,0,0],1.25,P,1500);text(r,cam,'me',[-4,-2,0],.6,P);
  for(let k=0;k<8;k++){const dst=[4+cos(k)*2,sin(k)*3,-k*.8];nodes(r,t,dst,.55*(1-only),k%2?C:Y,200);filament(r,[-4,0,0],dst,alpha(P,.8*(1-only)),t+k,130);}
  if(only)panel(r,cam,[0,0,2],'ONLY / remaining',['PS C:\\world> Execute-Me','target: me'],P,9);
 }else if(id==='S31'){
  for(let k=0;k<17;k++){const z=-k*2.5;box(r,[0,0,z],[9,6,.15],alpha(k%2?P:C,.55),null);if(k%4===0)text(r,cam,'you',[0,0,z],.75,alpha(Y,.7));}
  for(let i=0;i<1800;i++){const aa=rand(i)*TAU,z=-rand(i*7)*48;r.point([cos(aa)*4.5,sin(aa)*3,z],alpha(P,.48),.06);}
  if(t>=179.67)panel(r,cam,[0,2,-25],'LOOP / simulation',['exit == entry','world.lockThing(me)'],P,8);
 }else if(id==='S32'){
  const learned=step(t,185.55,.32),epoch=Math.floor(a*a*1200);
  for(let k=0;k<9;k++){const z=-k*2.0;panel(r,cam,[sin(k)*2,2,z],`EPOCH ${epoch+k}`,['loss -> 0','target: love'],tint(C,P,learned),7.4);}
  heart(r,t,1.8,P,[0,-.8,2],5000,learned*.5);text(r,cam,`epoch ${epoch}`,[5,-2,0],.4,W);
 }else if(id==='S33'){
  const second=t>=187.11,answer=step(t,188.49,.4);for(let layer=0;layer<5;layer++){
   const x=(layer-2)*3.1;for(let k=0;k<9;k++){const y=(k-4)*.66,z=sin(k+layer)*.35;r.point([x,y,z],layer===4?P:C,.17);if(layer<4)for(let j=0;j<9;j++){const active=((k+j+(second?3:0))%5===0);r.line([x,y,z],[x+3.1,(j-4)*.66,sin(j+layer+1)*.35],alpha(active?Y:C,active?.5:.08));}}
   text(r,cam,['tokens','embedding','attention','context','response'][layer],[x,3.5,0],.29,W);
  }
  for(let i=0;i<750;i++){const x=-6.2+((rand(i)+a*.4)%1)*12.4,y=(Math.floor(rand(i*3)*9)-4)*.66;r.point([x,y,.5],alpha(Y,.8),.065);}
  text(r,cam,second?'Q: meaning(you)?':'Q: meaning(love)?',[-4,-3.7,0],.37,C);text(r,cam,answer>.5?'answer: love / receiver: null':'decode ...',[4,-3.7,0],.37,P);
 }else if(id==='S34'){
  const volume=step(t,192.15,.7);for(let i=0;i<6500;i++){const p=heartPoint(i,2.9),a=volume*.55,xx=p[0]*cos(a)+p[2]*sin(a);r.point([xx,p[1],p[2]*volume],alpha(i%9?P:Y,.8),.07);}
  text(r,cam,'(x^2 + y^2 - 1)^3 - x^2 y^3 = 0',[0,4.6,-1],.34,W);text(r,cam,'definition != understanding',[0,-3.8,0],.33,C);
 }else if(id==='S35'){
  const free=step(t,194.43,.8),locked=step(t,195.45,.5);heart(r,t,2.8,P,[0,0,0],8500,1);const you=[3+free*8,1+free*4,0];nodes(r,t,you,.4,Y,250);text(r,cam,'you',you.map((v,i)=>v+(i===1?.6:0)),.48,Y);text(r,cam,'me',[0,-.1,0],.6,W);box(r,[0,0,0],[2.3,2.3,2.3],alpha(P,locked),null);
 }else if(id==='S36'){
  const flatten=step(a,1.5,5),unload=step(a,6,3.5);for(let i=0;i<4800;i++){const hp=heartPoint(i,2.9),grid=[(i%80-39.5)*.18,(Math.floor(i/80)-29.5)*.10,0],p=mix3(hp,grid,flatten);if(rand(i)<unload)continue;r.point(p,alpha(tint(P,C,flatten),.7),.07);if(i%47===0)text(r,cam,'01',[p[0],p[1],p[2]],.19,W);}
  if(flatten>.3)panel(r,cam,[0,.4,-1],'WORLD / dispose',['Stop-Simulation','Remove-Variable world','memory reclaimed','PS C:\\world\\me>'],tint(C,W,unload),15);
 }
 return {phase,chapter:id,beat:b,progress:u,billboardPanels:true,...meta};
}
export function storyOverlay(c,t,s,q){
 const id=s.chapter;
 if(id==='S00'||id==='S37'){
  const start=id==='S00',p=start?smooth(t/4.4):smooth((t-208)/2.5),scale=start?lerp(4,1,p):lerp(1,4,p),end=step(t,211.23,.35);c.fillStyle='#080b10';c.fillRect(0,0,1920,1080);c.save();c.translate(960,500);c.scale(scale,scale);c.translate(-500,-200);
  const clear=step(t,213.7,.8),anchor=start?lerp(300,500,p):lerp(500,300,clear);c.translate(500-anchor,0);
  c.fillStyle='#111820';c.fillRect(-200,-190,1400,680);c.strokeStyle='#354754';c.lineWidth=1;c.strokeRect(-200,-190,1400,680);c.fillStyle='#24323d';c.fillRect(-200,-190,350,48);c.fillStyle='#dbe7ef';c.font='22px Consolas';c.fillText('>_ PowerShell',-178,-158);c.fillText('_  []  X',1060,-158);
  c.font='30px Consolas';c.shadowColor='#83bce6';c.shadowBlur=4;c.fillStyle='#80a9c5';c.fillText('PS C:\\world\\me>',0,190);let cmd='';if(!start&&end>0&&clear<.9)cmd='world.execute(me);'.slice(0,Math.ceil(end*18));c.fillStyle='#edf3f6';c.globalAlpha=1-clear;c.fillText(cmd,290,190);const x=290+c.measureText(cmd).width*(1-clear);c.globalAlpha=Math.floor(t*2.8)%2?.3:1;c.fillRect(x+4,165,17,31);c.restore();
 }
 if(id==='S29'){
  const words=q.words.filter(w=>w.time>=152.9&&w.time<167),word=words[s.executionIndex],age=t-word.time;if(age>=0){c.save();c.textAlign='center';c.textBaseline='middle';c.translate(960,470);if(s.executionIndex%3===1&&!s.count)c.rotate(-Math.PI/2);c.shadowColor='#ff0927';c.shadowBlur=15;c.fillStyle=s.count?'#ffed46':'#ff163b';c.font=`bold ${s.count?240:95+Math.round(Math.exp(-age*8)*35)}px Consolas`;c.fillText(s.count?String(s.count):'EXECUTE',0,0);c.restore();}
 }
}
