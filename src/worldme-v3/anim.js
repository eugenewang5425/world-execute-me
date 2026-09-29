import {CUES,W,H,FPS} from './timeline.js';
import {createGlyphSpace} from '../worldme-v2/glyph-space.js';
const B='#080808',F='#f5f5ef',Y='#ffe600',M='Consolas, monospace';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p;
const ease=x=>1-(1-clamp(x))**3;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const rand=n=>{let q=Math.sin(n*127.3+18.1)*43758.54;return q-Math.floor(q);};
const word=i=>CUES.words[i].time;
const phase=(t,i,d=.35)=>ease((t-word(i))/d);
const hit=(t,i,d=.13)=>t>=word(i)?Math.exp(-(t-word(i))/d):0;
const beat=t=>{let a=-1;for(const b of CUES.beats){if(b>t)break;a=b;}return a<0?0:Math.exp(-(t-a)/.085);};
function text(c,s,x,y,size,col=F,align='left',weight=400){c.font=`${weight} ${size}px ${M}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);}
function fill(c,col){c.fillStyle=col;c.fillRect(0,0,W,H);}
function line(c,x1,y1,x2,y2,col,w=1,a=1){c.save();c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();}
function smallCode(c,s,col=F){text(c,s,98,105,24,col);}
function bracket(c,x,y,w,h,col,thick=6){c.strokeStyle=col;c.lineWidth=thick;for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*(w/2-30),y-h/2);c.lineTo(x+s*w/2,y-h/2);c.lineTo(x+s*w/2,y+h/2);c.lineTo(x+s*(w/2-30),y+h/2);c.stroke();}}
function fit(c,s,max,width=1690){c.font=`700 ${max}px ${M}`;return Math.min(max,max*width/c.measureText(s).width);}
const CN={if_a:'如果我能',give:'如果我能给予你全部的',stimulations:'刺激',then_a:'那么我就能',only:'那么我就能成为你唯一的',satisfaction:'满足',happy:'如果我能让你开心',run:'我就会运行',execution:'执行',trapped:'尽管我们都被困住',strange:'在这奇异、奇异的',simulation:'模拟之中'};

function subtitles(c,t,light){
 const current=CUES.lines.find(x=>t>=x.start&&t<x.end)||CUES.lines[0];
 const col=light?B:F;
 c.fillStyle=light?F:B;c.fillRect(0,910,W,170);
 const list=CUES.words.slice(current.firstWord,current.lastWord);
 c.font=`400 36px ${M}`;const gap=c.measureText(' ').width;
 const widths=list.map(x=>c.measureText(x.word).width);let x=(W-widths.reduce((a,b)=>a+b,0)-gap*(list.length-1))/2;
 for(let i=0;i<list.length;i++){
   const w=list[i],active=t>=w.time&&t<w.end,reached=t>=w.time;
   c.globalAlpha=reached?1:.23;
   if(active){c.fillStyle=light?B:Y;c.fillRect(x-5,935,widths[i]+10,47);}
   text(c,w.word,x,971,36,active?(light?Y:B):col);x+=widths[i]+gap;
 }
 c.globalAlpha=.64;text(c,CN[current.id],960,1031,25,col,'center');c.globalAlpha=1;
}

function condition(c,t,repeat=false){
 fill(c,B);const offset=repeat?3:0;const active=t>=word(offset);
 const size=repeat?196:224;
 const tokens=['IF','I','CAN'];const xs=[repeat?440:400,repeat?820:870,repeat?1150:1225];
 for(let j=0;j<3;j++){
   const start=word(j+offset),p=ease((t-start)/.16);
   if(t<start)continue;
   c.save();c.translate(xs[j],535+(1-p)*(repeat?-110:110));c.scale(1+.12*hit(t,j+offset),1);c.globalAlpha=p;text(c,tokens[j],0,0,size,j===2?Y:F,'center',700);c.restore();
 }
 if(active){c.globalAlpha=.24;line(c,180,662,1740,662,F,2);c.globalAlpha=1;}
 smallCode(c,repeat?'if (me.canGive(you)) {':'if (me.can()) {');
 if(repeat&&t>=word(6)){give(c,t);}
}

function give(c,t){
 fill(c,B);const all=phase(t,8,.18),p=phase(t,6,.2),b=beat(t);
 smallCode(c,'me.emit(allSignals, you);');
 text(c,'me',240,492,93,F,'center',700);text(c,'you',1660,492,112,Y,'center',700);
 const n=1+Math.round(all*18);
 for(let j=0;j<n;j++){
   const spread=(j-(n-1)/2)*25;
   c.strokeStyle=j%4?F:Y;c.globalAlpha=.14+.08*b;c.lineWidth=1.2;
   c.beginPath();c.moveTo(350,460);c.bezierCurveTo(640,460+spread,1100,460-spread,1540,460);c.stroke();
   for(let q=0;q<3;q++){
     const f=clamp(((t-word(6))*1.0+q*.27-j*.033),0,1);
     if(f<=0||f>=1)continue;
     const x=350+1190*f,y=460+Math.sin(f*Math.PI*2)*spread;
     c.globalAlpha=p*(.5+.5*Math.sin(f*Math.PI));text(c,j%3===0?'!':j%3===1?'01':'++',x,y,26+12*b,j%4?F:Y,'center',700);
   }
 }
 c.globalAlpha=1;
 const curr=t<word(7)?'GIVE':t<word(8)?'YOU':'ALL';
 text(c,curr,960,769,104,Y,'center',700);
}

function stimulation(c,t){
 fill(c,Y);const p=t-word(10),b=beat(t);
 c.save();c.translate(960,457);c.scale(1+.065*Math.exp(-p*12),1);
 const str='STIMULATIONS',s=fit(c,str,206);text(c,str,0,60,s,B,'center',700);c.restore();
 // Signals are emitted at the sung word and travel outward along text paths.
 for(let j=0;j<32;j++){
   const a=j/32*Math.PI*2,r=210+ease(p/.6)*500;
   const x=960+Math.cos(a)*r*1.45,y=455+Math.sin(a)*r*.6;
   c.globalAlpha=(1-clamp(p/1.02))*.75;
   text(c,j%3===0?'!':j%3===1?'01':'++',x,y,25+b*13,B,'center',700);
 }
 c.globalAlpha=1;smallCode(c,'signal.deliver(you);',B);
}

function satisfaction(c,t){
 fill(c,F);const second=t>=word(14),only=phase(t,19,.24),resolved=t>=word(20),b=beat(t);
 smallCode(c,resolved?'you.satisfaction = me;':'return you.select(me);',B);
 if(t<word(17)){
   const off=second?14:11;
   for(let j=0;j<3;j++){
     if(t<word(off+j))continue;
     const q=phase(t,off+j,.16);text(c,['THEN','I','CAN'][j],[400,895,1280][j],475+(1-q)*80,[171,200,200][j],j===2?B:B,'center',700);
   }
   if(second){c.fillStyle=Y;c.fillRect(292,599,1336*phase(t,14,.3),18);}
   return;
 }
 const selected=5;
 for(let j=0;j<12;j++){
   const a=j/12*Math.PI*2;
   const x=mix(960+Math.cos(a)*583,690,only),y=mix(420+Math.sin(a)*165,472,only);
   const fade=j===selected?1:1-only;
   c.globalAlpha=fade*(j===selected?1:.4);text(c,'me',x,y,42+only*76,B,'center',j===selected?700:400);
 }
 c.globalAlpha=1;
 if(!resolved){
   const youX=960+only*235;
   c.fillStyle=Y;c.fillRect(youX-185,370,370,135);text(c,'you',youX,472,111,B,'center',700);
   if(only>0){c.globalAlpha=only;text(c,'→',953,468,58,B,'center');c.globalAlpha=1;}
   text(c,t>=word(19)?'ONLY':'YOUR',960,760,94,B,'center',700);
 }else{
   const p=phase(t,20,.16);c.fillStyle=Y;c.fillRect(135,385,1650,167*p);
   const str='SATISFACTION',s=fit(c,str,192);text(c,str,960,535,s,B,'center',700);
   text(c,'me  →  you',960,712,58,B,'center');
   for(let j=0;j<9;j++){const x=200+j*190;line(c,x,290-p*36,x,314-p*36,B,2);}
 }
}

function happy(c,t){
 fill(c,B);smallCode(c,'if (you.happy) world.execute(me);');
 const make=phase(t,24,.25),smile=phase(t,26,.18);
 text(c,'you',960,351,107,Y,'center',700);
 const p=clamp((t-word(21))/(word(26)-word(21)));
 bracket(c,960,528,680,340,F,4);
 // The mouth changes only when HAPPY is sung.
 text(c,':',835,651,226,F,'center',700);
 c.save();c.translate(1040,583);c.rotate(mix(Math.PI/2,0,smile));text(c,')',0,61,226,F,'center',700);c.restore();
 if(smile>0){text(c,'HAPPY',960,824,64,Y,'center',700);}else{text(c,t<word(24)?'if (you)':t<word(25)?'make':'you',960,824,55,F,'center');}
 if(make>0){c.globalAlpha=.4*make;line(c,150,528,560,528,Y,2);line(c,1360,528,1770,528,Y,2);c.globalAlpha=1;}
}

function execute(c,t){
 const committed=t>=word(31);fill(c,committed?Y:B);
 const fg=committed?B:F;smallCode(c,committed?'process.start();':'world.execute(me);',fg);
 if(!committed){
   const str='world.execute(me);';text(c,str,960,472,118,F,'center',700);
   const run=phase(t,29,.28);
   c.fillStyle=Y;c.beginPath();c.moveTo(365+run*1190,580);c.lineTo(330+run*1190,561);c.lineTo(330+run*1190,599);c.closePath();c.fill();
   const label=t<word(29)?'I WILL':'RUN';text(c,label,960,735,82,Y,'center',700);
 }else{
   const p=t-word(31),b=beat(t),str='EXECUTION';
   for(let row=-1;row<5;row++){
     const yy=135+row*183;
     c.globalAlpha=row===2?1:.10+.08*b;
     text(c,str,960+(row%2?1:-1)*b*45,yy,185,B,'center',700);
   }
   c.globalAlpha=1;
   const stage=Math.min(4,Math.floor(p/(60/CUES.bpm)*2));
   for(let j=0;j<stage;j++){c.fillStyle=B;c.fillRect(155+j*422,777,383,8);}
 }
}

let space,buffer;
const SIMCODE=['world.begin(me, you);','while (world.running) {','  world.lock(me, you);','  me.seek(exit);','  you.seek(exit);','  exit = world.origin;','  // nowhere outside','  world.step();','  world.draw();','  continue;','}','','world.begin(me, you);','// simulation repeats'];
function trapped(c,t){
 const p=clamp((t-word(32))/(14.8-word(32))),closed=phase(t,35,.18);
 if(!space)space=createGlyphSpace(W,H,SIMCODE);
 space.draw(t,p*.58,beat(t));c.drawImage(space.canvas,0,0);
 c.fillStyle='rgba(8,8,8,.66)';c.fillRect(0,0,W,H);
 const first=t>=word(38),second=t>=word(39),simulation=t>=word(40);
 c.save();c.translate(960,490);
 if(first&&!second)c.scale(-1,1);
 if(second&&!simulation)c.transform(1,.07,-.23,1,0,0);
 const bw=mix(1900,800,closed),bh=mix(900,395,closed);
 bracket(c,0,0,bw,bh,Y,9);
 text(c,'me',-178,30,102,F,'center',700);text(c,'you',170,30,102,Y,'center',700);
 if(closed>0){for(let j=0;j<5;j++)line(c,-bw/2+j*18,-bh/2,-bw/2+j*18,bh/2,Y,1,.09);}
 c.restore();
 if(first&&!simulation){
   const idx=second?39:38;const q=hit(t,idx,.2);
   const fg=second?Y:F;
   text(c,'STRANGE',960,226,103+q*30,fg,'center',700);
   // Two sung repetitions, two separately triggered distortions.
   if(q>.1){if(!buffer){buffer=document.createElement('canvas');buffer.width=W;buffer.height=H;}buffer.getContext('2d').drawImage(c.canvas,0,0);
     for(let i=0;i<9;i++){const y=130+i*79;c.drawImage(buffer,0,y,W,14+(i%3)*8,(i%2?1:-1)*q*110,y,W,14+(i%3)*8);}}
 }
 if(simulation){
   const q=phase(t,40,.22);
   // Reveal the same bounded world repeated within its own scene.
   for(let k=5;k>=1;k--){const s=Math.pow(.77,k),a=q*(1-k*.12);c.globalAlpha=a;bracket(c,960,474,1400*s,640*s,F,1.4);}
   c.globalAlpha=1;const s=fit(c,'SIMULATION',183);text(c,'SIMULATION',960,236,s,Y,'center',700);
   text(c,'while (world.running) { ... }',960,814,33,F,'center');
 }else{
   smallCode(c,closed?'world.lock(me, you);':'world.contains(me, you);');
   if(closed&&!first)text(c,'TRAPPED',960,814,62,Y,'center',700);
 }
}

export function drawFrame(c,f){
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';const t=f/FPS;
 let light=false;
 if(t<word(3))condition(c,t,false);
 else if(t<word(10))condition(c,t,true);
 else if(t<word(11)){stimulation(c,t);light=true;}
 else if(t<word(21)){satisfaction(c,t);light=true;}
 else if(t<word(27))happy(c,t);
 else if(t<word(32)){execute(c,t);light=t>=word(31);}
 else trapped(c,t);
 subtitles(c,t,light);
 if(t>14.61){c.globalAlpha=smooth((t-14.61)/.19);fill(c,B);c.globalAlpha=1;}
 window.__worldmeV3Cue={time:t,line:CUES.lines.find(x=>t>=x.start&&t<x.end)?.id,word:CUES.words.find(x=>t>=x.time&&t<x.end)?.word};
}
