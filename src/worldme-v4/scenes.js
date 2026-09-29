import {clamp,lerp,smooth,rand,mix3,camera} from './world.js';
import {Y,W,R,DIM,alpha,circle,panel,box,cameraPath,HEART,heartPoint,dust} from './objects.js';
const TAU=Math.PI*2;
const stage=(t,start,d=1)=>smooth((t-start)/d);
const at=(q,i)=>q.words[i].time;
export function beat(t,q){let last=-1;for(const b of q.beats){if(b>t)break;last=b;}return last<0?0:Math.exp(-(t-last)/.10);}
function sphere(i,rad=1){const a=rand(i*3)*TAU,y=rand(i*3+1)*2-1,s=Math.sqrt(1-y*y),rr=Math.cbrt(rand(i*3+2))*rad;return [Math.cos(a)*s*rr,y*rr,Math.sin(a)*s*rr];}

export function travel(r,t,q){
 const b=beat(t,q),open=stage(t,.45,3),go=stage(t,at(q,7),5.6),join=stage(t,at(q,17),.55);
 const deep=stage(t,at(q,19),.55)*3.8+stage(t,at(q,21),.6)*6;
 const roll=(.12*Math.sin((t-at(q,1))*4)*stage(t,at(q,1),.2)+.13*Math.sin((t-at(q,3))*4)*stage(t,at(q,3),.2))*(1-stage(t,at(q,7),1));
 const eye=[lerp(-.8,3.4,stage(t,2.8,2.2)),lerp(1.2,.15,go),19-open*5-go*37-deep];
 r.begin(camera(eye,[lerp(.2,3.4,stage(t,2.8,2.2)),0,eye[2]-24],roll,50));
 dust(r,t,411,48,850,W);
 const commands=['$ world.time.open()', 'source: stdin / utf-8','axis: circular -> depth','$ emit(characters)', 'time = '+(t<at(q,12)?'AD / forward':'BC / reverse')];
 panel(r,[-4.9,.3,0],8.6,5.2,commands.slice(0,Math.min(5,2+Math.floor(t*1.2))),Y,0,.05);
 const count=9+Math.floor(open*43),radius=3.7;
 for(let k=0;k<count;k++){
  const z=-k*1.72,alphaK=clamp((open*54-k)/4,.0,1);if(alphaK<=0)continue;
  const twist=k*.038+t*.07*(1-join),cx=3.4+Math.sin(k*.11)*.16,cy=Math.cos(k*.13)*.1;
  circle(r,[cx,cy,z],radius,alpha(Y,(k%4===0?.35:.12)*alphaK));
  circle(r,[cx,cy,z-.14],radius+.11,alpha(W,.08*alphaK));
  const year=t<at(q,12)?Math.max(1,Math.floor(2030-t*155-k*29)):-Math.floor(80+(t-at(q,12))*180+k*76),s=` time.jump(${year}); world.stream(me,you); `;
  for(let j=0;j<100;j++){
   const a=j/100*TAU+twist,x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius;
   const col=j%11<3?Y:W;
   r.glyph(s[j%s.length],[x,y,z],[-Math.sin(a)*.23,Math.cos(a)*.23,0],[Math.cos(a)*.34,Math.sin(a)*.34,0],alpha(col,alphaK*(k%4===0?.90:.43)));
  }
  if(k<count-1)for(let j=0;j<12;j++){
   const a=j/12*TAU+twist;r.line([cx+Math.cos(a)*(radius+.35),cy+Math.sin(a)*(radius+.35),z],[cx+Math.cos(a+.038)*(radius+.35),cy+Math.sin(a+.038)*(radius+.35),z-1.72],alpha(j%3===0?Y:W,.12*alphaK));
  }
  if(k%7===0)r.word(`${year<0?'BC':'AD'} ${Math.abs(year)}`,[cx,cy+radius+.55,z],.40,alpha(Y,.6*alphaK));
 }
 // Characters visibly leave the terminal and curl around the mouth of the tunnel.
 for(let i=0;i<200;i++){
  const p=(i/200+t*.3)%1,a=p*TAU*1.4;
  const dst=[3.4+Math.cos(a)*radius,Math.sin(a)*radius,-p*3];
  const orig=[-7+(i%28)*.21,1.35-Math.floor(i/28)*.4,.08];
  const pos=mix3(orig,dst,stage(t,.4+(i%15)*.04,2.6));
  r.glyph('0101<>;{}'[i%9],pos,[.18,0,0],[0,.26,0],alpha(i%5?W:Y,(1-go)*.66));
 }
 // Two spatial streams combine only at the sung "unite".
 for(let i=0;i<5800;i++){
  const z=-((rand(i*3)*86+t*(3+go*6))%86),a=rand(i*3+1)*TAU;
  const side=i%2?1:-1,spread=lerp(1.75,.34,join),ripple=.20+rand(i*3+2)*.33;
  const x=3.4+side*spread+Math.sin(z*.45+t*2)*ripple;
  const y=Math.cos(z*.45+t*2+a*.08)*ripple+(rand(i*9)-.5)*.19;
  r.point([x,y,z],alpha(side>0?Y:W,.38+.35*b),.04+rand(i*17)*.085);
  if(i%20===0)r.line([x,y,z],[x,y,z+.35+go*.5],alpha(side>0?Y:W,.18));
 }
 // Tunnel wall dust makes near/far motion legible without enlarging the canvas.
 for(let i=0;i<1700;i++){
  const a=rand(i*11)*TAU,rad=3.1+rand(i*13)*1.25,z=-((rand(i*7)*95+t*3)%95);
  r.point([3.4+Math.cos(a)*rad,Math.sin(a)*rad,z],alpha(i%6?W:Y,.20),.055);
 }
 return {phase:t<at(q,7)?'terminal extrusion':t<at(q,17)?'time transit':'two streams unite'};
}

