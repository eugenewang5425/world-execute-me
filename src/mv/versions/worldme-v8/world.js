import {frameCanvas,renderScale} from '../../../render-resolution.js';
// Original minimal 3D renderer: perspective camera, depth-tested geometry,
// point sprites, instanced spatial glyphs. No external visual assets.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const rand=n=>{const q=Math.sin(n*127.13+31.7)*43758.5453;return q-Math.floor(q);};
export const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const mul=(a,b)=>{const r=new Float32Array(16);for(let c=0;c<4;c++)for(let y=0;y<4;y++)for(let k=0;k<4;k++)r[c*4+y]+=a[k*4+y]*b[c*4+k];return r;};
export function camera(eye,target,roll=0,fov=48){
 const z=norm(eye.map((v,i)=>v-target[i])),x=norm(cross([Math.sin(roll),Math.cos(roll),0],z)),y=cross(z,x);
 const view=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
 const n=.08,f=180,s=1/Math.tan(fov*Math.PI/360),a=16/9;
 return {view,vp:mul(new Float32Array([s/a,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),view),eye,target,roll,fov};
}
const geomVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec4 col;layout(location=2) in float size;
uniform mat4 vp;uniform mat4 view;uniform float height;uniform float focus;uniform float aperture;
out vec4 tint;out float depth;
void main(){vec4 q=view*vec4(p,1.);gl_Position=vp*vec4(p,1.);float coc=min(2.8,abs(-q.z-focus)/max(focus,1.)*aperture);gl_PointSize=clamp(size*height/max(.1,-q.z)*(1.+coc),height/1080.,90.*height/1080.);tint=col;tint.a/=1.+coc;depth=-q.z;}`;
const geomFS=`#version 300 es
precision highp float;in vec4 tint;in float depth;uniform bool points;out vec4 color;
void main(){float a=1.;if(points){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;a=exp(-r*r*5.)*.65+exp(-r*r*50.)*.7;}color=vec4(tint.rgb,tint.a*a*exp(-max(0.,depth-20.)*.013));}`;
// ANGLE clamps native GL line widths to one physical pixel. Extrude UHD lines
// in screen space to retain the same one-design-pixel weight as the HD master.
const lineVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p0;layout(location=1) in vec4 c0;
layout(location=2) in vec3 p1;layout(location=3) in vec4 c1;
uniform mat4 vp;uniform mat4 view;uniform vec2 viewport;uniform float pixelScale;
out vec4 tint;out float depth;
void main(){
 vec4 a=vp*vec4(p0,1.),b=vp*vec4(p1,1.);float da=a.z+a.w,db=b.z+b.w;
 vec4 ca=c0,cb=c1;float za=-(view*vec4(p0,1.)).z,zb=-(view*vec4(p1,1.)).z;
 if(da<0.&&db<0.){gl_Position=vec4(2.,2.,2.,1.);tint=vec4(0.);depth=0.;return;}
 if(da<0.){float t=da/(da-db);a=mix(a,b,t);ca=mix(ca,cb,t);za=mix(za,zb,t);}
 else if(db<0.){float t=db/(db-da);b=mix(b,a,t);cb=mix(cb,ca,t);zb=mix(zb,za,t);}
 vec2 delta=(b.xy/b.w-a.xy/a.w)*viewport;
 vec2 normal=vec2(-delta.y,delta.x)/max(length(delta),.00001);
 int id=gl_VertexID;float end=(id==1||id==2||id==4)?1.:0.;float side=(id==0||id==1||id==3)?-1.:1.;
 gl_Position=mix(a,b,end);gl_Position.xy+=normal*pixelScale/viewport*side*gl_Position.w;
 tint=mix(ca,cb,end);depth=mix(za,zb,end);
}`;
const glyphVS=`#version 300 es
precision highp float;
layout(location=0) in vec2 corner;layout(location=1) in vec3 pos;layout(location=2) in vec3 right;layout(location=3) in vec3 up;layout(location=4) in float code;layout(location=5) in vec4 col;
uniform mat4 vp;uniform mat4 view;uniform float focus;uniform float aperture;out vec2 uv;out vec4 tint;out float blur;
void main(){vec3 p=pos+right*corner.x+up*corner.y;gl_Position=vp*vec4(p,1.);vec2 cell=vec2(mod(code,16.),floor(code/16.));uv=(cell+vec2(corner.x+.5,.5-corner.y))/vec2(16.,8.);tint=col;float dep=-(view*vec4(p,1.)).z;blur=min(4.,abs(dep-focus)/max(focus,1.)*aperture*2.);tint.a*=exp(-max(0.,dep-20.)*.014);}`;
const glyphFS=`#version 300 es
precision highp float;uniform sampler2D atlas;in vec2 uv;in vec4 tint;in float blur;out vec4 color;
void main(){vec2 b=vec2(blur/1024.,blur/512.);float a=texture(atlas,uv).a*.28;a+=texture(atlas,uv+vec2(b.x,0)).a*.12;a+=texture(atlas,uv-vec2(b.x,0)).a*.12;a+=texture(atlas,uv+vec2(0,b.y)).a*.12;a+=texture(atlas,uv-vec2(0,b.y)).a*.12;a+=texture(atlas,uv+b).a*.06;a+=texture(atlas,uv-b).a*.06;a+=texture(atlas,uv+vec2(b.x,-b.y)).a*.06;a+=texture(atlas,uv+vec2(-b.x,b.y)).a*.06;if(a<.02)discard;color=vec4(tint.rgb,tint.a*a);}`;
const postVS=`#version 300 es
precision highp float;out vec2 uv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const postFS=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D colourTex;uniform sampler2D depthTex;uniform vec2 texel;uniform float focus;uniform float strength;out vec4 result;
float depthAt(vec2 q){float z=texture(depthTex,q).r*2.-1.;return 2.*.08*180./(180.+.08-z*(180.-.08));}
float coc(float z){return min(6.,max(0.,abs(z-focus)-7.)/max(z,1.)*strength);}
void main(){if(strength<.01){result=texture(colourTex,uv);return;}float z=depthAt(uv),radius=coc(z);if(radius<.1){result=texture(colourTex,uv);return;}vec3 total=texture(colourTex,uv).rgb;float weight=1.;
 for(int i=0;i<32;i++){float a=float(i)*2.39996323;float r=sqrt((float(i)+.5)/32.);vec2 offset=vec2(cos(a),sin(a))*max(radius,1.)*r*texel;vec2 q=uv+offset;float dz=depthAt(q);float w=dz+1.<z?max(.08,1.-coc(dz)/24.):1.;total+=texture(colourTex,q).rgb*w;weight+=w;}
 result=vec4(total/weight,1.);}`;

export function createWorld(w,h){
 const canvas=frameCanvas(w,h);w=canvas.width;h=canvas.height;
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL2 required');
 function program(v,f){const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
 const gp=program(geomVS,geomFS),tp=program(glyphVS,glyphFS),post=program(postVS,postFS),postVao=gl.createVertexArray();
 const wide=renderScale>1?program(lineVS,geomFS):null;
 const framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
 const colourTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,colourTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,colourTex,0);
 const depthTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthTex,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth-of-field framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 function stream(max,stride,attrib){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);const data=new Float32Array(max*stride);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);for(const [loc,size,offset]of attrib){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);}return {vao,buf,data,stride,n:0,max};}
 const geo=[[0,3,0],[1,4,3],[2,1,7]],P=stream(50000,8,geo),L=stream(90000,8,geo),T=stream(30000,8,geo);
 const lineVao=gl.createVertexArray();gl.bindVertexArray(lineVao);gl.bindBuffer(gl.ARRAY_BUFFER,L.buf);
 for(const [loc,size,offset]of [[0,3,0],[1,4,3],[2,3,8],[3,4,11]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,64,offset*4);gl.vertexAttribDivisor(loc,1);}
 const G=stream(20000,14,[[1,3,0],[2,3,3],[3,3,6],[4,1,9],[5,4,10]]);
 for(let j=1;j<=5;j++)gl.vertexAttribDivisor(j,1);
 const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,-.5,.5,.5,-.5,.5,.5]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const atlas=frameCanvas(1024,512);const ac=atlas.getContext('2d');ac.font='48px Consolas';ac.fillStyle='white';ac.textAlign='center';ac.textBaseline='middle';for(let j=32;j<127;j++)ac.fillText(String.fromCharCode(j),j%16*64+32,Math.floor(j/16)*64+31);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const ext=gl.getExtension('WEBGL_debug_renderer_info'),renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 let cam;
 function vert(s,p,c,size=1){if(s.n>=s.max)throw Error('3D stream overflow');const i=s.n++*8;s.data.set([p[0],p[1],p[2],c[0],c[1],c[2],c[3]??1,size],i);}
 const api={canvas,renderer,begin(c){cam={...c,aperture:0,dofStrength:c.rackFocus?Math.min(c.dofStrength??0,10):0};P.n=L.n=T.n=G.n=0;},
 point(p,col,size=.075){vert(P,p,col,size);},
 line(a,b,col){vert(L,a,col);vert(L,b,col);},
 tri(a,b,c,col){vert(T,a,col);vert(T,b,col);vert(T,c,col);},
 glyph(ch,p,right,up,col){if(ch===' '||!ch)return;if(G.n>=G.max)throw Error('glyph overflow');G.data.set([...p,...right,...up,ch.charCodeAt(0)%128,...col],G.n++*14);},
 word(str,p,size,col,right=[1,0,0],up=[0,1,0]){for(let j=0;j<str.length;j++){const d=(j-(str.length-1)/2)*size*.58;api.glyph(str[j],p.map((v,k)=>v+d*right[k]),right.map(x=>x*size*1.22),up.map(x=>x*size*1.32),col);}},
 quad(p,right,up,col){const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>p.map((v,k)=>v+right[k]*a*.5+up[k]*b*.5));api.tri(corners[0],corners[1],corners[2],col);api.tri(corners[0],corners[2],corners[3],col);return corners;},
 render(){
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.activeTexture(gl.TEXTURE0);
  gl.viewport(0,0,w,h);gl.clearColor(.012,.014,.016,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(gp);gl.uniformMatrix4fv(gl.getUniformLocation(gp,'vp'),false,cam.vp);gl.uniformMatrix4fv(gl.getUniformLocation(gp,'view'),false,cam.view);gl.uniform1f(gl.getUniformLocation(gp,'height'),h);gl.uniform1f(gl.getUniformLocation(gp,'focus'),cam.focus||20);gl.uniform1f(gl.getUniformLocation(gp,'aperture'),cam.aperture||0);
  function draw(s,mode){if(!s.n)return;gl.bindVertexArray(s.vao);gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,s.data.subarray(0,s.n*s.stride));
   if(s===L&&wide){gl.useProgram(wide);gl.uniformMatrix4fv(gl.getUniformLocation(wide,'vp'),false,cam.vp);gl.uniformMatrix4fv(gl.getUniformLocation(wide,'view'),false,cam.view);gl.uniform2f(gl.getUniformLocation(wide,'viewport'),w,h);gl.uniform1f(gl.getUniformLocation(wide,'pixelScale'),renderScale);gl.uniform1i(gl.getUniformLocation(wide,'points'),0);gl.bindVertexArray(lineVao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,s.n/2);gl.useProgram(gp);}else gl.drawArrays(mode,0,s.n);
  }
  gl.uniform1i(gl.getUniformLocation(gp,'points'),0);gl.depthMask(true);draw(T,gl.TRIANGLES);gl.depthMask(false);draw(L,gl.LINES);
  gl.useProgram(tp);gl.uniformMatrix4fv(gl.getUniformLocation(tp,'vp'),false,cam.vp);gl.uniformMatrix4fv(gl.getUniformLocation(tp,'view'),false,cam.view);gl.uniform1f(gl.getUniformLocation(tp,'focus'),cam.focus||20);gl.uniform1f(gl.getUniformLocation(tp,'aperture'),cam.aperture||0);gl.uniform1i(gl.getUniformLocation(tp,'atlas'),0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindVertexArray(G.vao);gl.bindBuffer(gl.ARRAY_BUFFER,G.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,G.data.subarray(0,G.n*14));gl.drawArraysInstanced(gl.TRIANGLES,0,6,G.n);
  gl.useProgram(gp);gl.uniform1i(gl.getUniformLocation(gp,'points'),1);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);draw(P,gl.POINTS);gl.depthMask(true);
  // Populate geometry depth without changing colour. Sprites, glyphs and lines
  // must also participate: a terminal-only depth buffer cannot focus particles.
  gl.colorMask(false,false,false,false);draw(P,gl.POINTS);gl.uniform1i(gl.getUniformLocation(gp,'points'),0);draw(L,gl.LINES);
  gl.useProgram(tp);gl.bindVertexArray(G.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,G.n);gl.colorMask(true,true,true,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(post);gl.bindVertexArray(postVao);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,colourTex);gl.uniform1i(gl.getUniformLocation(post,'colourTex'),0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.uniform1i(gl.getUniformLocation(post,'depthTex'),1);
  gl.uniform2f(gl.getUniformLocation(post,'texel'),renderScale/w,renderScale/h);gl.uniform1f(gl.getUniformLocation(post,'focus'),cam.focus||20);gl.uniform1f(gl.getUniformLocation(post,'strength'),cam.dofStrength??12);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
  return {points:P.n,lines:L.n/2,glyphs:G.n,triangles:T.n/3,camera:{eye:cam.eye,target:cam.target,roll:cam.roll,fov:cam.fov,focus:cam.focus,aperture:cam.aperture,dofStrength:cam.dofStrength},depthOfField:cam.dofStrength?'selective rack / 7-unit sharp band / max 6px':'off / sharp',renderer};
 }};return api;
}
