// Original, minimal WebGL2 instanced type renderer. Each glyph belongs to a
// physically oriented source-code sheet. No reference video images are used.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 positionCode;
layout(location=2) in vec4 sizeYawAlpha;
layout(location=3) in vec3 color;
uniform mat4 viewProjection;
out vec2 uv;
out vec4 tint;
void main(){
  vec2 d=corner*sizeYawAlpha.xy;
  float a=sizeYawAlpha.z;
  vec3 p=positionCode.xyz+vec3(d.x*cos(a),d.y,-d.x*sin(a));
  gl_Position=viewProjection*vec4(p,1.0);
  float code=positionCode.w;
  vec2 cell=vec2(mod(code,16.0),floor(code/16.0));
  uv=(cell+vec2(corner.x+.5,.5-corner.y))/vec2(16.0,8.0);
  tint=vec4(color,sizeYawAlpha.w);
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D atlas;
in vec2 uv;
in vec4 tint;
out vec4 outColor;
void main(){
 float a=texture(atlas,uv).a;
 if(a<.025) discard;
 outColor=vec4(tint.rgb,a*tint.a);
}`;
function norm(a){let l=Math.hypot(...a)||1;return a.map(x=>x/l);}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function mul(a,b){let r=new Float32Array(16);for(let c=0;c<4;c++)for(let y=0;y<4;y++)for(let k=0;k<4;k++)r[c*4+y]+=a[k*4+y]*b[c*4+k];return r;}
function vp(eye,target,roll=0){
 const z=norm(eye.map((x,i)=>x-target[i]));const x=norm(cross([Math.sin(roll),Math.cos(roll),0],z));const y=cross(z,x);
 const view=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
 const n=.06,f=150,s=1/Math.tan(48*Math.PI/360),asp=16/9;
 const proj=new Float32Array([s/asp,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);return mul(proj,view);
}
const CODE = [
 'function makeRoom(you) {',
 '  const me = new Memory();',
 '  me.keep(you);',
 '',
 '  while (you !== null) {',
 '    me.expand();',
 '    me.rewrite(you);',
 '    yield world.next();',
 '  }',
 '',
 '  return me;',
 '}',
 '// every copy remembers you',
 'makeRoom(you);',
];

export function createGlyphSpace(width,height,codeLines=CODE){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
 if(!gl) throw new Error('WebGL2 is required for the call-stack shot.');
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const corners=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,corners);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,-.5,.5,.5,-.5,.5,.5]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const instances=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 const array=new Float32Array(40000*11);gl.bufferData(gl.ARRAY_BUFFER,array.byteLength,gl.DYNAMIC_DRAW);
 for(const [loc,num,offset] of [[1,4,0],[2,4,16],[3,3,32]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,num,gl.FLOAT,false,44,offset);gl.vertexAttribDivisor(loc,1);}
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;const a=atlas.getContext('2d');a.fillStyle='#fff';a.font='48px Consolas';a.textBaseline='middle';a.textAlign='center';for(let i=0;i<128;i++)a.fillText(String.fromCharCode(i),(i%16)*64+32,Math.floor(i/16)*64+31);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.uniform1i(gl.getUniformLocation(prog,'atlas'),0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
 const matrix=gl.getUniformLocation(prog,'viewProjection');
 const rendererInfo=gl.getExtension('WEBGL_debug_renderer_info');
 const renderer=rendererInfo?gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);

 return {canvas,renderer,draw(t,p,beat){
   gl.viewport(0,0,width,height);gl.clearColor(.025,.025,.023,1);gl.clear(gl.COLOR_BUFFER_BIT);
   let n=0;
   function glyph(ch,x,y,z,size,yaw,alpha,yellow){
     if(ch===' '||alpha<=0||n>=40000)return;
     const j=n++*11;array.set([x,y,z,ch.charCodeAt(0)%128,size*.76,size,yaw,alpha,yellow?1:.82,yellow?.90:.84,yellow?0:.8],j);
   }
   // Far-to-near drawing creates readable overlap and depth with alpha type.
   const count=12+Math.floor(p*19);
   for(let k=count-1;k>=0;k--){
     const z=-k*1.75;
     const yaw=Math.sin(k*.36+t*.29)*.56;
     const shift=Math.sin(k*.41+t*.38)*2.25;
     const sy=Math.cos(k*.31+t*.21)*.75;
     const opacity=Math.max(.12,1-k/count*.78);
     const sz=.47;
     for(let row=0;row<codeLines.length;row++){
       const str=codeLines[row];const yi=(6.5-row)*.53+sy;
       for(let col=0;col<str.length;col++){
         const xi=(col-14)*.31;
         const yellow=str.slice(Math.max(0,col-2),col+3).includes('you') && col>str.indexOf('you')-1&&col<str.indexOf('you')+3;
         glyph(str[col],xi*Math.cos(yaw)+shift,yi,z-xi*Math.sin(yaw),sz,yaw,opacity,yellow);
       }
     }
     const xx=5.7;
     for(let r=0;r<17;r++){
       for(const side of [-1,1])glyph(r===0?(side<0?'[':']'):'|',side*xx*Math.cos(yaw)+shift,(8-r)*.53+sy,z-side*xx*Math.sin(yaw),.40,yaw,opacity*.35,false);
     }
     const label=`COPY_${String(k+1).padStart(3,'0')}`;
     for(let j=0;j<label.length;j++)glyph(label[j],(j*.28-5)*Math.cos(yaw)+shift,4.95+sy,z-(j*.28-5)*Math.sin(yaw),.36,yaw,opacity*.6,false);
   }
   // A stream of yellow subject tokens passes between the sheets.
   for(let k=0;k<74;k++){
     const z=-((k*.92+t*2.1)%66);
     const x=Math.sin(k*1.7+t*.54)*6.7;
     const y=Math.cos(k*.87+t*.29)*5;
     const s=.22+(k%4)*.06;
     for(let j=0;j<3;j++)glyph('you'[j],x+j*s*.65,y,z,s,0,.35+(k%3)*.17,true);
   }
   const travel=p*13.0;
   const eye=[Math.sin(p*4.7)*3.2,Math.sin(p*3.1)*1.05,9-travel];
   const target=[Math.sin(p*2.7+1)*.8,Math.sin(p*2.0)*.3,-12-travel];
   gl.uniformMatrix4fv(matrix,false,vp(eye,target,Math.sin(p*4.3)*.13));
   gl.bindBuffer(gl.ARRAY_BUFFER,instances);gl.bufferSubData(gl.ARRAY_BUFFER,0,array.subarray(0,n*11));
   gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);
   return {glyphs:n,renderer};
 }};
}
