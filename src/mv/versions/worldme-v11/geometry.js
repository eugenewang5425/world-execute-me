import {frameCanvas,renderScale} from '../../../render-resolution.js';
import {camera,cameraPath,clamp,smooth,lerp,step,pulse,rand,mix3,TAU,C,L,R,G,WHITE,CYAN,GOLD,RED,gpu,cube,curve,entity,stars,text,line,path,dot,ps,alpha,project,tag} from './common.js';
import {drawFrame as legacyDraw} from '../worldme-v8/anim.js';
let oldCanvas;
function dim(c,t){let a=step(t,35.65,.48),b=step(t,36.37,.52),d=step(t,37.03,.8),s=[4*a,3.2*b,3.2*d];const cam=camera([Math.sin((t-34.2)*.35)*4.5,2.3,11],[0,0,0],0,43);let state=gpu(c,cam,r=>{for(let i=0;i<180;i++)r.point([(rand(i*7)-.5)*5*(1-a),(rand(i*11)-.5)*4*(1-b),(rand(i*13)-.5)*3*(1-d)],alpha(C,.9),.075);cube(r,[0,0,0],s,L,(t-34.2)*.16,.04,.055);entity(r,[s[0]/2,s[1]/2,s[2]/2],G,.12,t);});text(c,`dimensions: ${d>.05?3:b>.05?2:a>.05?1:0}`,120,175,30,CYAN);text(c,`${s.map(v=>v.toFixed(2)).join(' × ')}`,120,225,25,WHITE);return {...state,phase:'points / line / plane / volume',dimensions:s};}
function rolling(c,t){const p=step(t,39.05,2.7),radius=127,angle=p*TAU,x=460+radius*angle,y=405,base=y+radius;
 line(c,[200,base],[1720,base],'#35516a');line(c,[460,base],[x,base],GOLD,6,14);
 path(c,u=>[x+radius*Math.cos(u*TAU),y+radius*Math.sin(u*TAU)],200,WHITE,3,9);
 let point=[x-radius*Math.sin(angle),y+radius*Math.cos(angle)];line(c,[x,y],point,CYAN,2,6);dot(c,...point,7,GOLD);dot(c,x,y,4,CYAN);
 line(c,[x,y],[x+radius,y],CYAN,1);text(c,'r',x+radius/2,y-16,27,CYAN,'center');
 text(c,'C = 2πr',960,210,58,WHITE,'center',9);text(c,`s = rθ = ${(radius*angle).toFixed(1)}`,960,687,28,GOLD,'center',5);
 for(let k=0;k<=4;k++){let xx=460+radius*TAU*k/4;line(c,[xx,base-10],[xx,base+18],k/4<=p?GOLD:'#344452',2);text(c,['0','πr/2','πr','3πr/2','2πr'][k],xx,base+58,22,k/4<=p?WHITE:'#527084','center');}
 return {phase:'rolling / unspooling circumference',angle,radius,centerX:x,unspooledLength:radius*angle,noSlipResidual:x-460-radius*angle};}
function sinConstruct(c,t){const a=(t-42.31)*4.6+.25,radius=165,cx=400,cy=460,x=cx+Math.cos(a)*radius,y=cy-Math.sin(a)*radius,shift=step(t,42.95,.65)*100;c.save();c.translate(-shift,0);
 path(c,u=>[cx+Math.cos(u*TAU)*radius,cy-Math.sin(u*TAU)*radius],180,WHITE,2,5);line(c,[cx-210,cy],[1820,cy],'#467287');line(c,[cx,cy-220],[cx,cy+220],'#467287');
 line(c,[cx,cy],[x,y],WHITE,3);line(c,[cx,cy],[x,cy],GOLD,4,7);line(c,[x,cy],[x,y],CYAN,4,7);line(c,[x,y],[820,y],CYAN,1,3);
 dot(c,x,y,7,WHITE);text(c,'cos θ',cx+(x-cx)/2,cy+40,27,GOLD,'center',5);text(c,'sin θ',x+18,(cy+y)/2,27,CYAN,'left',5);text(c,'θ',cx+40,cy-20,24,WHITE);
 path(c,u=>[820+u*1000,cy-Math.sin(a-u*TAU*1.6)*radius],240,CYAN,3,13);dot(c,820,y,7,WHITE);text(c,'y = sin θ',1100,205,43,WHITE,'center',7);c.restore();return {phase:'circle projections / sin cos',sin:Math.sin(a),cos:Math.cos(a),cameraPanRight:shift,extraInversion:t>=42.97&&t<43.08};}
