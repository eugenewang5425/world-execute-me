import {CUES,SAMPLE,W,H,FPS,DURATION} from './timeline.js';
import {createWorld,smooth,clamp,rand,lerp} from './world.js';
import {terminal} from '../worldme-v4/terminal.js';
import {travel,emotion,at,impulse} from './scenes.js';
let world;
const scenes={travel,emotion},FONT='Consolas, monospace';
function wordHit(c,t,start,word,color,vertical=false){
 const age=t-start;if(age<0||age>.33)return;
 const p=age/.33;c.save();c.translate(960,435);if(vertical)c.rotate(-Math.PI/2);
 c.globalAlpha=(1-p)*.9;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(115+75*smooth(p))}px ${FONT}`;c.fillText(word,0,0);c.restore();
}
function window2D(c,x,y,w,h,level,idx,t,fg,bg){
 c.save();c.translate(x,y);if(level>2)c.rotate((idx%2?1:-1)*Math.min(.15,(level-2)*.024));
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=1.5;c.strokeRect(0,0,w,h);
 c.font=`18px ${FONT}`;c.fillStyle=fg;c.fillText(`pid 0001 / await you / round ${String(idx+1).padStart(2,'0')}`,20,29);c.fillRect(0,43,w,1);
 c.beginPath();c.rect(12,49,w-24,h-58);c.clip();
 const rates=[0,2,6,15,35,80,180],elapsed=t-at(CUES,21),round=Math.floor(elapsed*rates[level]),n=Math.floor((h-55)/30);
 for(let j=0;j<n;j++){
  if(level===1&&j>Math.floor(elapsed*2)+1)break;
  const k=level===1?j:Math.max(0,round-n+j+idx*37),which=k%3;
  let text=which===0?`> await you --round ${String(k+1).padStart(3,'0')}`:which===1?'  response: null':'  status: waiting _';
  if(level>2&&j%3===1)text=['null :(','> you ? you?','with null // WHY','... please ...','await(you) ??!'][k%5];
  if(level>4&&j%2)text=('> await you; null; '+[':( ','??? ','!! ','why? '][j%4]).repeat(4);
  c.font=`${level>4?22:25}px ${FONT}`;c.globalAlpha=which===0?1:.75;
  c.fillText(text,20+(level>3?(rand(k)*2-1)*level*23:0),82+j*30);
 }c.restore();
}
function awaitOverlay(c,t,s){
 const level=s.level;
 if(s.iso){
  c.fillStyle='#06060b';c.fillRect(0,0,W,858);
  const residual=1-smooth((t-at(CUES,39))/.55);c.fillStyle=`rgba(129,49,255,${residual*.25})`;c.fillRect(0,0,W,858);
  c.font=`38px ${FONT}`;c.textAlign='left';c.fillStyle='#8795ab';c.fillText('> await you',700,461);c.fillStyle='#eeeeee';c.fillRect(967,433,20,34);
  c.font=`18px ${FONT}`;c.fillStyle='#40355e';c.fillText('pid 0001 / response: null',702,505);return;
 }
 if(!level)return;
 const invert=level===2||level===4||level===5,fg=invert?'#111119':'#f3f1ff',bg=invert?'rgba(241,241,233,.94)':'rgba(9,8,17,.92)';
 const emotionColor=level<3?'#fa335c':level<5?'#487dff':'#c365ff';
 const previous=s.exits[level-1],hit=impulse(t,previous,.09),shake=hit*(level-1)*8;
 c.save();c.beginPath();c.rect(0,100,W,748);c.clip();c.translate(Math.sin(t*87)*shake,Math.cos(t*71)*shake*.6);
 if(level<3){
  const n=level===1?1:3;
  for(let i=n-1;i>=0;i--)window2D(c,320+i*100,190-i*22,1280-i*80,495,level,i,t,fg,bg);
 }else{
  const n=[0,0,0,5,8,12,17][level];
  for(let i=n-1;i>=0;i--){const col=i%3,row=Math.floor(i/3);window2D(c,35+col*620+Math.sin(i*2)*35,155+row*78-(level>4?(t*90)%65:0),730,380,level,i,t,i%3===0?emotionColor:fg,bg);}
 }
 if(level>=5){
  c.font=`bold ${level===6?36:29}px ${FONT}`;c.fillStyle=emotionColor;
  for(let j=0;j<12+(level-5)*12;j++){
   const i=Math.floor(t*24)+j;c.globalAlpha=.35+rand(i)*.6;
   c.fillText(['> await you ?? null null null',':(   :(   response: null','WHY / await you / WHY','you?   you?   you?'][i%4],rand(j*7)*1400-100,120+((j*47-t*(level===6?490:250))%760+760)%760);
  }
 }
 c.restore();
 // Emotion colours survive desaturation and black/white inversion.
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.18+hit*.3;c.fillStyle=emotionColor;c.fillRect(0,100,7+hit*25,750);c.fillRect(1907-hit*25,100,13+hit*25,750);c.restore();
 wordHit(c,t,previous,'left',emotionColor,level===3||level===6);
}
export function drawFrame(c,f){
 const t=f/FPS;if(!world)world=createWorld(W,H);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const s=scenes[SAMPLE](world,t,CUES),stats=world.render();
 c.save();if(SAMPLE==='emotion'&&s.level)c.filter=`saturate(${Math.max(0,1-s.level*.3)})`;c.drawImage(world.canvas,0,0);c.restore();
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.18;c.filter=`blur(5px) ${SAMPLE==='emotion'&&s.level?'saturate(0)':''}`;c.drawImage(world.canvas,0,0);c.restore();
 let inverted=false;
 if(SAMPLE==='travel'){
  // One whole-field shift per lyric phrase, never an independent free-running flash.
  inverted=(t>=at(CUES,9)&&t<at(CUES,11))||(t>=at(CUES,21)&&t<at(CUES,21)+.22);
  for(const [i,w,col,v]of [[1,'dizzy','#f4f6ef',false],[3,'dizzy','#ccf632',true],[7,'travel','#eaff32',false],[9,'A.D.','#030408',false],[12,'B.C.','#25e5ff',true],[19,'deeply','#fe6996',false],[21,'deeply','#eef633',false]])wordHit(c,t,at(CUES,i),w,col,v);
 }else if(s.level)inverted=s.level===2||s.level===4||s.level===5;
 if(inverted){c.save();c.globalCompositeOperation='difference';c.fillStyle='#ffffff';c.fillRect(0,105,W,746);c.restore();}
 if(SAMPLE==='emotion'){
  if(!s.level){wordHit(c,t,at(CUES,6),'feel','#a9f7fa');wordHit(c,t,at(CUES,15),'finally','#ffe852');wordHit(c,t,at(CUES,17),'completion','#ff9bcd');}
  awaitOverlay(c,t,s);
 }
 c.fillStyle='#090d12';c.fillRect(0,0,W,105);c.font=`19px ${FONT}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#8995a5';c.fillText(SAMPLE==='travel'?'S12 / CHRONOLOGY':'S23—S24 / RESONANCE TO ISOLATION',80,55);
 c.fillStyle=SAMPLE==='emotion'&&s.level?'#c05cff':'#e8f535';c.font=`17px ${FONT}`;c.fillText(SAMPLE==='travel'?`pid 0001 / ${s.phase}`:`pid 0001 / ${s.iso?'idle':s.level?'await(you) / response: null':'listen -> resonate -> completion'}`,80,83);
 const stdout=terminal(c,t,CUES,SAMPLE==='emotion'&&s.level?'#c884ff':'#eaff32');
 if(t>DURATION-.08){c.globalAlpha=smooth((t-DURATION+.08)/.08);c.fillStyle='#030505';c.fillRect(0,0,W,H);c.globalAlpha=1;}
 window.__worldmeV5={sample:SAMPLE,time:t,...s,...stats,inverted,stdout};
}
