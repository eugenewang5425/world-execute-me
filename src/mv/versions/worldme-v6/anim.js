import {CUES,ELECTRONIC,SAMPLE,W,H,FPS,DURATION} from './timeline.js';
import {createWorld,smooth,rand,clamp} from '../worldme-v5/world.js';
import {emotion,at,impulse} from './scenes.js';
import {travel} from './travel.js';
import {lyricTerminal,palette,RED} from './terminal.js';
let world;
const FONT='Consolas, monospace';
function wordHit(c,t,start,word,color,vertical=false,duration=.38){
 const age=t-start;if(age<0||age>duration)return;const p=age/duration;
 c.save();c.translate(960,440);if(vertical)c.rotate(-Math.PI/2);c.globalAlpha=1-smooth((p-.6)/.4);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(124+48*smooth(p))}px ${FONT}`;c.fillText(word,0,0);c.restore();
}
function eraOverlay(c,t){
 const ad=t>=at(CUES,9)&&t<at(CUES,11),bc=t>=at(CUES,12)&&t<at(CUES,14);if(!ad&&!bc)return;
 const start=at(CUES,ad?9:12),u=t-start,pop=1+.08*Math.exp(-u*10);
 c.save();c.translate(960,390);c.scale(pop,pop);c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='rgba(3,8,15,.83)';c.fillRect(-455,-115,910,244);c.strokeStyle=ad?'#eff724':'#23e4ff';c.lineWidth=2;c.strokeRect(-455,-115,910,244);
 c.fillStyle=ad?'#eff724':'#23e4ff';c.font=`bold 96px ${FONT}`;c.fillText(ad?'A.D. 2026':'B.C. 0044',0,-28);
 c.font=`23px ${FONT}`;c.fillStyle='#eef3ee';c.fillText(ad?'COMMON ERA  /  chronology.reverse()':'BEFORE COMMON ERA  /  chronology.reverse()',0,65);c.restore();
}
function syntaxLine(c,text,x,y,theme,size){
 c.font=`${size}px ${FONT}`;
 if(!theme.syntax){c.fillStyle=theme.text;c.fillText(text,x,y);return;}
 const tokens=text.split(/(> |await|you|--round|\d+|null|waiting|response:|status:)/g);let px=x;
 for(const token of tokens){c.fillStyle=/^> |^await$/.test(token)?'#69eaae':token==='you'?'#84b9ff':/^--|^\d/.test(token)?'#efcc73':token==='null'?'#d69bf5':token==='waiting'?'#f1c878':theme.text;c.fillText(token,px,y);px+=c.measureText(token).width;}
}
function window2D(c,x,y,w,h,level,idx,t,theme){
 c.save();c.translate(x,y);if(level>2)c.rotate((idx%2?1:-1)*Math.min(.11,(level-2)*.02));
 c.fillStyle=theme.panel;c.fillRect(0,0,w,h);c.strokeStyle=theme.border;c.lineWidth=theme.final?2:1.5;c.strokeRect(0,0,w,h);
 c.font=`17px ${FONT}`;c.fillStyle=theme.syntax?'#82bcff':theme.text;c.fillText(`pid 0001 / await you / round ${String(idx+1).padStart(2,'0')}`,18,27);c.fillStyle=theme.border;c.fillRect(0,42,w,1);
 c.beginPath();c.rect(10,49,w-20,h-58);c.clip();const rates=[0,2,6,17,42,90,230],elapsed=t-at(CUES,21),round=Math.floor(elapsed*rates[level]*(theme.final?1+theme.drive:1)),n=Math.floor((h-55)/29);
 for(let j=0;j<n;j++){
  if(level===1&&j>Math.floor(elapsed*2)+1)break;
  const k=level===1?j:Math.max(0,round-n+j+idx*37),which=k%3;
  let text=which===0?`> await you --round ${String(k+1).padStart(3,'0')}`:which===1?'  response: null':'  status: waiting _';
  if(level>2&&j%3===1)text=['null :(','> you ? you?','with null // WHY','... please ...','await(you) ??!'][k%5];
  if(level>4&&j%2)text=(theme.final?['me.integrity -= 1; ','you? WHY? null; ','rollback(self): FAILED; ','memory: CORRUPTED; '][j%4]:'> await you; ??? null; ').repeat(4);
  c.globalAlpha=theme.final?1:which===0?1:.82;
  syntaxLine(c,text,18+(level>3?(rand(k)*2-1)*level*18:0),80+j*29,theme,level>4?22:25);
 }c.restore();
}
function awaitOverlay(c,t,s,theme){
 if(s.iso){
  c.fillStyle='#06080d';c.fillRect(0,0,W,858);c.textAlign='left';c.font=`38px ${FONT}`;c.fillStyle='#ae1631';c.fillText('> await you',700,461);c.fillStyle=RED;c.fillRect(967,433,20,34);c.font=`18px ${FONT}`;c.fillStyle='#773044';c.fillText('pid 0001 / response: null',702,505);return {windows:1,shake:0};
 }
 const level=s.level,previous=s.exits[level-1],hit=impulse(t,previous,.09),final=theme.final;
 c.fillStyle=theme.background;c.fillRect(0,0,W,858);
 const shake=final?9+theme.drive*33+theme.burstStrength*35:hit*(level-1)*6;
 c.save();c.beginPath();c.rect(0,100,W,750);c.clip();c.translate(Math.sin(t*117)*shake,Math.cos(t*93)*shake*.7);
 let n;
 if(level<3){n=level===1?1:3;for(let i=n-1;i>=0;i--)window2D(c,320+i*90,185-i*24,1280-i*70,515,level,i,t,theme);}
 else{
  const age=Math.max(0,t-s.exits[5]);n=final?22+Math.floor(clamp(age/1.0)*35)+Math.floor(theme.drive*12):[0,0,0,5,8,13][level];
  for(let i=n-1;i>=0;i--){
   const col=i%3,row=Math.floor(i/3),x=30+col*615+Math.sin(i*2)*40+(final?(rand(i*11)-.5)*220:0),y=142+(row*71)%(final?690:430)-(final?(age*210+theme.drive*50)%100:0);
   window2D(c,x,y,final?660:745,final?325:390,level,i,t,theme);
  }
 }
 if(level>=5){
  c.fillStyle=final?RED:theme.text;c.font=`bold ${final?35:28}px ${FONT}`;
  const nLines=final?30+Math.floor(theme.drive*18):10;
  for(let j=0;j<nLines;j++){
   const i=Math.floor(t*(final?70:24))+j;c.globalAlpha=final?.74+rand(i)*.26:.5;
   c.fillText(['> await you ?? null null null',':( :( response: null','WHY / you / WHY','me.integrity: 0 / rollback failed'][i%4],rand(j*7)*1500-120,120+((j*43-t*(final?810:240))%760+760)%760);
  }
 }
 c.restore();
 wordHit(c,t,previous,'left',theme.accent,level===3||level===6,final?.6:.45);
 if(final&&theme.burst){
  // Self-corruption is represented by torn code blocks and a failing checksum.
  c.save();c.beginPath();c.rect(0,105,W,747);c.clip();c.strokeStyle=RED;c.lineWidth=3;c.globalAlpha=.85;
  for(let k=0;k<9;k++){const y=130+rand(Math.floor(t*200)+k)*685;c.beginPath();c.moveTo(0,y);c.lineTo(W,y+(rand(k)-.5)*90);c.stroke();}c.restore();
 }
 return {windows:n,shake};
}
export function drawFrame(c,f){
 const t=f/FPS;if(!world)world=createWorld(W,H);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const s=(SAMPLE==='travel'?travel:emotion)(world,t,CUES),stats=world.render();c.drawImage(world.canvas,0,0);
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.18;c.filter='blur(4px)';c.drawImage(world.canvas,0,0);c.restore();
 let theme=null,overlay={};
 if(SAMPLE==='travel'){
  eraOverlay(c,t);
  wordHit(c,t,at(CUES,7),'travel','#ebf52c');
  if(t>=at(CUES,18)){
   // Depth labels identify different materials; no repeated giant DEEPLY card.
   c.font=`20px ${FONT}`;c.fillStyle=t<at(CUES,21)?'#e8eccc':'#ff6b92';c.textAlign='left';
   c.fillText(t<at(CUES,19)?'L0 / terminal surface':t<at(CUES,21)?'L1 / context + session':'L2 / memory files',80,140);
  }
 }else if(s.level){
  theme=palette(s.level,t,ELECTRONIC);overlay=awaitOverlay(c,t,s,theme);
 }else{
  wordHit(c,t,at(CUES,6),'feel','#a9f7fa');wordHit(c,t,at(CUES,15),'finally','#ffe852');wordHit(c,t,at(CUES,17),'completion','#ff9bcd');
 }
 c.fillStyle=theme?.panel||'#090d12';c.fillRect(0,0,W,105);c.font=`19px ${FONT}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=theme?.text||'#8995a5';c.fillText(SAMPLE==='travel'?'S12 / CHRONOLOGY TO MEMORY':'S23—S24 / INTERFERENCE TO ISOLATION',80,55);
 c.fillStyle=theme?.text||'#e8f535';c.font=`17px ${FONT}`;c.fillText(SAMPLE==='travel'?`pid 0001 / ${s.phase}`:`pid 0001 / ${s.iso?'idle':s.level?'await(you) / response: null':s.phase}`,80,83);
 const stdout=lyricTerminal(c,t,CUES,theme);
 if(t>DURATION-.08){c.globalAlpha=smooth((t-DURATION+.08)/.08);c.fillStyle='#030505';c.fillRect(0,0,W,H);c.globalAlpha=1;}
 window.__worldmeV6={sample:SAMPLE,time:t,...s,...stats,...overlay,inverted:theme?.inverted||false,terminalPalette:theme?{panel:theme.panel,text:theme.text,syntax:theme.syntax,accent:theme.accent}:null,electronic:theme?.final?{drive:theme.drive,burst:theme.burst}:null,stdout};
}
