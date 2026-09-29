export async function renderAudioWav() {
  const res = await fetch('./src/mv/versions/worldme-v2/excerpt.wav');
  if (!res.ok) throw new Error('Missing v2 audio excerpt');
  const data = new Uint8Array(await res.arrayBuffer());
  let s = '';
  for (let i=0; i<data.length; i+=16384) s += String.fromCharCode(...data.subarray(i,i+16384));
  return btoa(s);
}
