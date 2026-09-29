import {frameCanvas,renderScale} from '../../../render-resolution.js';
import {text,line,clamp,smooth,lerp,rand,rot,WHITE,CYAN,GOLD,RED,FONT} from './common.js';
import {IMPACT} from './timeline.js';
export const SCREEN={x:270,y:140,w:1380,h:690,cell:60,cursorW:18,cursorH:38};
let texture;
export function terminal(c,{command='',rows=[],cursor=true,blink=1,charge=0}={}){
 const {x,y,w,h}=SCREEN;
 c.save();c.fillStyle='#06101a';c.fillRect(x,y,w,h);c.strokeStyle=CYAN;c.lineWidth=1.2;c.strokeRect(x,y,w,h);c.fillStyle='#152b39';c.fillRect(x,y,w,43);
 text(c,'>_ PowerShell',x+20,y+29,22,CYAN);text(c,'_  []  X',x+w-125,y+29,21,'#a1c8d6');
 const prefix='PS C:\\world> ',font=28,py=y+220,px=x+45;c.font=`${font}px ${FONT}`;
 text(c,prefix,px,py,font,CYAN,'left',4);const start=px+c.measureText(prefix).width;text(c,command,start,py,font,WHITE,'left',5);
 const cx=start+c.measureText(command).width+8,cy=py-SCREEN.cursorH+5;
 rows.forEach((row,i)=>text(c,row,px,py+74+i*42,23,i===0?CYAN:'#67889b','left',i===0?3:0));
 if(cursor){c.globalAlpha=blink;c.fillStyle=charge>.1?WHITE:CYAN;c.shadowColor=CYAN;c.shadowBlur=8+charge*20;c.fillRect(cx,cy,SCREEN.cursorW,SCREEN.cursorH);}
 c.restore();return {x:cx,y:cy,w:SCREEN.cursorW,h:SCREEN.cursorH};
}
export function screenPose(t){let p=smooth((t-208.4)/2.7);return {scale:lerp(1,1.32,p),focus:[lerp(960,940,p),lerp(485,390,p)]};}
export function transformScreen(c,pose){c.translate(960,485);c.scale(pose.scale,pose.scale);c.translate(-pose.focus[0],-pose.focus[1]);}
const finalRows=['sandbox[0001]   /   boundary: locked','world.simulations: 5616','me.state: suspended'];
export function frozenScreen(){
 if(!texture){texture=frameCanvas();let c=texture.getContext('2d');c.fillStyle='#030609';c.fillRect(0,0,1920,1080);terminal(c,{command:'world.execute(me);',rows:finalRows,cursor:false});}
 return texture;
}
export {finalRows};
export function cursorFlight(t,base){
 const charge=smooth((t-210.83)/.2366666667),launch=smooth((t-211.0666666667)/(IMPACT-211.0666666667)),after=Math.max(0,t-IMPACT);
 return {x:lerp(base.x+9,960,charge),y:lerp(base.y+19,470,charge),z:t<IMPACT?-360*charge*(1-launch):Math.min(1150,after*2550),opacity:1-smooth((after-.31)/.14),charge,after};
}
export function projectPixel(p,pose){const f=1200/(1200-p[2]);return [960+(p[0]-pose.focus[0])*f*pose.scale,485+(p[1]-pose.focus[1])*f*pose.scale];}
export function tileState(ix,iy,t){
 const size=SCREEN.cell,x=ix*size,y=iy*size,w=Math.min(size,1920-x),h=Math.min(size,941-y),cx=x+w/2,cy=y+h/2,id=iy*32+ix,dist=Math.hypot(cx-960,cy-470),release=IMPACT+dist/1550+rand(id)*.055,age=Math.max(0,t-release),burst=age*age*.5+age;
 const center=[cx+(cx-960)*burst*.43+(rand(id*17)-.5)*age*45,cy+(cy-470)*burst*.43+age*age*62,age*(200+rand(id*7)*320)],a=age*(rand(id*3)-.5)*2.4,b=age*(rand(id*11)-.5)*2.1;
 const corners=[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]].map(p=>rot(p,a,b).map((v,j)=>v+center[j]));
 return {id,x,y,w,h,cx,cy,release,age,center,corners,alpha:1-smooth((age-1.05)/1.2),released:t>=release};
}
function triangleImage(c,img,src,dst){
 const [s0,s1,s2]=src,[d0,d1,d2]=dst,den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);
 const a=((d1[0]-d0[0])*(s2[1]-s0[1])-(d2[0]-d0[0])*(s1[1]-s0[1]))/den,b=((d1[1]-d0[1])*(s2[1]-s0[1])-(d2[1]-d0[1])*(s1[1]-s0[1]))/den,cc=((s1[0]-s0[0])*(d2[0]-d0[0])-(s2[0]-s0[0])*(d1[0]-d0[0]))/den,d=((s1[0]-s0[0])*(d2[1]-d0[1])-(s2[0]-s0[0])*(d1[1]-d0[1]))/den;
 c.save();c.beginPath();c.moveTo(...d0);c.lineTo(...d1);c.lineTo(...d2);c.closePath();c.clip();c.transform(a,b,cc,d,d0[0]-a*s0[0]-cc*s0[1],d0[1]-b*s0[0]-d*s0[1]);c.drawImage(img,0,0);c.restore();
}
export function rupture(c,t){
 const pose=screenPose(IMPACT),img=frozenScreen(),tiles=[];let detached=0;
 for(let iy=0;iy<16;iy++)for(let ix=0;ix<32;ix++){let s=tileState(ix,iy,t);if(s.released)detached++;if(s.alpha>.005&&s.center[2]<1080)tiles.push(s);}
 tiles.sort((a,b)=>a.center[2]-b.center[2]);
 for(const s of tiles){let pts=s.corners.map(p=>projectPixel(p,pose));if(pts.some(p=>!p.every(Number.isFinite)))continue;c.save();c.globalAlpha=s.alpha;
  const source=[[s.x,s.y],[s.x+s.w,s.y],[s.x+s.w,s.y+s.h],[s.x,s.y+s.h]];triangleImage(c,img,[source[0],source[1],source[2]],[pts[0],pts[1],pts[2]]);triangleImage(c,img,[source[0],source[2],source[3]],[pts[0],pts[2],pts[3]]);
  const edge=s.released?clamp(1-s.age*.48):clamp(1-Math.abs(Math.hypot(s.cx-960,s.cy-470)-(t-IMPACT)*1550)/125);
  if(edge>.02){c.globalAlpha=s.alpha*edge*.67;for(let j=0;j<4;j++)line(c,pts[j],pts[(j+1)%4],s.id%9===0?WHITE:CYAN,1.2,5);}
  if(s.released&&s.id%7===0){let q=projectPixel(s.center,pose);c.globalAlpha=s.alpha*.8;text(c,['0x','me',';','01','[]'][s.id%5],q[0],q[1],Math.min(38,14+8*s.age),CYAN,'center',6);}
  c.restore();
 }
 const base={x:930,y:451},flight=cursorFlight(t,base),q=projectPixel([flight.x,flight.y,flight.z],pose),factor=1200/(1200-flight.z)*pose.scale;
 if(flight.opacity>0){c.save();c.globalAlpha=flight.opacity;c.shadowColor=CYAN;c.shadowBlur=25;c.fillStyle=WHITE;c.fillRect(q[0]-SCREEN.cursorW*factor/2,q[1]-SCREEN.cursorH*factor/2,SCREEN.cursorW*factor,SCREEN.cursorH*factor);c.restore();}
 // Discrete data-plane pulses follow actual audio attacks; no radial cracks.
 const flashes=[IMPACT,211.3833333333,211.6166666667,211.85];let flash=flashes.some(a=>t>=a&&t<a+1/60);
 if(flash){c.save();c.globalCompositeOperation='screen';c.globalAlpha=.7;c.fillStyle=WHITE;c.fillRect(0,0,1920,1080);c.restore();}
 const end=smooth((t-214.65)/.5);if(end>0){c.save();c.globalAlpha=end;c.fillStyle='#030609';c.fillRect(0,0,1920,1080);if(t<216.52&&Math.floor((t-214.8)*2.1)%2===0){c.shadowColor=CYAN;c.shadowBlur=12;c.fillStyle=CYAN;c.fillRect(951,451,18,38);}c.restore();}
 return {phase:'cursor impact / orthogonal data-cell rupture',tileCount:512,detached,remainingVisible:tiles.length,cursorDepth:flight.z,impactTime:IMPACT,glassFragments:0,finalVoid:t>214.65,flash};
}
