import {camera,cameraPath,clamp,step,lerp,mix3,rand,TAU,C,L,G,R,WHITE,CYAN,GOLD,gpu,cube,curve,entity,circle,text,line,ps,alpha,project,tag} from './common.js';
export const LIMIT={L:0,A:.95,k:.19,floor:.13};
export function envelope(x){return LIMIT.A*Math.exp(-LIMIT.k*x)+LIMIT.floor;}
export function axisPoint(x,y=0){return [x*.72,.22*x+y,x*.58];}
export function chaseCamera(x,offset=0){let p=axisPoint(x);return camera([p[0]-1.8+offset,p[1]+2.1,p[2]+12],axisPoint(Math.max(0,x-3)),0,47);}
function frameAxes(r,end,col=C){r.line(axisPoint(0),axisPoint(end+4),alpha(col,.45));for(let k=0;k<=end+2;k+=2){let p=axisPoint(k);r.line([p[0],p[1]-.09,p[2]],[p[0],p[1]+.09,p[2]],alpha(col,.7));}}
function dimension(c,t){
 const a=step(t,35.65,.48),b=step(t,36.37,.52),d=step(t,37.03,.8),round=step(t,37.9,.63),cam=camera(mix3([Math.sin((t-34.2)*.35)*4.5,2.3,11],[0,1.7,13],round),mix3([0,0,0],[-.3,1,0],round),0,43),size=[4*a,3.2*b,3.2*d];
 const state=gpu(c,cam,r=>{
  for(let i=0;i<180;i++)r.point([(rand(i*7)-.5)*5*(1-a),(rand(i*11)-.5)*4*(1-b),(rand(i*13)-.5)*3*(1-d)],alpha(C,.9),.075);
  if(round<.999)cube(r,[lerp(0,-3.6,round),1.3*round,0],size.map((v,i)=>i===2?v*(1-round):v),alpha(L,1-round),(t-34.2)*.16*(1-round),.04*(1-round));
  if(round>0)curve(r,u=>{let q=u*TAU,co=Math.cos(q),si=Math.sin(q),div=Math.max(Math.abs(co),Math.abs(si)),sq=[co/div*2,si/div*1.6],p=[lerp(sq[0],co*1.3,round)-3.6*round,lerp(sq[1],si*1.3,round)+1.3*round,0];return p},alpha(L,round),200,.027);
 });text(c,round>.1?'boundary → circle':`dimensions: ${d>.05?3:b>.05?2:a>.05?1:0}`,115,145,29,CYAN);return {...state,phase:'dimension boundary continuously becomes circle',round};
}
function rolling(c,t){
 const roll=step(t,39.05,2.02),angle=roll*TAU,radius=1.3,pan=step(t,41.12,1.19),cx=lerp(-3.6+radius*angle,-4,pan),cy=lerp(radius,0,pan),rad=lerp(radius,1.5,pan),cam=camera([0,1.7,13],[-.3,1,0],0,43);
 const pos=[cx-rad*Math.sin(angle),cy-rad*Math.cos(angle),0],state=gpu(c,cam,r=>{
  r.line([-6,0,0],[7,0,0],alpha(C,(1-pan)*.35));
  if(roll>0&&pan<.99){curve(r,u=>{let a=u*angle;return [-3.6+radius*(a-Math.sin(a)),radius*(1-Math.cos(a)),.035]},alpha(G,1-pan),240,.04);r.line([-3.6,0,0],[-3.6+radius*angle,0,0],alpha(C,1-pan));}
  curve(r,u=>[cx+rad*Math.cos(u*TAU),cy+rad*Math.sin(u*TAU),0],L,220,.03);r.line([cx,cy,0],pos,C);entity(r,pos,G,.067,t,80);
 });
 text(c,'C = 2πr',1060,175,45,WHITE,'center',7);text(c,'P(θ) = (r(θ − sin θ), r(1 − cos θ))',180,879,26,GOLD,'left',5);tag(c,pan>.5?'same circle':'contact P',pos,cam,GOLD,90);
 return {...state,phase:'rolling circle / cycloid contact trace / reposition',angle,roll,pan,noSlipResidual:(-3.6+radius*angle)+3.6-radius*angle,contact:pos};
}
function sinePoint(u,t){let settle=step(t,43.25,.5),phase=-Math.PI/2+(t-42.31)*4.6,x=-1.3+u*9.5;return [x,lerp(Math.sin(phase-u*TAU*1.8)*1.5,Math.sin(x),settle),0];}
function waves(c,t){
 const lift=step(t,43.3,.55),tangent=step(t,43.75,.55),near=step(t,44.3,1.49),phase=-Math.PI/2+(t-42.31)*4.6,px=-4+Math.cos(phase)*1.5,py=Math.sin(phase)*1.5,xc=1.02,slope=Math.cos(xc);
 const cam=cameraPath(t,[{t:42.31,eye:[0,1.7,13],target:[-.3,1,0],fov:43},{t:43.25,eye:[.8,1.7,12],target:[.2,.5,0],fov:43},{t:43.75,eye:[2.5,5,11],target:[1,.2,0],fov:44},{t:44.55,eye:[2,2,8],target:[xc,.5,0],fov:44},{t:45.79,eye:[1.8,1.7,7],target:[xc,.5,0],fov:44}]);
 const state=gpu(c,cam,r=>{
  if(lift<.999){curve(r,u=>[-4+Math.cos(u*TAU)*1.5,Math.sin(u*TAU)*1.5,0],alpha(L,1-lift),190,.025);r.line([-4,0,0],[px,0,0],alpha(G,1-lift));r.line([px,0,0],[px,py,0],alpha(C,1-lift));r.line([-4,0,0],[px,py,0],alpha(L,1-lift));r.line([px,py,0],sinePoint(0,t),alpha(C,1-lift));r.point([px,py,0],L,.09);}
  curve(r,u=>sinePoint(u,t),L,350,.043);
  if(lift>0)for(let j=-22;j<=22;j++){if(!j)continue;let z=j*.12*lift;curve(r,u=>{let p=sinePoint(u,t);return[p[0],Math.sin(p[0]-z*.55),z]},[.50+.43*(j+22)/44,.85+.14*(j+22)/44,1,lift*(1-near)*.38],100,.025);}
  if(tangent>0){curve(r,u=>{let x=xc+(u-.5)*5;return[x,Math.sin(xc)+slope*(x-xc),.035]},alpha(L,tangent),140,.03);r.point([xc,Math.sin(xc),.04],G,.11);r.line([xc,Math.sin(xc),0],[xc+1.2,Math.sin(xc),0],C);r.line([xc+1.2,Math.sin(xc),0],[xc+1.2,Math.sin(xc)+slope*1.2,0],C);}
 });
 if(lift<.9){tag(c,'cos θ',[(px-4)/2,0,0],cam,GOLD,-80);tag(c,'sin θ',[px,py*.5,0],cam,CYAN,80);}else {text(c,'y = sin(x − kz)',110,145,32,CYAN,'left',8);}
 if(tangent>.3){tag(c,'tangent',[xc+1,Math.sin(xc)+slope,0],cam,WHITE,95);text(c,'y − sin(x₀) = cos(x₀)(x − x₀)',110,818,29,WHITE,'left',6);}
 return {...state,phase:tangent>.3?'same sine / tangent contact':'same circle / sin cos / depth surface',tangentSlope:slope,depth:lift,tangent,extraInversion:t>=43.1&&t<43.21};
}
export function boundedPoint(x,press=1){let amp=lerp(.11*Math.exp(.255*x),envelope(x),press);return axisPoint(x,amp*Math.sin(x*3.0));}
export function limitState(t){let x=lerp(.3,14,step(t,45.79,3.78)),press=step(t,47.47,.68);return {x,press,cam:chaseCamera(x)};}
function limits(c,t){const {x,press,cam:destination}=limitState(t),join=step(t,45.79,.65),cam=camera(mix3([1.8,1.7,7],destination.eye,join),mix3([1.02,.5,0],destination.target,join),0,lerp(44,47,join)),state=gpu(c,cam,r=>{
 frameAxes(r,x);
 curve(r,u=>{let xx=u*x,oldX=-1.3+u*9.5;return mix3([oldX,Math.sin(oldX),0],boundedPoint(xx,press),join)},L,400,.044);
 if(join<1)curve(r,u=>{let xx=1.02+(u-.5)*5;return [xx,Math.sin(1.02)+Math.cos(1.02)*(xx-1.02),.035]},alpha(L,1-join),140,.03);
 if(t>=47.47)for(const sign of [-1,1])curve(r,u=>{let xx=u*(x+5),height=envelope(xx)+Math.pow(1-press,2)*11;return axisPoint(xx,sign*height)},C,370,.044);
 entity(r,boundedPoint(x,press),G,.09,t,100);
 });
 text(c,t<47.47?'f(x) = A₀ eᵏˣ sin(ωx)':'you : y = L ± (A e⁻ᵏˣ + ε)',100,135,33,t<47.47?WHITE:CYAN,'left',7);text(c,`L = 0   k = ${LIMIT.k}   ε = ${LIMIT.floor}`,100,185,23,CYAN);tag(c,'front',boundedPoint(x,press),cam,GOLD,80);
 return {...state,phase:'growth / exponential envelope presses amplitude',x,press,amplitude:lerp(.11*Math.exp(.255*x),envelope(x),press),front:boundedPoint(x,press),origin:axisPoint(0),screenOrigin:project(axisPoint(0),cam),screenFront:project(boundedPoint(x,press),cam)};}
