// Audio is an excerpt of the pre-existing local reference, not a new download.
export async function renderAudioWav() {
  const response = await fetch('./src/mv/versions/worldme-preview/excerpt.wav');
  if (!response.ok) throw new Error('Run node scripts/archive/prototype/build-worldme-preview.mjs to prepare the audio excerpt.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 16384) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  }
  return btoa(binary);
}
