export async function renderAudioWav(){
 const r=await fetch('./src/mv/versions/worldme-v3/excerpt.wav');if(!r.ok)throw new Error('Missing v3 audio');
 const a=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(s);
}
