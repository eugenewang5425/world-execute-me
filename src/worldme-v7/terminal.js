import {typedLine} from '../worldme-v4/terminal.js';
export const BLUE='#3986ff',YELLOW='#ffe619',RED='#ff0927';
export function electroAt(t,data){
 const pos=t*data.rate,j=Math.floor(pos),a=data.frames[j]||data.frames.at(-1),b=data.frames[j+1]||a,p=pos-j;
 const burst=data.bursts.find(x=>t>=x.time&&t<x.time+x.width);
 return {drive:a.drive+(b.drive-a.drive)*p,attack:a.attack+(b.attack-a.attack)*p,burst:!!burst,burstStrength:burst?.strength||0};
}
export function palette(level,t,electronic){
 const electronicState=electroAt(t,electronic),final=level===6;
 const inverted=final?electronicState.burst:level===2||level===4;
 const lightTerminal=inverted;
 return {level,final,inverted,syntax:level<=1,accent:level<3?BLUE:level<5?YELLOW:RED,
  background:lightTerminal?'#08090c':'#eeeee7',panel:lightTerminal?'#f1f1e9':'#080c13',
  text:final?RED:lightTerminal?'#090b10':'#f2f3ed',muted:final?RED:lightTerminal?'#43444a':'#979da5',
  border:final?RED:lightTerminal?'#181a22':'#ccd1d5',...electronicState};
}
export function lyricTerminal(c,t,cues,theme=null){
 const line=cues.lines.find(l=>t>=l.start&&t<l.end)||(t<cues.lines[0].start?cues.lines[0]:cues.lines.at(-1));
 const current=typedLine(cues,line,t),fg=theme?.final?RED:theme?(theme.inverted?'#f6f8ef':'#131b24'):'#f5fff0',accent=theme?.final?RED:theme?(theme.inverted?'#f6f8ef':'#131b24'):'#ebf733';
 c.save();c.textAlign='left';c.textBaseline='alphabetic';c.font='36px Consolas';c.lineWidth=2.2;c.lineJoin='round';c.strokeStyle=theme&&!theme.inverted?'rgba(255,255,255,.75)':'rgba(0,0,0,.85)';
 const prefix='PS C:\\world\\me> ',x=84+c.measureText(prefix).width;
 c.shadowColor=accent;c.shadowBlur=15;c.fillStyle=accent;c.strokeText(prefix,84,1007);c.fillText(prefix,84,1007);
 c.shadowColor=fg;c.fillStyle=fg;c.strokeText(current,x,1007);c.fillText(current,x,1007);
 const cursor=x+c.measureText(current).width+6;c.fillStyle=accent;c.globalAlpha=current&&t<line.end-.2?1:(Math.floor(t*2.5)%2?.35:1);c.fillRect(cursor,977,17,36);c.restore();
 return {line:line.id,text:current,prompt:prefix,terminalStyle:'PowerShell',cursorX:cursor,colour:fg,rows:1,background:false,glow:true};
}