function current(c,t){const morph=step(t,49.57,.92),dc=step(t,52.03,.45),age=t-49.57,old=limitState(49.57),cam=camera(mix3(old.cam.eye,[0,1.7,11],morph),mix3(old.cam.target,[0,0,0],morph),0,lerp(47,43,morph));
 const wave=u=>mix3(boundedPoint(u*14,1),[(u-.5)*11,lerp(Math.sin(u*TAU*3-age*5.7)*.85,.68,dc),0],morph);
 const state=gpu(c,cam,r=>{curve(r,wave,L,400,.045);
 for(const side of [-1,1]){curve(r,u=>mix3(axisPoint(u*14,side*envelope(u*14)),[(u-.5)*11,side*1.35,0],morph),alpha(C,.5),220,.028);for(let k=0;k<32;k++){let phase=(k/32+(1-dc)*Math.sin(age*5.7)*.12+dc*age*.32+10)%1,q=wave(phase);q[1]+=side*1.35*morph;r.point(q,alpha(L,morph),.10);}}
 });text(c,morph<.8?'bounded wave → current':dc>.7?'DC →':'AC ↔',960,170,51,WHITE,'center',10);text(c,dc>.7?'I(t) = I₀':'I(t) = I₀ sin(ωt)',960,822,29,CYAN,'center',7);
 const shut=step(t,53.35,.6);if(shut>0){c.fillStyle='#000';c.fillRect(0,0,1920,471*shut);c.fillRect(0,941-471*shut,1920,471*shut);}return {...state,phase:'same bounded curve / AC / DC / shutter',morph,dc,shutter:shut};}
