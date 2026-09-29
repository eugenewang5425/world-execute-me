import {camera,clamp,step,lerp,rand,TAU,C,L,R,G,alpha,cube,entity,curve,facingWord} from './common.js';
// One geometry vocabulary across creation, denial and the final screen rupture.
export const SANDBOX={id:'sandbox[0001]',half:2,divisions:8,cell:.5,cursor:[.13,.30,.10]};
export const GRID={x:13,y:9,z:48,spacing:6.5};
export const WORLD_COUNT=GRID.x*GRID.y*GRID.z;
export function drawCursor(r,pos,col=C,scale=1){cube(r,pos,SANDBOX.cursor.map(v=>v*scale),col,0,0,.6);for(let k=0;k<6;k++)r.point([pos[0],pos[1]+(k/5-.5)*.3*scale,pos[2]+.06*scale],L,.055*scale);}
export function landscape(r,t,center=[0,0,0],scale=1,detail=1,col=C){
 const n=detail?18:4;
 for(let j=0;j<=n;j++){
  const z=(j/n-.5)*3.55;
  curve(r,u=>{let x=(u-.5)*3.55,y=-.9+(.24*Math.sin(x*1.5+t*.2)*Math.cos(z*1.4)+.1*Math.sin(x*3+z*2));return [center[0]+x*scale,center[1]+y*scale,center[2]+z*scale]},alpha(col,detail?.44:.25),detail?38:8,detail?.027:.015);
 }
}
export function boundary(r,center=[0,0,0],scale=1,col=C,options={}){
 const {detail=1,build=1,damage=0,impact=0,hitPoint=[0,0],halt=false}=options,h=SANDBOX.half*scale;
 cube(r,center,[h*2,h*2,h*2],alpha(col,.8*build));
 if(!detail)return;
 const point=(face,u,v)=>{
  const p=face===0?[u,v,2]:face===1?[2,v,u]:face===2?[u,-2,v]:face===3?[u,v,-2]:face===4?[-2,v,u]:[u,2,v];
  const rr=Math.hypot(u-hitPoint[0],v-hitPoint[1]);
  if(face===0)p[2]+=impact*.10*Math.cos(rr*8)*Math.exp(-rr*.55);
  return p.map((q,j)=>center[j]+q*scale);
 };
 for(let face=0;face<6;face++)for(let k=1;k<8;k++){
  const q=-2+k*.5,p=clamp(build*6-face),a=face<3?.23:.065;
  r.line(point(face,q,-2),point(face,q,-2+4*p),alpha(col,a));r.line(point(face,-2,q),point(face,-2+4*p,q),alpha(col,a));
 }
 for(let j=0;j<9;j++)for(let i=0;i<9;i++){
  const x=-2+i*.5,y=-2+j*.5,failed=rand(j*71+i*13)<damage*.45,rr=Math.hypot(x-hitPoint[0],y-hitPoint[1]),v=impact*Math.exp(-rr*1.3),p=point(0,x,y);
  r.point(p,failed?R:alpha(col,.45+v*.55),scale*(.035+v*.08));
  if(failed){const size=.5*scale*.75,off=(rand(i+j*7)-.5)*.09*scale;cube(r,[p[0]+off,p[1],p[2]+.025*scale],[size,size,.05*scale],alpha(R,.45),0,0);}
 }
 if(halt)for(let j=0;j<8;j++){let q=-1.75+j*.5;r.line(point(0,-2,q),point(0,2,q),alpha(L,.43));}
}
export function sandboxWorld(r,cam,center,scale,t,options={}){
 boundary(r,center,scale,options.col??C,options);landscape(r,t,center,scale,options.detail??1,options.col??C);
 const me=options.me??[0,.2,0];drawCursor(r,me.map((v,j)=>center[j]+v*scale),options.col??C,scale);
 if(options.label)facingWord(r,cam,SANDBOX.id,[center[0],center[1]+2.25*scale,center[2]],.19*scale,options.col??C);
}
export function arrayWorlds(r,cam,t,spread=1,originZ=0,fade=1){
 let count=0;
 for(let iz=0;iz<GRID.z;iz++)for(let iy=-4;iy<=4;iy++)for(let ix=-6;ix<=6;ix++){
  let center=[ix*GRID.spacing*spread,iy*GRID.spacing*spread,originZ-iz*GRID.spacing*spread],depth=cam.eye[2]-center[2];
  if(depth<-3||depth>110||Math.abs(center[0]-cam.eye[0])>depth*.83+6||Math.abs(center[1]-cam.eye[1])>depth*.51+5)continue;
  const primary=ix===0&&iy===0,near=depth<23,rank=Math.abs(ix)+Math.abs(iy)+iz*.15,opacity=fade*clamp((spread*8-rank)*.55+.35,0,1);if(opacity<.015)continue;
  const col=alpha(primary?L:C,opacity*.57);
  cube(r,center,4,col);
  if(near||primary){landscape(r,t+iz*.07,center,1,0,alpha(C,opacity));drawCursor(r,[center[0],center[1]+.2,center[2]],alpha(C,opacity),.8);}
  else r.point([center[0],center[1]+.2,center[2]],alpha(C,opacity),.055);
  if(near&&primary){for(let j=-3;j<=3;j++)r.line([center[0]+j*.5,center[1]-2,center[2]+2],[center[0]+j*.5,center[1]+2,center[2]+2],alpha(C,.13*opacity));}
  if(iy===0&&Math.abs(ix)===1&&depth<50)facingWord(r,cam,`sandbox[${String(iz*117+(ix+6)*9+5).padStart(4,'0')}]`,[center[0],center[1]+2.28,center[2]],.18,alpha(C,opacity*.7));
  count++;
 }
 return count;
}
