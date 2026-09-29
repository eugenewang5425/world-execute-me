import {clamp} from './world.js';
const FONT='Consolas, monospace';
export function typedLine(cues,line,t){
 if(!line||t<line.start)return '';
 let out='';
 for(let i=line.firstWord;i<line.lastWord;i++){
  const w=cues.words[i];if(t<w.time)break;
  const duration=Math.min(.19,Math.max(.035,(w.end-w.time)*.48));
  const chars=Math.min(w.word.length,Math.floor(clamp((t-w.time)/duration)*w.word.length)+1);
  out+=(out?' ':'')+w.word.slice(0,chars);
 }
 return out;
}
export function terminal(c,t,cues,accent='#ffe02b'){
 const line=cues.lines.find(l=>t>=l.start&&t<l.end)|| (t<cues.lines[0].start?cues.lines[0]:cues.lines.at(-1));
 const idx=cues.lines.indexOf(line),current=typedLine(cues,line,t),prev=idx>0?cues.lines[idx-1].text:'';
 const g=c.createLinearGradient(0,840,0,960);g.addColorStop(0,'rgba(3,5,5,0)');g.addColorStop(1,'rgba(3,5,5,.97)');c.fillStyle=g;c.fillRect(0,840,1920,240);
 c.fillStyle='#202723';c.fillRect(78,901,1764,1);
 c.textBaseline='alphabetic';c.textAlign='left';c.font=`22px ${FONT}`;c.fillStyle='#778077';c.fillText('STDOUT  /  vocal stream',82,886);
 c.font=`27px ${FONT}`;c.fillStyle='#58625b';c.fillText('  '+prev,84,948);
 c.font=`34px ${FONT}`;const prefix='me@world:~$ ';c.fillStyle=accent;c.fillText(prefix,84,1007);
 const x=84+c.measureText(prefix).width;c.fillStyle='#f0f3e8';c.fillText(current,x,1007);
 const cursor=x+c.measureText(current).width+5;
 c.fillStyle=accent;c.globalAlpha=current&&t<line.end-.2?1:(Math.floor(t*2.5)%2?.3:1);c.fillRect(cursor,978,17,35);c.globalAlpha=1;
 c.font=`17px ${FONT}`;c.fillStyle='#566058';c.textAlign='right';c.fillText(`${cues.id.toUpperCase()}   ${t.toFixed(2)} / ${cues.duration.toFixed(2)}`,1836,1047);c.textAlign='left';
 return {line:line.id,text:current,cursorX:cursor};
}
