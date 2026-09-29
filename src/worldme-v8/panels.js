import {alpha} from '../worldme-v4/objects.js';
const W=[.91,.96,1,1];
// View-matrix basis gives screen-aligned billboards including camera roll.
export function facingBasis(cam){return {right:[cam.view[0],cam.view[4],cam.view[8]],up:[cam.view[1],cam.view[5],cam.view[9]],normal:[cam.view[2],cam.view[6],cam.view[10]]};}
export function facePanel(r,cam,pos,width,height,title,rows,col,opts={}){
 const {right,up,normal}=facingBasis(cam),to=(x,y,z=.045)=>pos.map((v,i)=>v+x*right[i]+y*up[i]+z*normal[i]);
 const corners=r.quad(pos,right.map(v=>v*width),up.map(v=>v*height),[.008,.015,.025,opts.opacity??.88]);
 for(let i=0;i<4;i++)r.line(corners[i],corners[(i+1)%4],alpha(col,.65));
 const size=opts.size||.30,margin=.42,titleSize=opts.titleSize||size*1.03;
 function line(text,x,y,font,c){r.word(text,to(x+text.length*font*.58/2,y),font,c,right,up);}
 // Windows Terminal / PowerShell tab strip, followed by a readable scene title.
 r.quad(to(-width/2+Math.min(width*.42,3.8)/2,height/2-.32,.013),right.map(v=>v*Math.min(width*.42,3.8)),up.map(v=>v*.62),[.035,.047,.072,.98]);
 line('>_ PowerShell',-width/2+margin,height/2-.33,Math.min(size*.72,.30),alpha(W,.92));
 if(width>4)line('_ [] X',width/2-1.18,height/2-.33,.19,alpha(W,.68));
 r.line(to(-width/2,height/2-.67),to(width/2,height/2-.67),alpha(col,.36));
 line(title,-width/2+margin,height/2-1.02,titleSize*.88,alpha(col,1));
 const dy=opts.lineHeight||size*1.72;
 rows.forEach((row,i)=>{const obj=typeof row==='string'?{text:row}:row;line(obj.text,-width/2+margin,height/2-1.68-i*dy,obj.size||size,obj.color||alpha(i===rows.length-1?col:W,.94));});
 return {to,right,up,normal,facing:true};
}
export function facingWord(r,cam,text,pos,size,col){const {right,up}=facingBasis(cam);r.word(text,pos,size,col,right,up);}
