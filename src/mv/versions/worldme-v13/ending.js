import {frameCanvas,renderScale} from '../../../render-resolution.js';
import {camera,step,lerp,mix3,rand,TAU,C,R,L,WHITE,CYAN,RED,FONT,gpu,cube,curve,circle,text,line,alpha,project,rot} from './common.js';
import {createHeart,containmentState,heartField} from './heart.js';
import {boundary,SANDBOX,WORLD_COUNT} from './sandbox.js';
import {plane} from './opening.js';
import {FINAL_WORD,IMPACT} from './timeline.js';
const SCREEN={x:270,y:140,w:1380,h:690};
const SURFACE=Array.from({length:3200},(_,i)=>{let y=1-2*(i+.5)/3200,a=i*2.399963,q=Math.sqrt(1-y*y),dir=[Math.cos(a)*q,y,Math.sin(a)*q],lo=0,hi=2;for(let j=0;j<25;j++){let m=(lo+hi)/2;if(heartField(dir.map(v=>v*m))<0)lo=m;else hi=m;}return dir.map(v=>v*(lo+hi)/2);});
let heart,texture;
function cursor(r,p,col=C,scale=1){r.quad(p,[.07*scale,0,0],[0,.15*scale,0],col);r.point(p,col,.055*scale);}
export function deathArray(r,cam,t,allRed=false,opacity=1){let dead=0,alive=0,visible=0;
 for(let iz=0;iz<12;iz++)for(let iy=-3;iy<=3;iy++)for(let ix=-4;ix<=4;ix++){
  const id=(iz*7+iy+3)*9+ix+4,p=[ix*6.5,iy*6.5,-iz*6.5],depth=cam.eye[2]-p[2],primary=ix===0&&iy===0&&iz===0,live=!allRed&&(primary||id%59===7),col=live?C:R;
  if(depth<0||depth>115)continue;visible++;live?alive++:dead++;
  cube(r,p,4,alpha(col,primary?.9:opacity*.35));if(primary||opacity>.04)cursor(r,[p[0],p[1]+.15,p[2]],primary?R:alpha(col,opacity),primary?1.25:.8);
  if(depth<36||primary)for(let k=-2;k<=2;k++)r.line([p[0]-2,p[1]+k*.5,p[2]+2],[p[0]+2,p[1]+k*.5,p[2]+2],alpha(col,.10*opacity));
 }
 return {visible,dead,alive,primaryAlive:!allRed,primaryCursorDead:true};
}
function terminal(c,t,command='',showCursor=true){const col=t>=FINAL_WORD?RED:CYAN,{x,y,w,h}=SCREEN;c.save();c.fillStyle='#0b060d';c.fillRect(x,y,w,h);c.strokeStyle=col;c.lineWidth=2;c.strokeRect(x,y,w,h);c.fillStyle=t>=FINAL_WORD?'#480615':'#14202d';c.fillRect(x,y,w,42);text(c,'>_ PowerShell',x+20,y+28,23,col,'left',4);text(c,'_  []  X',x+w-122,y+28,21,col);
 const label='PS C:\\world> '+command;text(c,label,x+45,y+221,28,t>=FINAL_WORD?RED:WHITE,'left',6);c.font=`28px ${FONT}`;let cx=x+45+c.measureText(label).width+9;if(showCursor){c.fillStyle=RED;c.fillRect(cx,y+189,18,38);}
 ['sandbox[0001] / boundary: locked','world.simulations: 5616','me.state: stopped'].forEach((s,i)=>text(c,s,x+45,y+296+i*41,24,i===0?col:RED,'left',3));c.restore();return {x:cx+9,y:y+208};}