function waves(c,t){const near=step(t,44.4,1.13),xc=1.02,cam=cameraPath(t,[{t:43.65,eye:[3.6,6.8,10],target:[0,0,0],fov:47},{t:44.15,eye:[2.4,2.4,9],target:[.8,0,0],fov:44},{t:45.1,eye:[1.5,1.4,6.5],target:[xc,.5,0],fov:42},{t:45.79,eye:[1.35,1.05,4.7],target:[xc,.72,0],fov:42}]);
 const y=Math.sin(xc),slope=Math.cos(xc);
 let state=gpu(c,cam,r=>{
  for(let j=-26;j<=26;j++){const z=j*.13,fade=(1-near)*.72+(j===0?.5:.04);curve(r,u=>{let x=(u-.5)*11;return[x,Math.sin(x-z*.55)*(.72+.28*near),z];},[.38+.48*(1-(j+26)/52),.76+.20*(1-(j+26)/52),1,fade],150,.027);}
  curve(r,u=>{let x=(u-.5)*12;return[x,Math.sin(x),0];},L,280,.045);
  if(near>0){curve(r,u=>{let x=xc+(u-.5)*5;return[x,y+slope*(x-xc),.045];},alpha(L,near),130,.023);entity(r,[xc,y,.05],G,.075,t);r.line([xc,y,0],[xc+1.2,y,0],alpha(C,near));r.line([xc+1.2,y,0],[xc+1.2,y+slope*1.2,0],alpha(C,near));}
 });
 if(near>.2){tag(c,'tangent',[xc+.8,y+slope*.8,0],cam,WHITE,95);tag(c,'you',[xc,y,.05],cam,CYAN,-100);text(c,"f′(x₀) = cos(x₀)",110,795,29,WHITE,'left',6);}else{text(c,'sin(x − kz)',135,150,35,CYAN,'left',7);text(c,'depth / near',1500,765,21,WHITE);for(let i=0;i<120;i++)line(c,[1500+i*2,800],[1500+i*2,819],`rgb(${80+i},${155+i*.6},255)`,2);}
 return {...state,phase:near>.2?'tangent / dolly to contact':'sine / depth-coded wave surface',tangentSlope:slope,tangentResidual:y-Math.sin(xc),depthMap:true};}
function limit(c,t){const p=clamp((t-45.79)/3.78),travel=12*p,cam=camera([travel-5,2.8,8],[travel+1,1.2,0],-.035,46),upper=2.1;cam.rackFocus=true;cam.focus=Math.hypot(...cam.eye.map((v,i)=>v-cam.target[i]));cam.dofStrength=4;
 const state=gpu(c,cam,r=>{
  for(let z=-18;z<=3;z+=1.5)r.line([-8,0,z],[35,0,z],alpha(C,.1));for(let x=-8;x<35;x+=1.5)r.line([x,0,-18],[x,0,3],alpha(C,.1));
  curve(r,u=>{let x=u*(travel+1);return[x,upper*(1-Math.exp(-x*.27)),0]},L,400,.045);
  r.line([-4,upper,0],[35,upper,0],alpha(C,.8));
  let x=travel+1;entity(r,[x,upper*(1-Math.exp(-x*.27)),0],L,.085,t);
  for(let k=0;k<85;k++){let x=k*.24,yy=.2*Math.exp(x*.27);if(yy>6||x>travel+1)break;if(k%3!==0)r.line([x,yy,-.12],[x+.15,.2*Math.exp((x+.15)*.27),-.12],alpha(R,.32));}
  // Background sits well behind the sharp foreground; blur is composited separately below.
 });
 c.save();c.globalAlpha=.16;c.filter='blur(2px)';for(let j=0;j<5;j++)text(c,`parameter[${j}] += gradient;    y[n+1] -> limit`,105,695+j*34,21,CYAN);c.restore();
 let q=project([travel+2,upper,0],cam);text(c,'you / L',q[0],q[1]-25,34,CYAN,'center',8);text(c,'f(x) = L(1 − e⁻ᵏˣ)',115,165,34,WHITE,'left',7);text(c,'growth bounded  /  f(x) < L',115,218,23,CYAN);text(c,'unbounded',1300,165,21,'#f57085');
 return {...state,phase:'limit / track growth constrained by ceiling',x:travel+1,value:upper*(1-Math.exp(-(travel+1)*.27)),upper,backgroundBlurOnly:true};}
function current(c,t){const dc=step(t,52.03,.3),age=t-49.57,cam=camera([0,1.7,11],[0,0,0],0,43);
 let state=gpu(c,cam,r=>{for(const y of [-1.35,1.35]){curve(r,u=>[(u-.5)*11,y,0],alpha(C,.72),130,.045);for(let i=0;i<32;i++){let ph=i/32+(1-dc)*Math.sin(age*5.7)*.13+dc*age*.32,xx=((ph%1+1)%1-.5)*11;r.point([xx,y,0],L,.14);let dir=dc>.6?1:Math.sign(Math.cos(age*5.7));r.line([xx,y,0],[xx-dir*.20,y,0],L);}}
  curve(r,u=>{let x=(u-.5)*11;return[x,lerp(Math.sin(u*TAU*3-age*5.7)*.85,.68,dc),0];},L,260,.035);
 });text(c,dc>.7?'DC →':'AC ↔',960,215,65,WHITE,'center',12);text(c,dc>.7?'I(t) = I₀':'I(t) = I₀ sin(ωt)',960,767,32,CYAN,'center',6);
 if(t>53.35){const shut=step(t,53.35,.6);c.fillStyle='#000';c.fillRect(0,0,1920,470*shut);c.fillRect(0,941-471*shut,1920,471*shut);}
 return {...state,phase:'AC / DC / shutter',dc,shutter:step(t,53.35,.6)};}
function reveal(c,t){oldCanvas??=frameCanvas();legacyDraw(oldCanvas.getContext('2d'),Math.round(t*60));c.drawImage(oldCanvas,0,0,1920,941,0,0,1920,941);let open=step(t,54.3,.58);c.fillStyle='#000';c.fillRect(0,0,1920,470*(1-open));c.fillRect(0,941-471*(1-open),1920,471*(1-open));return {phase:'shutter opens / same dizzy spiral',open,legacyTravel:true};}
export function geometry(c,t){return t<38.53?dim(c,t):t<42.31?rolling(c,t):t<43.65?sinConstruct(c,t):t<45.79?waves(c,t):t<49.57?limit(c,t):t<54.3?current(c,t):reveal(c,t);}
