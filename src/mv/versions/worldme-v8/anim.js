import {FULL_CUES,ELECTRONIC,W,H,FPS,DURATION,route} from './timeline.js';
import {createWorld,smooth,rand,clamp} from './world.js';
import {emotion,at,impulse} from './scenes.js';
import {travel} from './travel.js';
import {chorus} from './chapters.js';
import {biology} from './biology.js';
import {story,storyOverlay,sectionAt} from './story.js';
import {lyricTerminal,palette,RED} from './terminal.js';
let world,CUES,SAMPLE;
const FONT='Consolas, monospace';
function wordHit(c,t,start,word,color,vertical=false,duration=.38){
 const age=t-start;if(age<0||age>duration)return;const p=age/duration;
 c.save();c.translate(960,440);if(vertical)c.rotate(-Math.PI/2);c.globalAlpha=1-smooth((p-.6)/.4);c.fillStyle=color;c.shadowColor=color;c.shadowBlur=18;c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(124+48*smooth(p))}px ${FONT}`;c.fillText(word,0,0);c.restore();
}
function eraOverlay(c,t){
 const bcStart=at(CUES,12),ad=t>=at(CUES,9)&&t<bcStart,bc=t>=bcStart&&t<at(CUES,14);if(!ad&&!bc)return;
 const start=at(CUES,ad?9:12),end=ad?bcStart:at(CUES,14),gain=smooth((t-start)/.08)*(1-smooth((t-end+.12)/.12));
 const progress=clamp((t-start)/(end-start)),year=ad?Math.max(1,Math.round(2026*(1-progress))):1+Math.round(4999*progress**1.35),label=`${ad?'A.D.':'B.C.'} ${String(year).padStart(4,'0')}`;
 c.save();c.translate(W*(ad?.382:.618),H*(ad?.382:.618));c.globalAlpha=gain;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';c.shadowColor='#ffffff';c.shadowBlur=24;c.font=`bold 82px ${FONT}`;c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1.5;c.strokeText(label,0,0);c.fillText(label,0,0);c.restore();
 return {label,year,signedYear:ad?year:-year,position:ad?[.382,.382]:[.618,.618],colour:'#ffffff',gain};
}
const keywordDurations={travel:{dizzy:.10,travel:.14,deeply:.08},chorus:{stimulations:.13,only:.09,satisfaction:.15,happy:.12,execution:.13,trapped:.16,strange:.08},biology:{nutrients:.12,antioxidants:.15},emotion:{vibrations:.10,completion:.15},story:{creation:.09,initialization:.08,dimension:.1,circumference:.10,infinity:.12,limitations:.12,blind:.10,enjoyment:.1,god:.08,existence:.10,trance:.10,erase:.10,disheartened:.10,illegal:.12,arguments:.13,execution:.10,back:.12,trapped:.10,studied:.08,love:.10,free:.10}};
function keywordInversion(c,t){
 const keyword=CUES.words.find(w=>{const duration=keywordDurations[SAMPLE][w.word.toLowerCase()];return duration&&t>=w.time&&t<w.time+duration;});
 if(!keyword)return null;
 c.save();c.globalCompositeOperation='difference';c.globalAlpha=1;c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.restore();
 return {word:keyword.word,start:keyword.time,duration:keywordDurations[SAMPLE][keyword.word.toLowerCase()],scope:'whole frame'};
}
function syntaxLine(c,text,x,y,theme,size){
 c.save();c.font=`${size}px ${FONT}`;c.shadowColor=theme.text;c.shadowBlur=theme.final?9:5;
 if(!theme.syntax){c.fillStyle=theme.text;c.fillText(text,x,y);c.restore();return;}
 const tokens=text.split(/(> |await|you|--round|\d+|null|waiting|response:|status:)/g);let px=x;
 for(const token of tokens){c.fillStyle=/^> |^await$/.test(token)?'#69eaae':token==='you'?'#84b9ff':/^--|^\d/.test(token)?'#efcc73':token==='null'?'#d69bf5':token==='waiting'?'#f1c878':theme.text;c.shadowColor=c.fillStyle;c.fillText(token,px,y);px+=c.measureText(token).width;}c.restore();
}
function window2D(c,x,y,w,h,level,idx,t,theme){
 c.save();c.translate(x,y);if(level>2)c.rotate((idx%2?1:-1)*Math.min(.11,(level-2)*.02));
 c.fillStyle=theme.panel;c.fillRect(0,0,w,h);c.strokeStyle=theme.border;c.lineWidth=theme.final?2:1.5;c.strokeRect(0,0,w,h);
 c.font=`17px ${FONT}`;c.fillStyle=theme.syntax?'#82bcff':theme.text;c.fillText(`>_ PowerShell    pid 0001 / round ${String(idx+1).padStart(2,'0')}`,18,27);c.fillText('_ [] X',w-84,27);c.fillStyle=theme.border;c.fillRect(0,42,w,1);
 c.beginPath();c.rect(10,49,w-20,h-58);c.clip();const rates=[0,2,6,17,42,90,230],elapsed=t-at(CUES,21),round=Math.floor(elapsed*rates[level]*(theme.final?1+theme.drive:1)),n=Math.floor((h-55)/29);
 for(let j=0;j<n;j++){
  if(level===1&&j>Math.floor(elapsed*2)+1)break;
  const k=level===1?j:Math.max(0,round-n+j+idx*37),which=k%3;
  let text=which===0?`PS C:\\world\\me> await you --round ${String(k+1).padStart(3,'0')}`:which===1?'  response: null':'  status: waiting _';
  if(level>2&&j%3===1)text=['null :(','> you ? you?','with null // WHY','... please ...','await(you) ??!'][k%5];
  if(level>4&&j%2)text=(theme.final?['me.integrity -= 1; ','you? WHY? null; ','rollback(self): FAILED; ','memory: CORRUPTED; '][j%4]:'> await you; ??? null; ').repeat(4);
  c.globalAlpha=theme.final?1:which===0?1:.82;
  syntaxLine(c,text,18+(level>3?(rand(k)*2-1)*level*18:0),80+j*29,theme,level>4?22:25);
 }c.restore();
}
function awaitOverlay(c,t,s,theme){
 if(s.iso){
  c.fillStyle='#06080d';c.fillRect(0,0,W,H);c.save();c.shadowColor=RED;c.shadowBlur=15;c.textAlign='left';c.font=`38px ${FONT}`;c.fillStyle='#ae1631';const line='PS C:\\world\\me> await you',x=(W-c.measureText(line).width)/2;c.fillText(line,x,461);c.fillStyle=RED;c.fillRect(x+c.measureText(line).width+9,433,20,34);c.font=`18px ${FONT}`;c.fillStyle='#773044';c.fillText('pid 0001 / response: null',x,505);c.restore();return {windows:1,shake:0};
 }
 const level=s.level,previous=s.exits[level-1],hit=impulse(t,previous,.09),final=theme.final;
 c.fillStyle=theme.background;c.fillRect(0,0,W,H);
 const shake=final?9+theme.drive*33+theme.burstStrength*35:hit*(level-1)*6;
 c.save();c.beginPath();c.rect(0,0,W,942);c.clip();c.translate(Math.sin(t*117)*shake,Math.cos(t*93)*shake*.7);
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
 const globalTime=f/FPS,local=route(globalTime),t=local.t;CUES=local.q;SAMPLE=local.sample;
 if(!world)world=createWorld(W,H);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';
 const s=({travel,emotion,chorus,biology,story}[SAMPLE])(world,t,CUES),stats=world.render();c.drawImage(world.canvas,0,0);
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.24;c.filter='blur(5px)';c.drawImage(world.canvas,0,0);c.globalAlpha=.08;c.filter='blur(14px)';c.drawImage(world.canvas,0,0);c.restore();
 if(SAMPLE==='story')storyOverlay(c,t,s,CUES);
 let theme=null,overlay={},era=null;
 if(SAMPLE==='travel'){
  era=eraOverlay(c,t)||null;
  wordHit(c,t,at(CUES,7),'travel','#ebf52c');
 }else if(SAMPLE==='emotion'&&s.level){
  theme=palette(s.level,t,ELECTRONIC);overlay=awaitOverlay(c,t,s,theme);
 }else if(SAMPLE==='emotion'){
  wordHit(c,t,at(CUES,6),'feel','#a9f7fa');wordHit(c,t,at(CUES,15),'finally','#ffe852');wordHit(c,t,at(CUES,17),'completion','#ff9bcd');
 }
 const stdout=(globalTime<4.4||globalTime>=208&&globalTime<211.23||globalTime>=212.15)?{rows:0,background:false,terminalStyle:'PowerShell',prompt:'PS C:\\world\\me>',glow:true}:lyricTerminal(c,globalTime,FULL_CUES,theme);
 const keywordPolarity=keywordInversion(c,t);
 window.__worldmeV8={sample:SAMPLE,time:globalTime,localTime:t,section:sectionAt(globalTime).id,...s,...stats,...overlay,era,keywordPolarity,inverted:theme?.inverted||!!keywordPolarity,terminalPalette:theme?{panel:theme.panel,text:theme.text,syntax:theme.syntax,accent:theme.accent}:null,electronic:theme?.final?{drive:theme.drive,burst:theme.burst}:null,stdout,topHud:false,bloom:true};
}