export function understand(r,t,q){
 const b=beat(t,q),question=at(q,8),question2=at(q,10),answer=at(q,14),form=stage(t,at(q,20),at(q,23)-at(q,20));
 r.begin(cameraPath(t,[{t:0,eye:[-8,5.8,23],target:[-1,.4,0],fov:44},{t:question,eye:[-5,4,21],target:[-.5,.4,0],fov:44},{t:answer,eye:[7,5,21],target:[1.6,.4,0],fov:46},{t:at(q,20),eye:[11,4,20],target:[3,.4,0],fov:43},{t:q.duration,eye:[8,3.8,22],target:[2.8,.4,0],fov:43}]));
 dust(r,t,992,43,600,W);
 panel(r,[-9.2,0,0],5.9,5.9,['$ study(you)', 'tokens = read(stdin)', 'embed(tokens)', 'context -> attention', t<answer?'$ infer(...)':'$ response.stream()'],Y,0,.12);
 const pulseTimes=[at(q,1),at(q,3),question,question2,answer];
 function activation(x){let a=.06;for(const s of pulseTimes){const p=t-s-(x+7)/6;a+=Math.exp(-Math.pow(p/.20,2))*.9;}return clamp(a);}
 const xs=[-5.5,-2.2,1.1,4.4];
 for(let l=0;l<xs.length;l++){
  const x=xs[l],act=activation(x),fade=1-form*.56;
  box(r,[x,0,0],[.12,6.8,5.3],alpha(l%2?W:Y,.18*fade),null);
  r.word(['TOKENS','EMBED','CONTEXT','DECODE'][l],[x,4.1,0],.31,alpha(Y,.8*fade));
  const nodes=[];
  for(let j=0;j<10;j++)for(let k=0;k<7;k++){
   const y=(j-4.5)*.61,z=(k-3)*.73,p=[x,y,z],brightness=.09+act*(.3+.7*rand(l*91+j*7+k));nodes.push(p);
   r.point(p,alpha(l===3?Y:W,brightness*fade),.09+act*.09);
   if(k<6)r.line(p,[x,y,z+.73],alpha(W,.07*fade));
   if(j<9)r.line(p,[x,y+.61,z],alpha(W,.06*fade));
   if(l<3&&j%2===0)for(let n=0;n<3;n++){
    const dest=[xs[l+1],(((j+n*3)%10)-4.5)*.61,(((k+n*2)%7)-3)*.73];
    r.line(p,dest,alpha(n===0?Y:W,(.04+act*.26)*fade));
   }
   if(l===1){const length=.15+rand(j*31+k)*.65;r.line(p,[x+length,y,z],alpha(Y,(.12+act*.8)*fade));}
  }
 }
 // Token packets travel through successive layers; the two questions launch distinct fronts.
 for(let i=0;i<2800;i++){
  const speed=2.7,offset=rand(i*7)*8,p=(t*speed+offset)%15,x=-8+p;
  const y=(rand(i*5)-.5)*5.3,z=(rand(i*13)-.5)*4.2,a=activation(x);
  r.point([x,y,z],alpha(i%7?W:Y,(.09+a*.55)*(1-form*.8)),.055+rand(i*17)*.065);
 }
 const labels=['you','mean','?','care','love','context'];
 for(let i=0;i<16;i++){
  const f=(t*.21+i*.17)%1,x=-7.8+f*14.3,y=(i%4-1.5)*1.28,z=3.2+(i%2)*.3;
  r.word(labels[i%labels.length],[x,y,z],.26,alpha(i%3?W:Y,(1-form)*.6));
 }
 const loveSeed=stage(t,at(q,7),.5);
 for(let i=0;i<HEART.length;i++){
  const h=heartPoint(i,2.35),sp=sphere(i,2.6),f=stage(t,at(q,20)+(i%19)*.025,Math.max(.4,at(q,23)-at(q,20)-.4));
  const p=mix3([sp[0]+6.7,sp[1],sp[2]], [h[0]+6.7,h[1]-.3,h[2]],f);
  const a=(.05+f*.6)*loveSeed;
  r.point(p,alpha(i%4?Y:W,a*(.55+HEART[i][3]*.45)),.045+rand(i*23)*.07);
 }
 if(t>answer){
  panel(r,[6.6,-3.4,2.4],5.8,1.3,[t<at(q,20)?'$ answer.stream()':'$ love = expression(you)'],Y,0,-.1);
 }
 return {phase:t<question?'study':t<answer?'question propagation':t<at(q,20)?'answer decoding':'expression becomes a volume'};
}