export function flight(t){const charge=step(t,210.83,IMPACT-210.83),after=step(t,IMPACT,.32);return {x:960,y:470,z:t<IMPACT?-320*(1-charge):-260*after,stopped:t>=IMPACT};}
function cracks(c,t){const progress=step(t,IMPACT,.32);if(!progress)return;for(let arm=0;arm<10;arm++){let a=arm/10*TAU,len=340+rand(arm*11)*300,points=[[960,470]];for(let j=1;j<=7;j++){let r=len*j/7*progress,q=a+(rand(arm*31+j)-.5)*.30;points.push([Math.max(280,Math.min(1640,960+Math.cos(q)*r)),Math.max(153,Math.min(820,470+Math.sin(q)*r))]);}for(let j=1;j<points.length;j++)line(c,points[j-1],points[j],j%3===0?WHITE:RED,1.8,7);if(arm%2===0)line(c,points[4],[points[4][0]+(rand(arm)-.5)*95,points[4][1]+55],RED,1.4,4);}}
function freeze(){if(!texture){texture=frameCanvas();let ctx=texture.getContext('2d');ctx.fillStyle='#030306';ctx.fillRect(0,0,1920,1080);terminal(ctx,FINAL_WORD,'world.execute(me);',false);}return texture;}
export function tileState(ix,iy,t){let x=ix*60,y=iy*60,w=Math.min(60,1920-x),h=Math.min(60,941-y),cx=x+w/2,cy=y+h/2,id=iy*32+ix,delay=Math.hypot(cx-960,cy-470)/2200,age=Math.max(0,t-IMPACT-delay),p=step(age,0,.6),z=-p*(95+rand(id)*175),scale=1200/(1200-z);return {x,y,w,h,id,age,z,scale,px:960+(cx-960)*scale+(rand(id*7)-.5)*p*25,py:470+(cy-470)*scale+(rand(id*11)-.5)*p*22,angle:(rand(id*13)-.5)*p*.6};}
function failedImpact(c,t){const img=freeze();let maxDepth=-Infinity;
 for(let iy=0;iy<16;iy++)for(let ix=0;ix<32;ix++){let q=tileState(ix,iy,t);maxDepth=Math.max(maxDepth,q.z);c.save();c.translate(q.px,q.py);c.rotate(q.angle);c.scale(q.scale,q.scale);c.drawImage(img,q.x,q.y,q.w,q.h,-q.w/2,-q.h/2,q.w,q.h);if(q.age>0){c.strokeStyle=RED;c.shadowColor=RED;c.shadowBlur=4;c.lineWidth=1;c.strokeRect(-q.w/2,-q.h/2,q.w,q.h);}c.restore();}
 // Damage stays behind an intact outer boundary. The cursor never crosses z=0.
 c.save();c.strokeStyle=RED;c.shadowColor=RED;c.shadowBlur=8;c.lineWidth=2.2;c.strokeRect(SCREEN.x,SCREEN.y,SCREEN.w,SCREEN.h);c.restore();cracks(c,t);
 const p=flight(t),k=1200/(1200-p.z),death=step(t,211.9,.55);c.save();c.fillStyle=RED;c.globalAlpha=lerp(1,.34,death);c.shadowColor=RED;c.shadowBlur=lerp(20,0,death);c.fillRect(960-9*k,470-19*k,18*k,38*k);c.restore();
 if(t<IMPACT+1/60){c.save();c.globalAlpha=.75;c.fillStyle=WHITE;c.fillRect(0,0,1920,941);c.restore();}
 if(t>212.3){text(c,'me.state: EXITED',960,762,27,RED,'center',6);text(c,'boundary: locked',960,805,22,RED,'center',3);}
 let fade=step(t,216.0,.7);if(fade){c.save();c.globalAlpha=fade;c.fillStyle='#030306';c.fillRect(0,0,1920,1080);c.restore();}
 return {phase:'attempt / cracked screen / retained matrix / me exits',cursorDepth:p.z,escaped:false,fragments:512,maxFragmentDepth:maxDepth,outerBoundaryIntact:true,deadCursor:death>=1};
}
export function ending(c,t){
 if(t<204.5){
  const unlight=step(t,198.2,.85),dissolve=step(t,198.75,1.35),scatter=step(t,199.15,1.75),wrap=step(t,200.4,1.15),shrink=step(t,202.3,2.2),extent=lerp(8.3,1.98,shrink),cam=camera(mix3([.35,.3,5],[4,5,14],step(t,198.5,3.6)),mix3([.65,.1,0],[0,0,0],step(t,198.5,3.6)),0,lerp(39,47,step(t,198.5,3.6)));
  // Both shell and samples share the exact implicit surface and the same camera.
  const state=gpu(c,cam,r=>{
   if(dissolve>0)SURFACE.forEach((p,i)=>{let dst=[(rand(i*3)-.5)*3.3,(rand(i*7)-.5)*2.9,(rand(i*11)-.5)*3.3];r.point(mix3(p,dst,scatter),alpha(R,dissolve*(1-shrink*.7)),.031);});
   if(wrap>0){boundary(r,[0,0,0],1,C,{build:wrap});cursor(r,[0,.15,0],R,1.2);}
   const planeAlpha=step(t,200.85,.8);if(planeAlpha>0)plane(r,t,[0,0,0],1,extent,1,1,alpha(C,planeAlpha),35);
   if(t>=202.3){circle(r,[0,-.85,0],Math.SQRT2*extent,L,'y',300);for(let k=0;k<12;k++){let a=k/12*TAU;r.point([Math.cos(a)*Math.SQRT2*extent,-.85,Math.sin(a)*Math.SQRT2*extent],L,.10);}}
  });
  if(dissolve<.999){heart??=createHeart(1920,1080);heart.draw(t,cam,{...containmentState(198.2),unlight,contact:0});c.save();c.globalAlpha=1-dissolve;c.drawImage(heart.canvas,0,0);c.restore();}
  if(t>200.4)text(c,shrink>0?'constrain domain / return to sandbox[0001]':'sandbox[0001] / surface exceeds boundary',110,135,25,CYAN,'left',6);
  return {...state,phase:'heart unlit / same surface particles / containment ring',unlight,dissolve,scatter,wrap,planeExtent:extent,ringRadius:Math.SQRT2*extent,shrink,camera:{eye:cam.eye,target:cam.target},sameImplicitHeart:true};
 }
 if(t<IMPACT){
  const pull=step(t,204.5,3.6),flatten=step(t,208.3,2.15),allRed=t>=FINAL_WORD,cam=camera(mix3([4,5,14],[11,8,40],pull),[0,0,-12*pull],-.035*pull,47);let counts={};
  const state=gpu(c,cam,r=>{counts=deathArray(r,cam,t,allRed,step(t,204.5,.65)*(1-flatten*.55));if(flatten<.9)plane(r,204.5,[0,0,0],1,1.98,1,1,allRed?R:C,16);});
  if(flatten<.85)text(c,allRed?'all processes: EXITED':'sandbox[0001] / stopped    |    survivors: sparse',110,135,26,allRed?RED:CYAN,'left',6);
  if(flatten>0){c.save();c.globalAlpha=flatten;const typed='world.execute(me);'.slice(0,Math.round(step(t,210.05,.78)*18));terminal(c,t,typed,t<210.83);c.restore();}
  if(t>=210.83){const p=flight(t),k=1200/(1200-p.z);c.fillStyle=allRed?RED:WHITE;c.shadowColor=RED;c.shadowBlur=16;c.fillRect(960-9*k,470-19*k,18*k,38*k);c.shadowBlur=0;}
  return {...state,phase:'dead sandbox array / few survivors / execution turns all red',...counts,flatten,allRed,cursorDepth:t>=210.83?flight(t).z:undefined,deadCursor:true};
 }
 return failedImpact(c,t);
}
