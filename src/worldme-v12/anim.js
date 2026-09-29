import {SAMPLE,STUDY,CUES,W,H,FPS} from './timeline.js';
import {WHITE,CYAN,GOLD,FONT,text,renderer,audio} from './common.js';
import {typedLine} from '../worldme-v4/terminal.js';
import {opening} from './opening.js';
import {damagedBoundary} from './boundary.js';
import {ending} from './ending.js';
function subs(c,t){const cue=CUES.lines.find(l=>t>=l.start&&t<l.end);if(!cue)return {rows:0,text:'',cursorX:null};let s=typedLine(CUES,cue,t),prefix='PS C:\\world\\me> ';c.save();c.font=`33px ${FONT}`;let pw=c.measureText(prefix).width,x=84+pw+c.measureText(s).width;text(c,prefix,80,1008,33,CYAN,'left',5);text(c,s,80+pw,1008,33,WHITE,'left',6);c.fillStyle=GOLD;c.fillRect(x,980,14,32);c.restore();return {rows:1,text:s,cursorX:x};}
export function drawFrame(c,f){const t=STUDY.start+f/FPS;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#030609';c.fillRect(0,0,W,H);c.save();if(SAMPLE!=='ending'||t<211.3166667){c.beginPath();c.rect(0,0,W,941);c.clip();}const s=SAMPLE==='opening'?opening(c,t):SAMPLE==='boundary'?damagedBoundary(c,t):ending(c,t);c.restore();const stdout=subs(c,t);window.__worldmeV12={study:SAMPLE,time:t,...s,renderer:renderer(),stdout,audio:audio(t)};}