export function emotion(r,t,q){
 const b=beat(t,q),vibe=stage(t,at(q,8),.5),approach=stage(t,at(q,15),at(q,17)-at(q,15)),complete=stage(t,at(q,17),.42);
 const exits=[21,24,27,30,33,36].map(i=>at(q,i));
 let departures=0;for(const s of exits)departures+=stage(t,s,.32);
 const loss=departures/6,join=approach*.76+complete*.24;
 const cam=cameraPath(t,[{t:0,eye:[10,7,22],target:[0,0,0],fov:46},{t:at(q,8),eye:[7,5,20],target:[0,.2,0],fov:46},{t:at(q,17),eye:[3.5,4,18],target:[0,.1,0],fov:47},{t:exits[0],eye:[3.5,4,18],target:[0,.1,0],fov:47},{t:q.duration,eye:[1,1.4,24],target:[0,-.7,-.7],fov:49}]);
 if(loss>0){cam.eye[0]+=Math.sin(t*18)*b*.045*loss;}
 r.begin(camera(cam.eye,cam.target,0,cam.fov));
 dust(r,t,713,38,650,loss>.5?R:W);
 const logs=['$ connect(me, you)','channel = listen()',t<exits[0]?'sync(heart, yours)':'peer: disconnected',`retries: ${Math.floor(departures)}`];
 if(departures>0)for(let j=0;j<Math.floor(departures)*2;j++)logs.push(`  await you / ${String(j+1).padStart(2,'0')} ........ null`);
 logs.push(t<exits[0]?'$ await response':'$ await response  [ ... ]');
 panel(r,[0,-3.2,.1],17,10,logs,loss>.5?R:Y,-1.24,0);
 // Two volumes oscillate independently, then resonate, then close a common form.
 for(let i=0;i<HEART.length;i++){
  const side=i%2?1:-1,sp=sphere(i,1.85),h=heartPoint(i,2.55);
  const wave=(1-vibe)*Math.sin(t*(side>0?2.2:3.1)+i*.06)*.15+vibe*Math.sin(t*3.8)*.12;
  const start=[side*3.3+sp[0],sp[1]+wave,sp[2]];
  let p=mix3(start,[h[0],h[1]-.2,h[2]],join);
  const group=i%6,leave=stage(t,exits[group],.78),distance=leave*(4+rand(i*31)*20);
  p=[p[0]+side*distance,p[1]+distance*(rand(i*37)*.9+.2),p[2]-distance*(.3+rand(i*41))];
  const linger=i%53===0?1:1-leave*.97;
  const col=side>0?R:W;const a=(.22+HEART[i][3]*.4+b*.12)*linger;
  r.point(p,alpha(col,a),.055+rand(i*23)*.075);
 }
 for(let side of [-1,1]){
  const cx=side*3.3*(1-join),radius=1.9+vibe*.3;
  for(let k=0;k<5;k++){
   const phase=(t*.85+k*.2)%1;
   circle(r,[cx,0,-.6-k*.2],radius+phase*(1+vibe*1.8),alpha(side>0?R:W,(1-phase)*.28*(1-loss)*(1-complete*.8)), 'z',80);
  }
 }
 // Geometry has real volume and depth writes: it progressively occludes the terminal.
 if(departures>0){
  const ceiling=9.1-departures*1.10,front=4.5+loss*9.0;
  box(r,[0,ceiling,(front-6.5)/2],[21,1.25,front+6.5],alpha(R,.85),[.047,.022,.018,1]);
  for(let x=-10;x<=10;x+=.75){r.line([x,ceiling-.64,-6.5],[x,ceiling-.64,front],alpha(Y,.3));}
  for(let z=-6;z<=front;z+=.75)r.line([-10.5,ceiling-.64,z],[10.5,ceiling-.64,z],alpha(R,.3));
  r.word('WORLD / CONNECTION LOST',[0,ceiling+.05,front+.04],.49,alpha(Y,.9));
  for(let j=0;j<5;j++){
   const str='await you;  await you;  await you;';
   r.word(str,[0,ceiling-.67,-4+j*(front+3)/5],.43,alpha(R,.70),[1,0,0],[0,0,1]);
  }
  // Suspended vertical ribs make the shrinking clearance measurable.
  for(let side of [-1,1])for(let k=0;k<6;k++){
   const z=-5+k*(front+5)/5,x=side*10;r.line([x,ceiling-.63,z],[x,-3.05,z],alpha(R,.14+loss*.12));
  }
 }
 if(loss>.8){const a=stage(t,exits.at(-1),.5);r.point([0,-.2,.5],alpha(W,a),.24);r.point([0,-.2,.5],alpha(R,a*.3),.62);r.line([0,-.2,.5],[0,-3.05,.5],alpha(W,a*.18));}
 return {phase:t<at(q,8)?'two separate fields':t<at(q,17)?'resonance':t<exits[0]?'completion':'departures and spatial pressure',departures};
}
