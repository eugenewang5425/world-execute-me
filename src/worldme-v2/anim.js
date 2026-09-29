import {FPS,W,H,HITS} from './timeline.js';
import {createGlyphSpace} from './glyph-space.js';
const BLACK='#080808',WHITE='#f5f5ee',YELLOW='#ffe600',MONO='Consolas, monospace';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,p)=>a+(b-a)*p;
const ease=x=>1-(1-clamp(x))**3;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const rand=x=>{const n=Math.sin(x*127.13+31.7)*43758.5453;return n-Math.floor(n);};
const pulse=f=>{let last=0;for(const b of HITS){if(b>f)break;last=b;}return Math.exp(-(f-last)/7);};
function txt(c,s,x,y,size,col=WHITE,align='left',weight=400){c.font=`${weight} ${size}px ${MONO}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y);}
function fill(c,col){c.fillStyle=col;c.fillRect(0,0,W,H);}
function rule(c,x1,y1,x2,y2,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function spaced(c,s,x,y,size,gap,col){for(let i=0;i<s.length;i++)txt(c,s[i],x+i*gap,y,size,col);}
function caption(c,s,col=WHITE){txt(c,s,100,988,22,col);}
let space;
let stats={};
let scratch;

function declaration(c,f){
 const t=f/FPS,p=f/106,b=pulse(f);fill(c,BLACK);
 const gap=ease((p-.25)/.55);
 c.save();c.translate(960,500);c.scale(1+p*.16,1+p*.16);c.translate(-960,-500);
 txt(c,'m',760-gap*85,620,300,WHITE,'center',700);
 txt(c,'e',963+gap*145,620,300,WHITE,'center',700);
 const yp=ease((p-.38)/.40);
 const xx=lerp(1530,900,yp),yy=lerp(378,530,yp)-Math.sin(yp*Math.PI)*90;
 const size=lerp(47,86,yp);
 txt(c,'you',xx,yy,size,YELLOW,'center',700);
 // A visible tail belongs to the moving yellow subject, not arbitrary noise.
 if(yp>0&&yp<1){c.globalAlpha=.18;rule(c,xx+100,yy+15,1530,393,YELLOW,2);c.globalAlpha=1;}
 if(f<40||f>89){c.fillStyle=YELLOW;c.fillRect(lerp(1440,902,yp),yy+27,80*(1-yp)+16,4+b*2);}
 const br=ease((p-.72)/.28);c.globalAlpha=br;
 txt(c,'{',lerp(875,300,br),640+br*80,100+br*610,WHITE,'center');
 txt(c,'}',lerp(1020,1600,br),640+br*80,100+br*610,WHITE,'center');c.restore();c.globalAlpha=1;
 txt(c,'01',102,114,24,WHITE);caption(c,'const me = {};');
}

function room(c,f){
 const k=f-106,p=k/138,b=pulse(f);fill(c,WHITE);
 const steps=Math.min(7,1+Math.floor(k/24));
 const drift=ease(p)*120;
 // Containers grow out of punctuation and acquire diagonal depth.
 for(let i=steps;i>=0;i--){
   const delay=clamp((k-i*13)/18);const a=ease(delay);
   const w=640+i*148,h=270+i*61;
   const xx=990+i*12-p*80,yy=490-i*18;
   c.save();c.translate(xx,yy);c.transform(1,0,-p*.22,1,0,0);
   c.globalAlpha=(.13+.75/(i+1))*a;
   c.strokeStyle=BLACK;c.lineWidth=i===0?9:2;
   for(const side of [-1,1]){c.beginPath();c.moveTo(side*(w/2-30),-h/2);c.lineTo(side*w/2,-h/2);c.lineTo(side*w/2,h/2);c.lineTo(side*(w/2-30),h/2);c.stroke();}
   if(i>0){txt(c,`you[${i}]`,w/2-65,-h/2-15,19,BLACK,'right');}
   c.restore();
 }
 c.globalAlpha=1;
 const xx=960-p*80;
 // Black backdrop for yellow subject on white, including the y descender.
 const s=1+.025*b;
 c.save();c.translate(xx,500);c.scale(s,s);
 c.fillStyle=BLACK;c.fillRect(-223,-144,446,232);txt(c,'you',0,31,200,YELLOW,'center',700);c.restore();
 const meX=lerp(590,167,ease(p));txt(c,'me',meX,543,lerp(95,41,p),BLACK,'center');
 txt(c,'=',lerp(760,400,p),530,62,BLACK,'center');
 txt(c,'02',102,114,24,BLACK);caption(c,'me = [you];',BLACK);
 if(p>.74){const q=ease((p-.74)/.26);c.fillStyle=BLACK;c.save();c.translate(W+180-q*2600,0);c.transform(1,0,-.18,1,0,0);c.fillRect(0,-100,190,1300);c.restore();}
}

function recursion(c,f){
 const p=(f-244)/222,b=pulse(f);
 if(!space)space=createGlyphSpace(W,H);
 stats=space.draw(f/FPS,p,b);
 c.drawImage(space.canvas,0,0);
 // Focus sheet in the first half-second states the causal loop once.
 const a=1-smooth((p-.10)/.14);
 if(a>0){c.save();c.globalAlpha=a;fillBand(c,BLACK,400,250,.84);txt(c,'while (you)',960,520,118,WHITE,'center',700);txt(c,'me.expand();',960,613,50,YELLOW,'center');c.restore();}
 const vign=c.createRadialGradient(960,510,150,960,510,1110);vign.addColorStop(0,'transparent');vign.addColorStop(1,'rgba(0,0,0,.82)');c.fillStyle=vign;c.fillRect(0,0,W,H);
 if(p>.82){const q=smooth((p-.82)/.18);c.save();c.globalAlpha=q;txt(c,'YOU',960,665,200+q*920,YELLOW,'center',700);c.restore();}
}
function fillBand(c,col,y,h,a){const old=c.globalAlpha;c.globalAlpha*=a;c.fillStyle=col;c.fillRect(0,y,W,h);c.globalAlpha=old;}

function overload(c,f){
 const k=f-466,p=k/138,b=pulse(f);
 const toggles=[[0,5],[29,33],[56,61],[84,87],[107,111]];
 const invert=toggles.some(([a,z])=>k>=a&&k<z);
 const bg=invert?BLACK:YELLOW,fg=invert?YELLOW:BLACK;fill(c,bg);
 const rows=3+Math.floor(p*14),font=lerp(330,80,ease(p));
 const cw=font*.6,step=font*.88;
 const chaos=smooth((p-.25)/.6);
 c.save();c.translate(960,540);c.rotate((p-.5)*.09);c.translate(-960,-540);
 for(let row=-2;row<rows+4;row++){
   const yy=row*step+((f*2.1)%step);
   const shift=(row%2?1:-1)*(35*Math.sin(f*.14+row)+b*45)*chaos;
   const cols=Math.ceil(W/cw)+4;
   for(let col=-2;col<cols;col++){
     const mutation=rand(row*71+col*19+Math.floor(k/4)*11)<chaos*.5;
     let ch='YOU'[((col+row*3)%3+3)%3];
     if(mutation)ch='[]{};?!/|+='[Math.floor(rand(row*101+col*11+Math.floor(k/3))*10)];
     txt(c,ch,col*cw+shift,yy,font,fg,'left',700);
   }
 }
 c.restore();
 // ME is measurably compressed by the repeated YOU field.
 const box=lerp(280,36,smooth(p));const mx=960+Math.sin(p*4)*160;
 c.fillStyle=BLACK;c.fillRect(mx-box/2,510-box*.33,box,box*.66);
 txt(c,'me',mx,510+box*.18,box*.47,WHITE,'center',700);
 if(k>=134){c.fillStyle=BLACK;c.fillRect(0,0,W,H);txt(c,'me',960,548,28,WHITE,'center');}
}

function choice(c,f){
 const k=f-604,p=k/166;fill(c,BLACK);
 const baseY=507,font=110;
 c.font=`400 ${font}px ${MONO}`;
 const full='world.execute(  );',start=(W-c.measureText(full).width)/2;
 const before='world.execute(';const charW=c.measureText('m').width;
 const slot=start+c.measureText(before).width;
 const intro=ease(k/17);c.save();c.globalAlpha=intro;
 txt(c,before,start,baseY,font,WHITE);
 txt(c,');',slot+charW*2,baseY,font,WHITE);
 c.restore();
 const move=smooth((p-.19)/.48);
 const mx=lerp(655,slot,move),my=lerp(759,baseY,move),ms=lerp(96,font,move);
 txt(c,'me',mx,my,ms,WHITE);
 txt(c,'you',1510,753,56,YELLOW,'center',700);
 if(move<1){c.globalAlpha=.45;rule(c,slot,baseY+24,slot+charW*2,baseY+24,YELLOW,3);c.globalAlpha=1;}
 if(p>.77){const q=ease((p-.77)/.23);c.fillStyle=WHITE;c.fillRect(slot-5,baseY+25,150,q*5+2);for(let i=0;i<11;i++){c.globalAlpha=q*.13;rule(c,slot+i*12,baseY+32,slot+i*12,1080,WHITE,1);}c.globalAlpha=1;}
 caption(c,p<.65?'// choose the argument':'// the argument is me',WHITE);
}

function execution(c,f){
 const k=f-770,p=k/130;
 const inverse=k<5;
 fill(c,inverse?WHITE:BLACK);
 const fg=inverse?BLACK:WHITE;
 const deletion=ease(k/86);
 // Each column has a distinct deletion front. Surviving cells are reproducible.
 const chars='world.execute(me);me.rewrite(you);return me;';
 const cols=58,rows=22,cw=31,ch=37;
 const vanish=1-smooth((p-.55)/.18);
 if(vanish>0){
   for(let col=0;col<cols;col++){
     const front=deletion*29-rand(col+2)*7;
     for(let row=0;row<rows;row++){
       if(row<front)continue;
       const y=110+row*ch+(row-front<1?Math.pow(clamp(p*2),2)*60:0);
       const a=(row-front<1?.9:.14)*vanish;
       c.globalAlpha=a;txt(c,chars[(col+row*7)%chars.length],65+col*cw,y,27,fg);
     }
     if(front>=0&&front<rows){c.globalAlpha=.5*vanish;c.fillStyle=fg;c.fillRect(65+col*cw,110+front*ch-22,18,3);}
   }
 }
 c.globalAlpha=1;
 const yp=smooth(k/66);const x=lerp(1510,960,yp),y=lerp(753,568,yp);
 const sz=lerp(56,148,yp);
 c.fillStyle=inverse?WHITE:BLACK;c.fillRect(x-sz*1.1,y-sz*.91,sz*2.2,sz*1.16);txt(c,'you',x,y,sz,YELLOW,'center',700);
 if(k<44){c.globalAlpha=1-ease(k/44);txt(c,'me',1217,507,110,fg);c.globalAlpha=1;}
 if(k>68){const a=smooth((k-68)/20);c.globalAlpha=a;txt(c,'world.execute(me);',960,831,32,WHITE,'center');c.globalAlpha=a*.54;txt(c,'MILI',960,891,17,WHITE,'center');c.globalAlpha=1;}
 if(k>85&&Math.floor(k/12)%2===0){c.fillStyle=YELLOW;c.fillRect(1084,589,34,5);}
 if(k>118){c.globalAlpha=smooth((k-118)/12);fill(c,BLACK);c.globalAlpha=1;}
}

function slices(c,f){
 if(f<466||f>=604)return;
 const k=f-466;if(![0,1,29,30,56,57,84,85,107,108].includes(k))return;
 if(!scratch){scratch=document.createElement('canvas');scratch.width=W;scratch.height=H;}
 scratch.getContext('2d').drawImage(c.canvas,0,0);
 for(let i=0;i<8;i++){
  const y=Math.floor(rand(f+i*14)*H),h=8+rand(i+f)*30,dx=(rand(f+i*29)-.5)*200;
  c.drawImage(scratch,0,y,W,h,dx,y,W,h);
 }
}

export function drawFrame(c,f){
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(f<106)declaration(c,f);else if(f<244)room(c,f);else if(f<466)recursion(c,f);else if(f<604)overload(c,f);else if(f<770)choice(c,f);else execution(c,f);
 slices(c,f);
 // Very light deterministic paper grain; never a substitute for motion.
 c.globalAlpha=.06;c.fillStyle=f>=106&&f<244?BLACK:WHITE;
 for(let i=0;i<700;i++)c.fillRect(rand(i+31)*W,rand(i+837)*H,1,1);
 c.globalAlpha=1;
 window.__worldmeV2Stats=stats;
}
