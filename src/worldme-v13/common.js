import {createWorld,camera,clamp,smooth,lerp,mix3,rand} from '../worldme-v8/world.js';
import {cameraPath,circle,box,alpha} from '../worldme-v4/objects.js';
import {facingWord,facePanel} from '../worldme-v8/panels.js';
import {AUDIO} from './timeline.js';
export {camera,clamp,smooth,lerp,mix3,rand,cameraPath,circle,box,alpha,facingWord,facePanel};
export const TAU=Math.PI*2,C=[.35,.9,1,1],G=[1,.72,.23,1],R=[1,.055,.13,1],P=[.6,.35,1,1],L=[.9,.98,1,1];
export const WHITE='#edfaff',CYAN='#8decff',GOLD='#ffcf63',RED='#ff173e',PURPLE='#ba8dff',FONT='Consolas, "Malgun Gothic", "Microsoft YaHei", monospace';
export const step=(t,a,d=.3)=>smooth((t-a)/d),pulse=(t,a,w=.12)=>Math.exp(-(((t-a)/w)**2));
let world;export function renderer(){world??=createWorld(1920,1080);return world.renderer;}
export function audio(t){let f=Math.round(t*60);return {level:AUDIO.rms[f]||0,attack:AUDIO.attack[f]||0};}
export function text(c,s,x,y,size=24,col=WHITE,align='left',glow=0){c.save();c.font=`${size}px ${FONT}`;c.textAlign=align;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=glow;c.fillText(s,x,y);c.restore();}
export function line(c,a,b,col=WHITE,width=1,glow=0){c.save();c.strokeStyle=col;c.lineWidth=width;c.shadowColor=col;c.shadowBlur=glow;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore();}
export function path(c,fn,n=160,col=WHITE,width=2,glow=0){c.save();c.strokeStyle=col;c.lineWidth=width;c.shadowColor=col;c.shadowBlur=glow;c.beginPath();for(let i=0;i<=n;i++){let p=fn(i/n);i?c.lineTo(...p):c.moveTo(...p)}c.stroke();c.restore();}
export function dot(c,x,y,r,col=CYAN){c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=r*4;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
export function ps(c,x,y,w,h,title,rows=[],red=false){c.save();c.fillStyle=red?'rgba(31,2,7,.95)':'rgba(5,13,23,.93)';c.fillRect(x,y,w,h);c.strokeStyle=red?RED:'#315970';c.strokeRect(x,y,w,h);c.fillStyle=red?'#a30824':'#132633';c.fillRect(x,y,w,34);text(c,'>_ PowerShell',x+14,y+24,18,red?WHITE:CYAN);text(c,'_  []  X',x+w-104,y+24,16,WHITE);text(c,title,x+18,y+67,21,WHITE);rows.forEach((r,i)=>text(c,r[0]??r,x+18,y+101+i*29,19,r[1]??GOLD));c.restore();}
export function project(p,cam){let m=cam.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return [960+960*(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,540-540*(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w];}
export function gpu(c,cam,draw){world??=createWorld(1920,1080);world.begin(cam);draw(world,cam);let s=world.render();c.save();c.filter='brightness(1.3)';c.drawImage(world.canvas,0,0);c.globalCompositeOperation='screen';c.filter='blur(5px) brightness(2)';c.globalAlpha=.65;c.drawImage(world.canvas,0,0);c.restore();return s;}
export function curve(r,fn,col=L,n=150,size=.028){let p=fn(0);for(let i=1;i<=n;i++){let q=fn(i/n);r.line(p,q,col);r.point(q,col,size);p=q;}}
export function entity(r,pos,col=C,rad=.25,t=0,n=160){for(let i=0;i<n;i++){let z=1-2*(i+.5)/n,a=i*2.399963+t*.2,s=Math.sqrt(1-z*z);r.point([pos[0]+Math.cos(a)*s*rad,pos[1]+z*rad,pos[2]+Math.sin(a)*s*rad],col,.064);}r.point(pos,alpha(col,1),rad*.8);}
export function rot(p,a=0,b=0){const q=[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];return [q[0],q[1]*Math.cos(b)-q[2]*Math.sin(b),q[1]*Math.sin(b)+q[2]*Math.cos(b)];}
export function cube(r,center,size,col=C,a=0,b=0,fill=0){let s=Array.isArray(size)?size:[size,size,size],pts=[];for(let k=0;k<8;k++){let p=rot(s.map((v,j)=>(k>>j&1?1:-1)*v/2),a,b);pts.push(p.map((v,j)=>v+center[j]));}for(let i=0;i<8;i++)for(let j=0;j<3;j++)if(!(i>>j&1))r.line(pts[i],pts[i|1<<j],col);/* Transparent enclosures stay wireframe: translucent depth writes hide their contents. */if(fill>=.12){for(const q of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6]]){r.tri(pts[q[0]],pts[q[1]],pts[q[2]],alpha(col,fill));r.tri(pts[q[0]],pts[q[2]],pts[q[3]],alpha(col,fill));}}return pts;}
export function stars(r,t,intensity=.2){for(let i=0;i<280;i++)r.point([(rand(i*5)-.5)*40,(rand(i*7)-.5)*20,-8-rand(i*13)*30],alpha(L,intensity*rand(i)),.025);}
export function tag(c,s,p,cam,col=CYAN,offset=80){let q=project(p,cam),x=clamp(q[0]+offset,100,1780),y=clamp(q[1]-60,100,880);line(c,q,[x,y],col);text(c,s,x+(offset<0?-8:8),y-8,25,col,offset<0?'right':'left',6);}
