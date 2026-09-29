import {frameCanvas,renderScale} from '../../../render-resolution.js';
import {clamp,smooth,mix3} from '../worldme-v8/world.js';
export const heartField=([x,y,z])=>{const a=x*x+y*y+2.25*z*z-1;return a*a*a-x*x*y*y*y-.1125*z*z*y*y*y;};
export function containmentState(t){
 const escape=smooth((t-193.60)/.8),open=1-smooth((t-194.65)/.20);
 const you=[.45+escape*2.7,.18+Math.max(0,escape-.8)*1.5,0];
 let me;
 if(t<195.12)me=[-.30+.04*Math.sin(t*3),-.37,0];
 else if(t<195.90)me=mix3([-.30,-.37,0],[.965,.15,0],smooth((t-195.12)/.78));
 else if(t<196.20)me=mix3([.965,.15,0],[.62,.12,0],smooth((t-195.90)/.30));
 else me=[.62+.15*(.5+.5*Math.sin((t-196.2)*8)),.12,0];
 const contact=Math.exp(-Math.abs(t-195.9)*12);
 return {you,me,open,escape,contact,meField:heartField(me),youField:heartField(you),boundary:'heart shell',cageCount:0};
}
const vs=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const fs=`#version 300 es
precision highp float;in vec2 uv;out vec4 frag;
uniform vec3 eye,target,me,you;uniform float time,gate,impact,fov,unlight;
float field(vec3 p){float a=p.x*p.x+p.y*p.y+2.25*p.z*p.z-1.;return a*a*a-p.x*p.x*p.y*p.y*p.y-.1125*p.z*p.z*p.y*p.y*p.y;}
float value(vec3 p){return field(p);}
vec3 grad(vec3 p){float e=.002;return normalize(vec3(value(p+vec3(e,0,0))-value(p-vec3(e,0,0)),value(p+vec3(0,e,0))-value(p-vec3(0,e,0)),value(p+vec3(0,0,e))-value(p-vec3(0,0,e))));}
vec3 entity(vec3 ro,vec3 rd,vec3 pos,vec3 col,float radius){float d=length(cross(pos-ro,rd));float ahead=dot(pos-ro,rd);if(ahead<0.)return vec3(0);float core=exp(-pow(d/radius,2.)*2.5);float halo=exp(-d/radius*2.3)*.45;float ripple=1.+.14*sin(d*420.+time*15.);return col*(core*1.8*ripple+halo);}
void main(){
 vec3 forward=normalize(target-eye),right=normalize(cross(forward,vec3(0,1,0))),up=cross(right,forward);vec2 p=(uv-.5)*2.;p.x*=16./9.;vec3 rd=normalize(forward+tan(fov*.5)*p.x*right+tan(fov*.5)*p.y*up);
 float b=dot(eye,rd),cc=dot(eye,eye)-3.61,disc=b*b-cc;vec3 colour=vec3(0);float opacity=0.;
 if(disc>0.){float lo=max(0.,-b-sqrt(disc)),hi=-b+sqrt(disc),dt=(hi-lo)/180.,hit=-1.,previous=lo;
 for(int i=0;i<181;i++){float t=lo+float(i)*dt;vec3 q=eye+rd*t;if(value(q)<0.){hit=t;break;}previous=t;}
 if(hit>0.){float a=previous,z=hit;for(int j=0;j<7;j++){float m=(a+z)*.5;if(value(eye+rd*m)<0.)z=m;else a=m;}vec3 h=eye+rd*z,n=grad(h);float facing=abs(dot(n,-rd)),rim=pow(1.-facing,2.2);vec3 light=normalize(vec3(-.7,1.1,1.7));float spec=pow(max(0.,dot(reflect(-light,n),-rd)),38.);float diffuse=max(0.,dot(n,light));
 float gy=1.-smoothstep(.010,.024,abs(fract(h.y*15.)-.5));float gx=1.-smoothstep(.014,.03,abs(fract(atan(h.z,h.x)*8.)-.5));
 colour=vec3(.16,.038,.10)+vec3(.24,.11,.17)*diffuse+vec3(.43,.7,.8)*(gy+gx)*.075+vec3(1.,.82,.56)*rim*.95+vec3(1.,.96,.86)*spec*.9;
 colour=mix(colour,vec3(.38,.055,.10),unlight);
 float ring=sin(length(h-vec3(1.02,.15,0))*65.-time*20.)*.5+.5;colour+=vec3(.4,.8,1.)*impact*exp(-length(h-vec3(1.02,.15,0))*5.)*ring*.6;
 float gd=length(vec2(h.y-.18,h.z)),gr=.22*gate;float hole=gate>.01&&h.x>.32?1.-smoothstep(gr-.004,gr+.004,gd):0.;float lip=gate>.01&&h.x>.32?1.-smoothstep(.004,.014,abs(gd-gr)):0.;colour=colour*(1.-hole)+vec3(.9,.65,.34)*lip*.75;opacity=max(.88*(1.-hole),lip*.8);}
 }
 vec3 m=entity(eye,rd,me,vec3(.43,.91,1.),.085),y=entity(eye,rd,you,vec3(1.,.65,.23),.065);colour+=m+y;opacity=max(opacity,clamp(max(max(m.r+y.r,m.g+y.g),m.b+y.b)*2.,0.,1.));frag=vec4(colour,opacity);
}`;
export function createHeart(w,h){
 const canvas=frameCanvas(w,h);w=canvas.width;h=canvas.height;const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 heart shader required');
 const program=gl.createProgram();for(const [type,src]of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader);}gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));const vao=gl.createVertexArray();
 return {canvas,draw(t,cam,state){gl.viewport(0,0,w,h);gl.useProgram(program);gl.bindVertexArray(vao);for(const [key,value]of Object.entries({eye:cam.eye,target:cam.target,me:state.me,you:state.you}))gl.uniform3fv(gl.getUniformLocation(program,key),value);for(const [key,value]of Object.entries({time:t,gate:state.open,impact:state.contact,fov:cam.fov*Math.PI/180,unlight:state.unlight||0}))gl.uniform1f(gl.getUniformLocation(program,key),value);gl.drawArrays(gl.TRIANGLES,0,3);}};
}
