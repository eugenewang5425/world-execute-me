import {camera,cameraPath,step,lerp,clamp,rand,mix3,C,L,G,CYAN,WHITE,GOLD,gpu,cube,curve,text,line,ps,alpha,project,audio} from './common.js';
import {drawCursor,boundary,sandboxWorld,arrayWorlds,WORLD_COUNT} from './sandbox.js';
const GOLD_POINT=[2.63,1.48,0],PLACES=Array.from({length:8},(_,i)=>[2.5+(i&1?1:-1)*2.15,(i&2?1:-1)*2.15,(i&4?1:-1)*2.15]);
export function plane(r,t,center,scale=1,extent=1.75,relief=1,motion=1,col=C,rows=16){
 for(let j=0;j<=rows;j++){let z=(j/rows-.5)*extent*2;curve(r,u=>{let x=(u-.5)*extent*2,y=-.85+relief*(.22*Math.sin(x*1.7+motion*t*2.6)*Math.cos(z*1.2-motion*t*.6)+.12*Math.sin(x*3+z*2-motion*t*3));return [center[0]+x*scale,center[1]+y*scale,center[2]+z*scale]},alpha(col,.43),32,.025);}
}
function status(c,t,values){
 const slide=step(t,4.6,1),x=lerp(330,90,slide),y=lerp(180,100,slide),w=lerp(1260,660,slide),h=lerp(620,390,slide);
 c.save();c.fillStyle='rgba(5,13,23,.96)';c.fillRect(x,y,w,h);c.strokeStyle='#355366';c.strokeRect(x,y,w,h);c.fillStyle='#172c3c';c.fillRect(x,y,w,38);text(c,'>_ PowerShell',x+19,y+27,22,CYAN);text(c,'_  []  X',x+w-118,y+27,20,WHITE);
 const cmd='Start-Process .\\world.exe',n=Math.floor(step(t,5.11,1.02)*cmd.length),size=slide>.5?23:29,prefix='PS C:\\world> ';c.font=`${size}px Consolas`;
 const words=prefix+cmd.slice(0,n);text(c,words,x+25,y+94,size,WHITE,'left',5);const cx=x+25+c.measureText(words).width;
 if(t<6.13){c.shadowColor=CYAN;c.shadowBlur=10;c.fillStyle=CYAN;c.fillRect(cx+5,y+68,15,31);}
 const entries=[['pid 0001 / running',6.13,CYAN],['protection: enabled',8.29,GOLD],[`slots: ${values.count}/8 / identical sandbox`,9.07,CYAN],[`New-Sandbox / build ${(values.build*100).toFixed(0)}%`,11.53,WHITE],[`parameters: ${(step(t,13.57,2.76)*128).toFixed(0)}/128`,13.57,GOLD],[`world: ${t<17.41?'flat':'relief'}`,16.33,CYAN],[`simulation: ${t>=19.03?'running':'armed'}`,17.89,WHITE],[`boundary: ${values.wrap>.98?'locked':'wrapping'}`,19.4,CYAN]];
 let visible=entries.filter(e=>t>=e[1]);if(visible.length>7)visible=visible.slice(-7);visible.forEach(([s,a,col],i)=>text(c,s.slice(0,Math.ceil(step(t,a,.25)*s.length)),x+25,y+139+i*31,20,col,'left',3));c.restore();return {command:cmd.slice(0,n),stateRows:visible.map(e=>e[0]),window:[x,y,w,h]};
}
export function opening(c,t){
 if(t<6.13){const p=step(t,0,4.9);c.save();c.translate(960,470);c.scale(lerp(3.0,1,p),lerp(3.0,1,p));c.translate(-lerp(580,960,p),-lerp(277,470,p));const state=status(c,t,{count:0,build:0,wrap:0});c.restore();return {phase:'type launch command / move terminal aside',...state};}
 if(t<21.5){
  const starts=[9.07,9.22,9.37,9.52,9.67,9.82,9.97,10.12],count=starts.filter(a=>t>=a).length,build=step(t,11.53,1.14),relief=step(t,17.41,.48),motion=step(t,19.03,.37),wrap=step(t,19.4,.8),gather=step(t,20.05,1.45),spread=step(t,9.07,1.38);
  const initial=camera([0,0,16],[0,0,0],0,43),cam=cameraPath(t,[{t:6.13,eye:[0,0,16],target:[0,0,0],fov:43},{t:9.07,eye:[0,0,16],target:[0,0,0],fov:43},{t:11.3,eye:[8,6,20],target:[1.6,0,0],fov:47},{t:16.33,eye:[6,4,20],target:[1.5,0,0],fov:46},{t:19.4,eye:[6,4,20],target:[1.5,0,0],fov:46},{t:21.5,eye:[3.2,3.3,12],target:[0,0,-3],fov:47}]);
  const state=gpu(c,cam,r=>{
   if(count===0)drawCursor(r,GOLD_POINT,C,1.25);
   for(let i=0;i<count;i++){
    const born=step(t,starts[i],.25),pos=mix3(GOLD_POINT,PLACES[i],spread),center=mix3(pos,i===0?[0,0,0]:pos.map(v=>v*2.5),gather),opacity=i===0?1:1-gather,scale=lerp(.66,1,gather)*(i===0?1:1-gather*.3),col=alpha(C,opacity);
    if(opacity<.01)continue;
    // Eight allocated containers are visible early; the dense barrier closes later.
    if(wrap<.99)cube(r,center,4*scale,alpha(C,.25*born*opacity));
    if(wrap<.99){for(let k=0;k<4;k++){const a=k*Math.PI/2;r.line([center[0]+Math.cos(a)*1.6*scale,center[1]-1.5*scale,center[2]+Math.sin(a)*1.6*scale],[center[0]+Math.cos(a+.28)*1.6*scale,center[1]-1.5*scale,center[2]+Math.sin(a+.28)*1.6*scale],alpha(C,opacity*born*.5));}}
    drawCursor(r,center.map((v,j)=>v+(j===1?.15:0)),col,scale*born);
    if(build>0)plane(r,Math.max(0,t-19.03),center,scale*build,1.75,relief,motion,col,12);
    if(wrap>0)boundary(r,center,scale,col,{build:wrap,detail:1});
   }
  });
  const terminal=status(c,t,{count,build,wrap});return {...state,...terminal,phase:t<9.07?'process alive / golden-section cursor':t<16.33?'eight identical sandbox allocations':t<19.03?'flat construction / relief world':'simulation waves / sandbox wraps',count,build,relief,motion,wrap,gather,noWallImpact:true,goldenCursor:project(GOLD_POINT,initial)};
 }
 const u=t-21.5,spread=step(t,21.5,1.4),flight=step(t,21.5,2),advance=Math.max(0,u-1)*7.8,finish=step(t,32.5,1.7),eye=[3.2+.42*Math.sin(u*.6)*flight,3.3+.35*Math.sin(u*.9)*flight,12-advance*flight],target=[lerp(0,2.6,flight),lerp(0,1.6,flight),eye[2]-15],cam=camera(eye,target,.065*Math.sin(u*.65)*flight,47+audio(t).attack*1.5);
 let visible=0;const state=gpu(c,cam,r=>{sandboxWorld(r,cam,[0,0,0],1,t,{col:C,detail:1});if(spread>.03)visible=arrayWorlds(r,cam,t,Math.max(.2,spread),0,spread);});
 text(c,`${WORLD_COUNT.toLocaleString('en-US')} / parallel simulations`,110,133,26,CYAN,'left',5);
 if(finish>0){c.save();c.globalAlpha=finish;c.fillStyle='#030609';c.fillRect(0,0,1920,941);c.restore();c.save();c.globalAlpha=finish;gpu(c,camera([0,2.3,11],[0,0,0],0,43),r=>{for(let i=0;i<180;i++)r.point([(rand(i*7)-.5)*5,(rand(i*11)-.5)*4,(rand(i*13)-.5)*3],alpha(C,.9),.075);});c.restore();}
 return {...state,phase:'parallel simulation flight',visibleWorlds:visible,worldCount:WORLD_COUNT,travelDistance:advance};
}
