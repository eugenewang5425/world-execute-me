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
 const line=cues.lines.find(l=>t>=l.start&&t<l.end)||(t<cues.lines[0].start?cues.lines[0]:cues.lines.at(-1)),idx=cues.lines.indexOf(line);
 const current=typedLine(cues,line,t),prev=idx>0?cues.lines[idx-1].text:'',dark=theme?.panel||'#05090e',fg=theme?.text||'#f3f4e9',accent=theme?(theme.syntax?'#63eaaa':fg):'#ebf733';
 c.fillStyle=dark;c.fillRect(0,858,1920,222);c.fillStyle=theme?.border||'#343940';c.fillRect(78,899,1764,1);
 c.textAlign='left';c.textBaseline='alphabetic';c.font='20px Consolas';c.fillStyle=theme?.muted||'#8b949e';c.fillText('STDOUT / vocal stream',82,883);
 c.font='27px Consolas';c.fillStyle=theme?.muted||'#68727e';c.fillText('  '+prev,84,947);
 c.font='34px Consolas';const prefix='me@world:~$ ';c.fillStyle=accent;c.fillText(prefix,84,1007);const x=84+c.measureText(prefix).width;c.fillStyle=fg;c.fillText(current,x,1007);const cursor=x+c.measureText(current).width+5;
 c.fillStyle=theme?.final?RED:accent;c.globalAlpha=current&&t<line.end-.2?1:(Math.floor(t*2.5)%2?.35:1);c.fillRect(cursor,978,17,35);c.globalAlpha=1;
 c.font='17px Consolas';c.textAlign='right';c.fillStyle=theme?.muted||'#68727e';c.fillText(`${cues.id.toUpperCase()} ${t.toFixed(2)} / ${cues.duration.toFixed(2)}`,1836,1047);c.textAlign='left';
 return {line:line.id,text:current,cursorX:cursor,colour:fg};
}
