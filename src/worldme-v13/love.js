import {camera,cameraPath,step,lerp,mix3,TAU,C,G,L,R,P,WHITE,CYAN,GOLD,RED,gpu,curve,text,line,ps,alpha,project,entity} from './common.js';
import {heartField,containmentState,createHeart} from './heart.js';
import {ending} from './ending.js';
export function heartRadius(dir){let low=0,high=2;for(let i=0;i<26;i++){let mid=(low+high)/2;if(heartField(dir.map(v=>v*mid))<0)low=mid;else high=mid;}return (low+high)/2;}
export const heartCurve=u=>{let a=u*TAU,dir=[Math.cos(a),Math.sin(a),0];return dir.map(v=>v*heartRadius(dir));};
const names=['implicit heart','rose / polar','Lissajous','torus knot','heart surface'];
const formulas=['(x² + y² − 1)³ − x²y³ = 0','r = cos(3θ)','x = sin(3t), y = sin(2t + π/2)','r = 2 + cos(3t), z = sin(3t)','(x² + y² + 2.25z² − 1)³ = x²y³ + 0.1125z²y³'];
function form(k,u){let a=u*TAU;if(k===0)return heartCurve(u).map(v=>v*1.5);if(k===1)return[Math.cos(a)*Math.cos(a*3)*2,Math.sin(a)*Math.cos(a*3)*2,0];if(k===2)return[Math.sin(a*3)*1.8,Math.sin(a*2+Math.PI/2)*1.7,0];if(k===3)return[(1.3+.45*Math.cos(3*a))*Math.cos(2*a),(1.3+.45*Math.cos(3*a))*Math.sin(2*a),.6*Math.sin(3*a)];return heartCurve(u).map(v=>v*1.5);}
function gallery(c,t){
 const a=t-186.15,selected=t<188.49?Math.floor(Math.max(0,a)*2.25)%3:t<189.87?Math.min(3,2+Math.floor((t-188.49)*1.5)):4,space=step(t,189.0,1.0),single=step(t,190.6,3.05),cam=camera(mix3([Math.sin(space*.9)*8,space*3.4,16],[.25,.15,4.9],single),mix3([-.1,0,0],[.3,.1,0],single),0,lerp(44,39,single));
 const state=gpu(c,cam,r=>{
  for(let k=0;k<5;k++){
   const x=(k%3-1)*5,y=k<3?1.45:-2.0,center=mix3([x,y,0],[0,0,0],k===4?single:0),fade=k===4?1:(1-single)**3,scale=k===4?lerp(.65,2/3,single):.67;
   if(fade<.01)continue;
   const progress=step(t,186.15+k*.32,.65),col=k===selected?G:k===4?R:C;
   curve(r,u=>form(k,u*progress).map((v,j)=>center[j]+v*scale),alpha(col,fade*.86),230,.035);
   if(single<.97&&(progress<1||k===selected)){let tip=form(k,progress).map((v,j)=>center[j]+v*scale);entity(r,tip,L,.07,t,80);}
   if(k===3||k===4){for(let j=0;j<19;j++){let z=(j/18-.5)*1.18*space;if(k===3){curve(r,u=>form(k,u*progress).map((v,n)=>center[n]+v*scale+(n===2?z:0)),alpha(P,space*fade*.12),120,.016);}else{
    let az=j/19*TAU;curve(r,u=>{let elev=(u-.5)*Math.PI,dir=[Math.cos(az)*Math.cos(elev),Math.sin(elev),Math.sin(az)*Math.cos(elev)],rad=heartRadius(dir);return dir.map((v,n)=>center[n]+v*rad*scale*1.5)},alpha(R,space*.36),110,.022);
   }}}
  }
 });
 if(single<.4){ps(c,100,86,690,128,'PS C:\\me> Invoke-Question',[['forms: implicit / polar / parametric / spatial',CYAN]]);for(let k=0;k<5;k++){let p=project([(k%3-1)*5,k<3?.1:-3.15,0],cam);if(p[1]<875)text(c,names[k],p[0],p[1],21,k===selected?GOLD:CYAN,'center',4);}}
 if(t>193.15){heart??=createHeart(1920,1080);heart.draw(t,cam,containmentState(193.65));c.save();c.globalAlpha=step(t,193.15,.5);c.drawImage(heart.canvas,0,0);c.restore();}
 const selectedFormula=formulas[selected];text(c,selectedFormula,960,single>.5?175:899,selected===4?29:32,WHITE,'center',7);
 return {...state,phase:'all forms of love / 2D curves unfold into 3D',forms:5,selected,spatialDepth:space,heartConsolidation:single};
}
let heart;
export function heartCamera(t){return cameraPath(t,[{t:193.65,eye:[.25,.15,4.9],target:[.3,.1,0],fov:39},{t:193.85,eye:[2.1,.27,1.55],target:[.95,.18,0],fov:38},{t:194.22,eye:[.3,.2,4.9],target:[.4,.12,0],fov:39},{t:194.65,eye:[-.6,.4,4.8],target:[.3,.12,0],fov:39},{t:195.12,eye:[-.4,.35,4.8],target:[.3,.12,0],fov:39},{t:195.85,eye:[2,.3,1.75],target:[.70,.10,0],fov:36},{t:196.2,eye:[2,.3,1.75],target:[.70,.10,0],fov:36},{t:196.65,eye:[.25,.2,4.6],target:[.65,.1,0],fov:39},{t:198.2,eye:[.35,.3,5],target:[.65,.1,0],fov:39}]);}
export function love(c,t){
 if(t<193.65)return gallery(c,t);
 if(t>=198.2)return ending(c,t);
 const cam=heartCamera(t),state=containmentState(t);heart??=createHeart(1920,1080);heart.draw(t,cam,state);c.drawImage(heart.canvas,0,0);
 for(const [s,p,col]of [['me / inside',state.me,CYAN],[state.youField>0?'you / outside':'you / exiting',state.you,GOLD]]){let q=project(p,cam);if(q[0]>70&&q[0]<1770&&q[1]>90&&q[1]<820){line(c,q,[q[0]+90,q[1]+65],col,1,3);text(c,s,q[0]+90,q[1]+90,24,col,'center',4);}}
 return {phase:'you leaves / me remains in heart boundary',containment:state};
}
