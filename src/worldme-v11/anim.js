import {SAMPLE,STUDY,CUES,W,H,FPS} from './timeline.js';
import {WHITE,CYAN,GOLD,FONT,text,renderer,audio} from './common.js';
import {typedLine} from '../worldme-v4/terminal.js';
import {opening} from './opening.js';
import {geometry} from './geometry.js';
import {sensation,lifeRoles,learning} from './life.js';
import {challenge,iterations,falling,sandbox} from './crisis.js';
import {executions,layered} from './execution.js';
function subs(c,t,paper){let line=CUES.lines.find(l=>t>=l.start&&t<l.end),s=line?typedLine(CUES,line,t):'',prefix='PS C:\\world\\me> ';c.save();c.font=`33px ${FONT}`;let pw=c.measureText(prefix).width;const x=84+pw+c.measureText(s).width;text(c,prefix,80,1008,33,paper?'#245369':CYAN,'left',paper?0:5);text(c,s,80+pw,1008,33,paper?'#11171c':WHITE,'left',paper?0:6);c.fillStyle=paper?'#812444':GOLD;c.fillRect(x,980,14,32);c.restore();return {rows:1,text:s,cursorX:x};}
export function drawFrame(c,f){const t=STUDY.start+f/FPS;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#030609';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,941);c.clip();
 let s;if(SAMPLE==='opening')s=opening(c,t);else if(SAMPLE==='geometry')s=geometry(c,t);else if(SAMPLE==='sensation')s=sensation(c,t);else if(SAMPLE==='roles')s=lifeRoles(c,t);else if(SAMPLE==='learning')s=learning(c,t);else s=t<138.4?challenge(c,t):t<142.5?iterations(c,t):t<145.2?falling(c,t):t<152.9?sandbox(c,t):t<167?executions(c,t):layered(c,t);
 c.restore();const keys={simulation:.08,dimension:.08,stimulations:.1,gender:.065,trance:.075,illegal:.08,love:.1};let hit=CUES.words.find(w=>keys[w.word.toLowerCase()]&&t>=w.time&&t<w.time+keys[w.word.toLowerCase()]);const invert=Boolean(s.extraInversion)||Boolean(hit);if(invert){c.save();c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore();}
 const stdout=subs(c,t,invert);window.__worldmeV11={study:SAMPLE,time:t,...s,renderer:renderer()||window.__worldmeV8?.renderer||'2D intro',stdout,keywordInversion:hit?.word??null,audio:audio(t)};
}
