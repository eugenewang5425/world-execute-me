import {clamp,lerp,smooth,rand,mix3,camera} from './world.js';
export const Y=[1,.86,.12,1],W=[.88,.92,.87,1],R=[1,.25,.20,1],DIM=[.3,.38,.36,1];
export const alpha=(col,a)=>[col[0],col[1],col[2],a];
export function circle(r,c,rad,col,axis='z',n=96,start=0,end=Math.PI*2){
 const p=a=>axis==='z'?[c[0]+Math.cos(a)*rad,c[1]+Math.sin(a)*rad,c[2]]:[c[0]+Math.cos(a)*rad,c[1],c[2]+Math.sin(a)*rad];
 for(let j=0;j<n;j++)r.line(p(lerp(start,end,j/n)),p(lerp(start,end,(j+1)/n)),col);
}
export function panel(r,pos,width,height,lines,col=Y,pitch=0,yaw=0){
 const right=[Math.cos(yaw),0,-Math.sin(yaw)],up=[Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch)];
 const normal=[Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
 const to=(x,y,z=.04)=>pos.map((v,i)=>v+x*right[i]+y*up[i]+z*normal[i]);
 const corners=r.quad(pos,right.map(v=>v*width),up.map(v=>v*height),[.018,.024,.023,1]);
 for(let j=0;j<4;j++)r.line(corners[j],corners[(j+1)%4],alpha(col,.65));
 r.line(to(-width/2,height/2-.68),to(width/2,height/2-.68),alpha(col,.3));
 r.word('WORLD / STDIN',to(-width/2+1.85,height/2-.38),.23,alpha(col,.8),right,up);
 for(let j=0;j<lines.length;j++){const str=lines[j],size=j===lines.length-1?.30:.27;
  r.word(str,to(-width/2+.4+str.length*size*.58/2,height/2-1.15-j*.51),size,alpha(j===lines.length-1?col:W,j===lines.length-1?1:.42),right,up);
 }
 return {to,right,up};
}
export function box(r,c,sz,col,face=[.028,.027,.022,1]){
 const v=[];for(let z of [-1,1])for(let y of [-1,1])for(let x of [-1,1])v.push([c[0]+x*sz[0]/2,c[1]+y*sz[1]/2,c[2]+z*sz[2]/2]);
 for(const [a,b]of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]])r.line(v[a],v[b],col);
 if(face)for(const [a,b,c,d]of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){r.tri(v[a],v[b],v[c],face);r.tri(v[a],v[c],v[d],face);}
}
export function cameraPath(t,keys){let j=0;while(j<keys.length-2&&t>keys[j+1].t)j++;const a=keys[j],b=keys[j+1],p=smooth((t-a.t)/(b.t-a.t));return camera(mix3(a.eye,b.eye,p),mix3(a.target,b.target,p),lerp(a.roll||0,b.roll||0,p),lerp(a.fov||48,b.fov||48,p));}
export const HEART=(()=>{const points=[];let i=0;while(points.length<10500){const x=(rand(i*3)-.5)*2.8,y=(rand(i*3+1)-.44)*2.8,z=(rand(i*3+2)-.5)*1.65;i++;const q=x*x+y*y+2.25*z*z-1,f=q*q*q-x*x*y*y*y-.1125*z*z*y*y*y;if(f<0)points.push([x,y,z,Math.abs(f)<.025?1:.35]);}return points;})();
export function heartPoint(i,size=2.6){const p=HEART[i%HEART.length];return [p[0]*size,p[1]*size,p[2]*size];}
export function dust(r,t,seed=0,extent=30,n=700,col=W){for(let i=0;i<n;i++){r.point([(rand(i+seed)-.5)*extent,(rand(i*3+seed)-.5)*extent*.7,-rand(i*7+seed)*50],alpha(col,.12+rand(i*11)*.18),.035+rand(i*13)*.09);}}
