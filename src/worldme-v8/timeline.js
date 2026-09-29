const get=p=>fetch(new URL(p,import.meta.url)).then(r=>r.json());
export const FULL_CUES=await get('./full.json');
export const LOCAL={travel:await get('../worldme-v4/travel.json'),chorus:await get('../worldme-v7/chorus.json'),biology:await get('../worldme-v7/biology.json'),emotion:await get('../worldme-v4/emotion.json')};
export const ELECTRONIC=await get('../worldme-v6/electronic.json');
export const MOLECULE=await get('./molecule.json');
export const W=1920,H=1080,FPS=60,DURATION=216.9,FRAMES=Math.round(DURATION*FPS);
export function route(t){for(const [sample,start,end]of [['travel',54.3,64.3],['chorus',64.3,78.8],['biology',78.8,86.3],['emotion',108.55,123.55]])if(t>=start&&t<end)return {sample,t:t-start,q:LOCAL[sample]};return {sample:'story',t,q:FULL_CUES};}
