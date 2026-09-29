import {CUES,SAMPLE,W,H,FPS,DURATION} from './timeline.js';
import {createWorld,smooth} from './world.js';
import {terminal} from './terminal.js';
import {travel,understand,emotion} from './scenes.js';
let world;
const scenes={travel,understand,emotion};
const titles={travel:['01','CHRONOLOGY / INTO THE STREAM'],understand:['02','SEMANTICS / BETWEEN THE WORDS'],emotion:['03','RESONANCE / NO ROOM LEFT']};
export function drawFrame(c,f){
 const t=f/FPS;if(!world)world=createWorld(W,H);
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const scene=scenes[SAMPLE](world,t,CUES),stats=world.render();c.drawImage(world.canvas,0,0);
 // A restrained optical bloom preserves fine geometry and monospaced glyph edges.
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.14;c.filter='blur(5px)';c.drawImage(world.canvas,0,0);c.restore();
 const vignette=c.createRadialGradient(960,450,310,960,490,1180);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.54)');c.fillStyle=vignette;c.fillRect(0,0,W,H);
 c.font='21px Consolas';c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#dfddc5';c.fillText(titles[SAMPLE][0],82,66);c.fillStyle='#85918a';c.fillText(titles[SAMPLE][1],140,66);
 c.fillStyle=SAMPLE==='emotion'&&t>8?'#ff6245':'#eadc38';c.fillRect(82,87,34,2);
 const stdout=terminal(c,t,CUES,SAMPLE==='emotion'&&t>8?'#ff785e':'#ffe02b');
 if(t>DURATION-.10){c.globalAlpha=smooth((t-DURATION+.10)/.1);c.fillStyle='#030505';c.fillRect(0,0,W,H);c.globalAlpha=1;}
 window.__worldmeV4={sample:SAMPLE,time:t,...scene,...stats,stdout};
}
