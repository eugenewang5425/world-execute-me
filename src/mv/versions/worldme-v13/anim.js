import {frameCanvas,renderScale} from '../../../render-resolution.js';
import {SAMPLE,STUDY,CUES,W,H,FPS} from './timeline.js';
import {WHITE,CYAN,GOLD,FONT,text,renderer,audio} from './common.js';
import {typedLine} from '../worldme-v4/terminal.js';
import {opening} from './opening.js';
import {geometry,training} from './geometry.js';
import {executions} from './execution.js';
import {love} from './love.js';
import {applyEffects} from './effects.js';
let canvas;
function subtitles(c,t){let cue=CUES.lines.find(l=>t>=l.start&&t<l.end);if(!cue)return {rows:0,cursorX:null};let s=typedLine(CUES,cue,t),prefix='PS C:\\world\\me> ';c.save();c.font=`33px ${FONT}`;let pw=c.measureText(prefix).width,x=84+pw+c.measureText(s).width;text(c,prefix,80,1008,33,CYAN,'left',5);text(c,s,80+pw,1008,33,WHITE,'left',6);c.fillStyle=GOLD;c.fillRect(x,980,14,32);c.restore();return {rows:1,text:s,cursorX:x};}
export function drawFrame(output,f){
 canvas??=frameCanvas(W,H);const c=canvas.getContext('2d'),t=STUDY.start+f/FPS;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#030609';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,941);c.clip();
 const state=({opening,geometry,training,execution:executions,love}[SAMPLE])(c,t);c.restore();const stdout=subtitles(c,t);
 if(state.holdInversion||state.extraInversion){c.save();c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(0,0,W,H);c.restore();}
 output.setTransform(1,0,0,1,0,0);output.globalAlpha=1;output.globalCompositeOperation='source-over';output.fillStyle='#030609';output.fillRect(0,0,W,H);const effects=applyEffects(output,canvas,Math.round(t*FPS));
 window.__worldmeV13={study:SAMPLE,time:t,...state,renderer:renderer(),stdout,effects,audio:audio(t)};
}