export function geometry(c,t){return t<38.53?dimension(c,t):t<42.31?rolling(c,t):t<45.79?waves(c,t):t<49.57?limits(c,t):current(c,t);}
export function training(c,t){
 const progress=step(t,127.3,3.7),epoch=64*progress,x=epoch*.27,cam=chaseCamera(x),pos=n=>axisPoint(n*.27,-2.2*Math.pow(.86,n)),tip=pos(epoch);
 const state=gpu(c,cam,r=>{frameAxes(r,x);for(const sign of [-1,1])curve(r,u=>axisPoint(u*(x+6),sign*envelope(u*(x+6))),alpha(C,.68),320,.035);curve(r,u=>pos(u*epoch),L,320,.039);for(let i=0;i<=Math.floor(epoch);i++)r.point(pos(i),G,.056);entity(r,tip,G,.13,t,200);circle(r,tip,.22,G,'z',70);});
 ps(c,95,90,620,194,'PS C:\\me> Fit-Constraint -Target you',[[`iteration ${Math.floor(epoch)}/64  /  η = 0.14`,CYAN],[`e[n+1] = 0.86 e[n] / error ${Math.abs(tip[1]-.22*x).toFixed(5)}`,GOLD],['you: y = L ± (A e^(-kx) + ε)',WHITE]]);tag(c,'latest / n='+Math.floor(epoch),tip,cam,GOLD,85);
 return {...state,phase:'training iterations approach you / front tracked',epoch,error:2.2*.86**epoch,tip,screenOrigin:project(pos(0),cam),screenFront:project(tip,cam),model:'illustrative constrained recurrence'};
}
