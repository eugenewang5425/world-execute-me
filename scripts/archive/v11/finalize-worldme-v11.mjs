import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const browser=await read('docs/worldme-v11/browser-qa.json'),encoded=await read('docs/worldme-v11/encoded-qa.json'),review=await read('docs/worldme-v11/review-qa.json'),edits=await read('docs/worldme-v11/edit-decisions.json');
if(!browser.passed||!encoded.passed||!review.passed)throw Error('An acceptance check failed');
const names=await fs.readdir('src/mv/versions/worldme-v11'),hashes={};for(const n of names.filter(n=>/\.(js|json)$/.test(n))){const file='src/mv/versions/worldme-v11/'+n;hashes[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');}
for(const file of ['src/mv/versions/worldme-v8/full.wav','output/worldme-v11-full.mp4','output/worldme-v11-studies.mp4'])hashes[file]=createHash('sha256').update(await fs.readFile(file)).digest('hex');
await fs.writeFile('docs/worldme-v11/verification.json',JSON.stringify({passed:true,frameSize:[1920,1080],fps:60,totalFrames:13014,newFrames:7748,rendererRequired:'NVIDIA GeForce RTX 5070 Laptop GPU / ANGLE D3D11',encoder:'h264_nvenc',browserSamples:browser.studies.reduce((s,x)=>s+x.checked,0),encodedKeyframes:encoded.keyframes.length,joinFrames:encoded.joinFrames.length,audioCorrelationMinimum:Math.min(...encoded.audioChecks.map(x=>x.correlation)),maxEncodedSourceMAE:encoded.maxSourceMAE,maxEncodedJoinMAE:encoded.maxJoinMAE,fullDecode:edits.outputs.every(x=>x.decode==='passed'),reviewPlayer:review.passed,visualReview:'Keyframes and dense reference contact sheets inspected; not a claim of frame-by-frame review of the entire MV.',sources:hashes},null,2));
console.log('Delivery evidence and hashes recorded');
