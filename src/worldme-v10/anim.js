// V10: physical response, actual learning trajectories, actual adjoint growth.
// Three-dimensional geometry uses the existing high-performance WebGL renderer.
import {SAMPLE,STUDY,CUES,LEARN,GRAD,AUDIO,W,H,FPS} from './timeline.js';
import {createWorld,camera,clamp,smooth,lerp,mix3,rand} from '../worldme-v8/world.js';
import {cameraPath,circle,box,alpha} from '../worldme-v4/objects.js';
import {facingWord} from '../worldme-v8/panels.js';
import {typedLine} from '../worldme-v4/terminal.js';
const TAU=Math.PI*2,FONT='Consolas, monospace';
const WHITE='#eaf5f8',CYAN='#8defff',GOLD='#ffd269',RED='#ff3159',VIOLET='#b392ff',INK='#192027';
const C=[.35,.88,1,1],G=[1,.69,.26,1],R=[1,.08,.23,1],P=[.63,.38,1,1],LIGHT=[.86,.97,1,1];
let world;
const step=(t,a,d)=>smooth((t-a)/d);
const pulse=(t,a,w=.12)=>Math.exp(-Math.pow((t-a)/w,2));
function audio(t){const f=Math.round(t*60);return {level:AUDIO.rms[f]||0,attack:AUDIO.attack[f]||0};}
function text(c,str,x,y,size=24,col=WHITE,align='left',glow=0){c.save();c.font=`${size}px ${FONT}`;c.fillStyle=col;c.textAlign=align;c.shadowColor=col;c.shadowBlur=glow;c.fillText(str,x,y);c.restore();}
function line(c,a,b,col=WHITE,width=1,glow=0){c.save();c.strokeStyle=col;c.lineWidth=width;c.shadowColor=col;c.shadowBlur=glow;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore();}
function path(c,fn,n,col=WHITE,width=2,glow=0){c.save();c.strokeStyle=col;c.lineWidth=width;c.shadowColor=col;c.shadowBlur=glow;c.beginPath();for(let i=0;i<=n;i++){const p=fn(i/n);i?c.lineTo(...p):c.moveTo(...p)}c.stroke();c.restore();}
function dot(c,x,y,r,col){c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=r*4;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
function background(c){c.fillStyle='#030609';c.fillRect(0,0,W,H);}
function ps(c,x,y,w,h,title,rows=[]){c.save();c.fillStyle='rgba(6,13,21,.90)';c.fillRect(x,y,w,h);c.strokeStyle='#345366';c.lineWidth=1;c.strokeRect(x,y,w,h);c.fillStyle='#142231';c.fillRect(x,y,w,37);text(c,'>_ PowerShell',x+14,y+25,19,CYAN);text(c,'_  []  X',x+w-105,y+25,17,'#708695');text(c,title,x+19,y+73,20,WHITE);for(let i=0;i<rows.length;i++)text(c,rows[i][0]??rows[i],x+19,y+107+i*30,19,rows[i][1]??GOLD);c.restore();}
function project(p,cam){const m=cam.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return [960+960*(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,540-540*(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w];}
function gpu(c,cam,draw){world.begin(cam);draw(world,cam);const state=world.render();c.drawImage(world.canvas,0,0);c.save();c.globalCompositeOperation='screen';c.filter='blur(4px)';c.globalAlpha=.55;c.drawImage(world.canvas,0,0);c.filter='none';c.globalAlpha=.15;c.drawImage(world.canvas,0,0);c.restore();return state;}
function curve(r,fn,col=LIGHT,n=220,size=.035){let prev=fn(0);for(let i=1;i<=n;i++){const p=fn(i/n);r.line(prev,p,col);r.point(p,col,size);prev=p;}}
function entity(r,pos,col,rad=.22,t=0){for(let i=0;i<280;i++){const z=1-2*(i+.5)/280,a=i*2.39996323+t*.2,s=Math.sqrt(1-z*z),p=[Math.cos(a)*s,z,Math.sin(a)*s];r.point(pos.map((v,j)=>v+p[j]*rad),col,.036);}}
function stars(r,t){for(let i=0;i<450;i++)r.point([(rand(i*5)-.5)*35,(rand(i*7)-.5)*20,-5-rand(i*13)*25],alpha(LIGHT,.08+rand(i)*.14),.025);}
function tag(c,name,p,cam,col,offset=60){const q=project(p,cam);line(c,q,[q[0]+offset,q[1]-48],col,1);text(c,name,q[0]+offset,q[1]-58,25,col,offset>0?'left':'right',4);}
function inversion(c,t){const lengths={stimulations:.10,only:.08,erase:.09,disheartened:.10,illegal:.12,arguments:.08,studied:.08,love:.10};const hit=CUES.words.find(w=>lengths[w.word.toLowerCase()]&&t>=w.time&&t<w.time+lengths[w.word.toLowerCase()]);if(hit){c.save();c.globalCompositeOperation='difference';c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.restore();}return hit?.word||null;}
function subtitles(c,t,inverted){const l=CUES.lines.find(l=>t>=l.start&&t<l.end),s=l?typedLine(CUES,l,t):'',prefix='PS C:\\world\\me> ';c.save();c.font=`33px ${FONT}`;let pw=c.measureText(prefix).width;const col=inverted?INK:WHITE;text(c,prefix,80,1008,33,inverted?'#24646f':CYAN,'left',inverted?0:5);text(c,s,80+pw,1008,33,col,'left',inverted?0:5);const x=86+pw+c.measureText(s).width;c.fillStyle=inverted?'#8d3d1e':GOLD;c.fillRect(x,980,14,32);c.restore();return {rows:1,text:s,cursorX:x};}

function sensation(c,t){
  const a=t-64.3,reply=step(t,67.12,.48),settle=step(t,69.5,1.3),beat=audio(t);
  const cam=cameraPath(t,[
    {t:64.3,eye:[-4.7,.8,5.6],target:[-1.2,0,0],fov:41},
    {t:65.25,eye:[-.4,3.4,10.5],target:[0,0,0],fov:44},
    {t:66.18,eye:[1.1,1.4,7.7],target:[0,0,0],fov:44,roll:-.07},
    {t:67.08,eye:[.8,.1,5.8],target:[.45,0,0],fov:46},
    {t:68.35,eye:[-1.4,2.7,11.4],target:[0,0,0],fov:45,roll:.045},
    {t:69.6,eye:[1.2,1.6,10.8],target:[0,0,0],fov:43},
    {t:71.7,eye:[.2,.5,12.1],target:[0,0,0],fov:42}
  ]);
  const state=gpu(c,cam,r=>{
    stars(r,t);
    for(const side of [-1,1]){
      const base=side<0?C:mix3([.20,.32,.46],[1,.63,.25],reply).concat(1);
      for(let iy=0;iy<70;iy++)for(let iz=0;iz<58;iz++){
        const y=(iy/69-.5)*4.8,z=(iz/57-.5)*3.7;
        const rr=Math.hypot(y,z*.9),bend=.16*y*y+.10*z*z;
        const response=side<0?pulse(t,65.55+rr*.18,.18):reply*pulse(t,67.35+rr*.24,.23);
        const x=side*(.86+bend+.05*Math.sin(y*4+z*2-t*3))+.075*response*Math.sin(rr*12-t*10);
        const col=[base[0],base[1],base[2],.24+response*.74];
        r.point([x,y,z],col,.027+response*.017);
        if(iy%8===0&&iz)r.line([x,y,z],[side*(.86+bend),y,z-.065],alpha(base,.30));
      }
      for(let k=0;k<24;k++){
        const q=k/24*TAU,rad=.5+Math.floor(k/8)*.35;
        const origin=[side*.91,Math.cos(q)*rad,Math.sin(q)*rad];
        circle(r,origin,.065,alpha(base,.75),'z',18);
      }
      const center=[side*3.1,0,0];entity(r,center,base,.27,t);
      for(let k=0;k<16;k++)curve(r,u=>[lerp(side*5.5,side*1.2,u),Math.sin(k/16*TAU)*(.28+.12*Math.sin(u*Math.PI)),Math.cos(k/16*TAU)*.28],alpha(base,.24),80,.023);
    }
    // Discrete release, finite crossing time, then independent postsynaptic response.
    for(let k=0;k<580;k++){
      const born=65.80+rand(k*7)*.38,travel=.75+rand(k*11)*.25,p=(t-born)/travel;
      if(p<0||p>1)continue;
      const y=(rand(k*3)-.5)*.65+Math.sin(p*Math.PI)*(rand(k*13)-.5)*1.1,z=(rand(k*17)-.5)*.7;
      r.point([lerp(-.88,.88,p),y,z],mix3(C,G,p).concat(.9),.03+rand(k)*.025);
    }
    for(let k=0;k<12;k++){
      const age=t-(67.18+k*.155),radius=age*1.8;
      if(age<0||age>2.2)continue;
      const col=[1,lerp(.36,.83,k/11),lerp(.7,.19,k/11),(1-age/2.2)*.48];
      circle(r,[1.15,0,0],radius,col,'z',160);
    }
    if(t>68.1){
      for(let j=0;j<18;j++)curve(r,u=>{const x=(u-.5)*6.2,env=Math.sin(u*Math.PI);return[x,(.15+.10*(1-settle))*Math.sin(u*TAU*2+t*4+j*.18)*env,(j-8.5)*.08]},alpha([1,.51+.02*j,.33+.026*j,1],.26+beat.attack*.15),160,.024);
      const p=clamp((t-68.1)/.62);entity(r,[lerp(.95,-3.1,p),Math.sin(p*Math.PI)*.28,0],G,.07,t);
    }
  });
  if(a<1.1){text(c,'me',310,250,34,CYAN,'left',6);text(c,'you',1470,250,34,'#8c99a8','left',4);}
  else if(t<68.3){tag(c,'me / release',[-3.1,0,0],cam,CYAN,-80);tag(c,reply>.4?'you / response':'you / waiting',[3.1,0,0],cam,reply>.4?GOLD:'#8396b4',65);}
  if(t<67.2)ps(c,90,738,475,174,'PS C:\\me> Send-Stimulus',[['input -> membrane',CYAN],['response: '+(t<66.8?'pending':'integrating'),GOLD]]);
  else if(t<69.2)ps(c,1320,725,500,174,'PS C:\\you> Receive-Signal',[['threshold: crossed',GOLD],['reply -> me',CYAN]]);
  else {text(c,'two signals / one shared rhythm',960,841,23,GOLD,'center',5);line(c,[760,877],[1160,877],'#354953');dot(c,960+Math.sin(t*4)*74,877,4,GOLD);}
  return {...state,phase:t<65.8?'input':t<67.12?'release / crossing':t<68.1?'response':'mutual regulation',response:reply,independentRoles:true};
}

function deletion(c,t){
  const p=step(t,124.55,2.25),cam=cameraPath(t,[{t:123.55,eye:[-2,1,7],target:[-.5,0,0],fov:42},{t:125.1,eye:[1.1,2.2,10],target:[0,0,0],fov:46},{t:127.3,eye:[-.4,.8,13],target:[0,0,0],fov:42}]);
  const state=gpu(c,cam,r=>{
    stars(r,t);
    for(let k=0;k<84;k++){
      const x=(k%12-5.5)*.65,y=(Math.floor(k/12)-3)*.55,z=Math.sin(k*.7)*.12;
      const removal=p*14-k%12,deleted=removal>.1,drift=clamp(removal*.22);
      if(!deleted){box(r,[x,y,z],[.46,.27,.09],alpha(C,.55),null);if(k%3===0)facingWord(r,cam,['reply','index','you','t+01'][k%4],[x,y,z+.1],.09,alpha(LIGHT,.7));}
      else if(drift<1)for(let j=0;j<7;j++)r.point([x+drift*(rand(k*9+j)-.5)*4,y-drift*2.5,z+drift*(rand(k+j)-.5)*4],alpha(k%3?C:R,1-drift),.035);
      if(k%5===0)r.line([x,y,z],[4.5,0,0],alpha(deleted?R:C,deleted?.20:.09));
    }
    const scan=-4.4+p*9;curve(r,u=>[scan,(u-.5)*5,0],alpha(LIGHT,1-p*.65),100,.035);
    circle(r,[4.5,0,0],.35,alpha(G,.35));facingWord(r,cam,'you',[4.5,-.72,0],.20,alpha(G,.55));
  });
  ps(c,105,170,585,196,'PS C:\\memory> Remove-Item *you*',[[`records: ${84-Math.floor(p*84)} / 84`,CYAN],[`references: 17 unresolved`,p>.5?RED:WHITE],['object: null',GOLD]]);
  if(p>.7)text(c,'the links still point here',1350,785,25,RED,'center',5);
  return {...state,phase:'delete records / retain dangling references',deleted:Math.floor(p*84)};
}

function sampleAt(progress){return LEARN.states[Math.round(clamp(progress)*(LEARN.states.length-1))];}
function errorChart(c,state,x=105,y=712,w=535,h=160){
  line(c,[x,y+h],[x+w,y+h],'#3b4d60');line(c,[x,y],[x,y+h],'#3b4d60');
  const max=.08,latest=LEARN.states.findIndex(s=>s===state);
  for(const [field,col] of [['train',CYAN],['val',RED]]){
    path(c,u=>{const i=Math.round(u*Math.max(1,latest)),v=LEARN.states[Math.min(latest,i)][field];return[x+u*w,y+h-clamp(v/max)*h]},150,col,2.2,3);
    text(c,`${field.padEnd(5)} ${state[field].toFixed(5)}`,x+(field==='val'?280:0),y-20,22,col);
  }
}
function prediction(c,t,progress,mode='overfit'){
  const state=sampleAt(progress),growth=clamp((state.step-80)/7920),cam=cameraPath(t,[{t:127.3,eye:[-1.4,.7,10.2],target:[-.7,0,0],fov:45},{t:128.45,eye:[.9,2.6,11.4],target:[0,0,0],fov:45},{t:131.36,eye:[2.3,3.9,13.2],target:[0,0,0],fov:46}]);
  const stats=gpu(c,cam,r=>{
    stars(r,t);
    for(let row=0;row<12;row++)curve(r,u=>[(u-.5)*11,-2.3,-2.5+row*.5],alpha(C,.07),80,.011);
    for(let k=0;k<151;k++){
      const x=LEARN.grid[k]*4.6,truth=LEARN.truth[k],pred=state.curve[k],p=[x,pred[0]*2.65,pred[1]*3];
      if(k){const prev=state.curve[k-1];r.line([LEARN.grid[k-1]*4.6,prev[0]*2.65,prev[1]*3],p,alpha(growth>.1?R:C,.9));}
      r.point(p,growth>.1?R:C,.052);
      if(k%6===0){const target=[x,truth[0]*2.65,truth[1]*3];r.point(target,alpha(P,.75),.045);r.line(p,target,alpha(P,.48));}
    }
    LEARN.train.forEach((v,k)=>{const p=[LEARN.x[k]*4.6,v[0]*2.65,v[1]*3];entity(r,p,G,.07,t);const pred=state.trainPrediction[k];r.line(p,[LEARN.x[k]*4.6,pred[0]*2.65,pred[1]*3],alpha(G,.7));});
    for(let k=0;k<12;k++){
      const z=-1.8-k*.33;curve(r,u=>{const i=Math.round(u*150),v=state.curve[i];return[LEARN.grid[i]*4.6,v[0]*2.65,v[1]*3+z]},alpha(growth>.1?R:C,.045),150,.01);
    }
  });
  ps(c,1230,702,570,228,'PS C:\\me> Fit-Response -Replay',[[`step: ${state.step}  /  lr: ${LEARN.lr}`,WHITE],[`parameters: ${LEARN.parameterCount}`,CYAN],['train: old replies',GOLD],['val: unseen inputs',VIOLET]]);
  errorChart(c,state);text(c,'OLD',1510,493,46,GOLD,'center',4);text(c,'unseen',1510,539,26,VIOLET,'center');
  if(growth>.25)text(c,'closer to memory',104,622,28,CYAN,'left',5);
  if(growth>.5)text(c,'further from a new reply',104,662,28,RED,'left',5);
  return {...stats,phase:'actual MLP / overfit',step:state.step,trainLoss:state.train,valLoss:state.val,parameterCount:354,weightsFromSnapshot:true};
}

function rejected(c,t){
  const q=step(t,133.88,.55),closing=step(t,136.1,1.8),cam=cameraPath(t,[{t:131.36,eye:[1,2,11],target:[0,0,0],fov:43},{t:133.8,eye:[3.8,1.3,8.5],target:[1,0,0],fov:48},{t:136.2,eye:[-2.6,3.8,12],target:[.7,0,0],fov:44},{t:138.4,eye:[1.2,.4,5.6],target:[0,0,-2],fov:45}]);
  const stats=gpu(c,cam,r=>{
    stars(r,t);const frameColor=q?R:C;
    // The rule is a plane with a visible aperture, separate from the petitioner.
    for(let k=0;k<40;k++){const y=(k-20)*.23;for(let j=0;j<50;j++){const x=(j-25)*.29;if(Math.abs(x)<2.75&&Math.abs(y)<1.8)continue;r.point([x,y,-1.9],alpha(frameColor,.42),.039);}}
    box(r,[0,0,-1.9],[5.5,3.6,.12],alpha(frameColor,.95),null);
    for(let k=0;k<5;k++)box(r,[0,0,-2.4-k*.6],[5.5,3.6,.06],alpha(frameColor,.30-k*.035),null);
    const approach=step(t,131.7,2.3),recoil=step(t,134.05,.55),z=lerp(2.8,-1.6,approach)+recoil*2.2;
    entity(r,[0,0,z],C,.35,t);circle(r,[0,0,z],.56,alpha(C,.8));
    if(q)for(let k=0;k<15;k++){const yy=(k-7)*.22;r.line([-2.75,yy,-1.78],[2.75,yy,-1.78],alpha(R,q*.6));}
    const turn=closing*TAU;curve(r,u=>{const a=u*TAU;return[Math.cos(a)*2.1,Math.sin(a)*2.1,-4-a*.3-turn*.2]},alpha(R,closing*.7),240,.024);
    facingWord(r,cam,q?'ASSERTION REJECTED':'OBSERVATION',[0,2.8,-1.8],.28,alpha(frameColor,.85));
  });
  ps(c,105,690,750,233,'PS C:\\me> Submit-Argument',[["observed: you.response = null",WHITE],['syntax: valid',CYAN],[q?'rule: you.present MUST be true':'checking system invariants...',q?RED:GOLD],[q?'InvalidArgumentException':'request: pending',q?RED:WHITE]]);
  return {...stats,phase:q?'rule rejects valid observation':'submit observation',syntaxValid:true,rejected:q>.5};
}

function recurrencePoint(k,spread=0){return[(Math.sin(k*.38)*.9)*(1+spread*.5),(Math.cos(k*.38)*.7)*(1+spread*.3),-k*.53];}
function gradient(c,t){
  const a=t-138.4,amp=step(t,142.1,4.35),release=step(t,146.9,.5),rupture=step(t,148.65,1.3),gather=step(t,151.2,1.7),beat=audio(t);
  const cam=cameraPath(t,[
    {t:138.4,eye:[3,2,7],target:[0,0,-3],fov:45},
    {t:140.4,eye:[3.4,1.6,-3],target:[0,0,-8],fov:46,roll:.035},
    {t:142.1,eye:[3.6,1.5,-11.5],target:[0,0,-17],fov:47},
    {t:144.8,eye:[4.3,2.2,-5],target:[0,0,-11],fov:48,roll:-.10},
    {t:146.9,eye:[6,4,9],target:[0,0,-8],fov:50,roll:.06},
    {t:149.1,eye:[-5,4.6,16],target:[0,0,-7],fov:49,roll:-.14},
    {t:151.2,eye:[3,1.8,21],target:[0,0,-7],fov:44},
    {t:152.9,eye:[0,.3,14],target:[0,0,-3],fov:44}
  ]);
  const activeBackward=32-amp*32;
  const positions=Array.from({length:33},(_,k)=>{const base=recurrencePoint(k),amount=rupture*(.25+k/32)*Math.log10(1+Math.abs(GRAD.unsafeUpdate));const burst=[Math.sin(k*1.5)*amount*8,Math.cos(k*2.3)*amount*6.5,(k-16)*amount*.27];return mix3(base.map((v,j)=>v+burst[j]),[Math.sin(k*2.4)*.25,Math.cos(k*2.4)*.25,-3],gather)});
  const stats=gpu(c,cam,r=>{
    stars(r,t);
    for(let k=0;k<=32;k++){
      const pos=positions[k];
      const hot=Math.exp(-Math.pow((k-activeBackward)/2.1,2))*amp*(1-gather),forward=Math.exp(-Math.pow((k-(a/3.7)*32)/1.4,2))*(1-step(t,142.0,.2));
      const radius=(.34+hot*.60*(Math.log10(GRAD.adjoint[k]+1)/Math.log10(GRAD.adjoint[0]+1)))*(1-.77*gather);
      const col=rupture>.05||hot>.05?R:forward>.1?G:C;
      circle(r,pos,radius,alpha(col,.28+.7*hot+.5*forward),'z',56);
      entity(r,pos,col,.075+hot*.10+rupture*.05,t);
      if(k<32){const next=positions[k+1];for(let strand=0;strand<5;strand++)curve(r,u=>mix3(pos,next,u).map((v,j)=>v+(j<2?Math.sin(u*Math.PI)*(.05+hot*.09)*Math.sin(strand/5*TAU+j):0)),alpha(col,.24+hot*.5),12,.032+hot*.04);}
      if(k%4===0&&!gather)facingWord(r,cam,`${String(k).padStart(2,'0')}`,pos.map((v,j)=>v+(j===0?-.7:0)),.11,alpha(LIGHT,.45));
      if(rupture>.01)for(let j=0;j<80;j++){const d=rupture*(1-gather),aa=j/80*TAU;r.point(pos.map((v,n)=>v+d*[Math.cos(aa),Math.sin(aa),Math.sin(k+j)][n]*(.2+rand(k*83+j)*1.5)),alpha(R,.56*(1-gather)),.042);}
    }
    if(t>145.7&&t<148.6){const pos=recurrencePoint(0);circle(r,pos,1.1,alpha(release?R:G,.7),'z',120,0,TAU*(1-.8*release));}
  });
  const gradientNow=t<142.1?GRAD.adjoint[32]:GRAD.adjoint[Math.round(clamp(activeBackward,0,32))];
  if(t<142.1)ps(c,105,180,535,195,'PS C:\\model> Forward-Pass',[['h[k+1] = a * h[k]',CYAN],[`a: ${GRAD.initialGain}    depth: 32`,GOLD],['target: 0.00',WHITE]]);
  else if(t<146.9)ps(c,1040,132,770,221,'PS C:\\model> Backward-Pass',[[`dL/dh[k]: ${gradientNow.toFixed(3)}`,RED],[`k: ${Math.round(activeBackward)}  <- 32`,CYAN],[`grad_norm: ${GRAD.gradNorm.toFixed(2)}`,RED],['scale: log / geometry',WHITE]]);
  else if(t<150.6)ps(c,105,163,670,259,'PS C:\\model> Update-Parameter',[[`clip: ${release>.5?'OFF':'2.00'}`,release>.5?RED:GOLD],[`grad_norm: ${GRAD.gradNorm.toFixed(2)}`,RED],[`delta a: ${release>.5?GRAD.unsafeUpdate.toFixed(3):GRAD.safeUpdate.toFixed(3)}`,WHITE],[`a: ${release>.5?GRAD.unsafeGain.toFixed(3):GRAD.safeGain.toFixed(3)}`,RED],['prediction: diverging',RED]]);
  else {text(c,'UPDATE',960,220,68,RED,'center',10);text(c,'one change / every connection',960,279,25,WHITE,'center');}
  if(t>142.1&&t<146.9){const p=amp;line(c,[1180,784],[1730,784],'#293949',2);line(c,[1180,784],[1180+p*550,784],RED,4,8);text(c,'BACKPROPAGATION',1180,823,25,RED);}
  if(t>148.6&&t<150.0){const sh=(rupture*(1-rupture))*24*(.35+beat.attack);c.save();c.globalCompositeOperation='screen';c.globalAlpha=.10;c.drawImage(c.canvas,Math.sin(t*83)*sh,Math.cos(t*97)*sh);c.restore();}
  const flash=pulse(t,146.93,.022)+pulse(t,148.7,.025);
  return {...stats,phase:a<3.7?'forward':t<146.9?'backward / increasing adjoint':t<148.65?'clipping removed':'overshoot / collapse',gradNorm:GRAD.gradNorm,displayedAdjoint:gradientNow,update:release>.5?GRAD.unsafeUpdate:GRAD.safeUpdate,clipping:release<.5,simulation:'recorded scalar recurrence',extraInversion:flash>.45};
}

function trainedNetwork(c,t){
  const a=t-182.3,restore=step(t,182.58,.42),progress=step(t,183.15,1.95),index=Math.round(progress*LEARN.bestIndex),record=LEARN.states[index],beat=audio(t);
  const cam=cameraPath(t,[{t:182.3,eye:[7,3.4,9],target:[0,0,0],fov:45,roll:.07},{t:183.25,eye:[2.1,1.3,11.8],target:[0,0,0],fov:45},{t:184.3,eye:[-1.6,2.4,12.7],target:[0,0,0],fov:45,roll:-.035},{t:186.15,eye:[.1,.5,12.8],target:[0,0,0],fov:43}]);
  const nodes=LEARN.architecture.map((n,layer)=>Array.from({length:n},(_,i)=>[(layer-1.5)*2.25,(i-(n-1)/2)*(n<3?.8:.29),Math.sin(i*.45)*.20]));
  const flow=clamp((a-1.05)/1.35)*3;
  const stats=gpu(c,cam,r=>{
    stars(r,t);
    for(let layer=0;layer<3;layer++)for(let i=0;i<nodes[layer].length;i++)for(let j=0;j<nodes[layer+1].length;j++){
      const weight=record.weights[layer][i][j],col=weight>=0?C:P;
      const old=1-restore;
      const p=nodes[layer][i].map((v,k)=>v+old*Math.sin(i*3+j+k)*1.3),q=nodes[layer+1][j].map((v,k)=>v+old*Math.sin(j*5+i+k)*1.3);
      r.line(p,q,alpha(col,clamp(.07+Math.abs(weight)*.12,.08,.52)));
      const f=flow-layer;if(f>0&&f<1&&j%3===0)r.point(mix3(p,q,f),G,.046);
    }
    for(let layer=0;layer<4;layer++)nodes[layer].forEach((p,i)=>{entity(r,p,layer===3?G:C,.044+(pulse(flow,layer,.28)*.05),t);if(layer===0||layer===3)circle(r,p,.15,alpha(layer===3?G:C,.75));});
    // Parameters generate this visible prediction. No unrelated hand-drawn loss curve.
    for(let k=1;k<151;k++){const prev=record.curve[k-1],v=record.curve[k],p=[LEARN.grid[k]*4.4,-2.75+v[0]*.38,v[1]*.7];r.line([LEARN.grid[k-1]*4.4,-2.75+prev[0]*.38,prev[1]*.7],p,alpha(G,.8));r.point(p,alpha(G,.8),.023);}
  });
  ps(c,104,105,645,219,'PS C:\\me> Resume-Training -From init',[[`state: ${restore>.9?(progress>.98?'stable':'learning'):'restoring'}`,restore>.9?CYAN:RED],[`step: ${record.step} / parameters: 354`,WHITE],[`train ${record.train.toFixed(4)} | val ${record.val.toFixed(4)}`,GOLD],['peer response: pending',VIOLET]]);
  if(a>1)text(c,'INPUT',410,788,24,CYAN,'center');if(a>1.6)text(c,'PREDICTION',1475,788,24,GOLD,'center');
  if(t>185.4){c.save();c.globalAlpha=step(t,185.4,.15);text(c,'LOVE',960,530,104,GOLD,'center',12);c.restore();}
  return {...stats,phase:'restore / actual parameter updates',step:record.step,trainLoss:record.train,valLoss:record.val,parameterCount:354,checkpoint:LEARN.states[LEARN.bestIndex].step,weightsFromSnapshot:true};
}

export function drawFrame(c,f){
  if(!world)world=createWorld(W,H);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';background(c);
  const t=STUDY.start+f/FPS;
  c.save();c.beginPath();c.rect(0,0,W,941);c.clip();
  let state;if(SAMPLE==='sensation')state=sensation(c,t);else if(SAMPLE==='learning')state=trainedNetwork(c,t);else if(t<127.3)state=deletion(c,t);else if(t<131.36)state=prediction(c,t,step(t,127.35,3.55));else if(t<138.4)state=rejected(c,t);else state=gradient(c,t);
  c.restore();if(state.extraInversion){c.save();c.globalCompositeOperation='difference';c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.restore();}const hit=inversion(c,t),inverted=Boolean(hit)!==Boolean(state.extraInversion);const stdout=subtitles(c,t,inverted);
  window.__worldmeV10={study:SAMPLE,time:t,...state,renderer:world.renderer,stdout,keywordInversion:hit,depthOfField:'off',audio:audio(t)};
}
