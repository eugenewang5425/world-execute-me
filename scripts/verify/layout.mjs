// Catch moved imports and incorrect project roots without rebuilding any media.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../lib/project-root.mjs';
import {CURRENT_SCENES} from '../../src/mv/index.js';

const files=[];
for(const directory of ['src/mv','scripts']){
  for(const file of await fs.readdir(path.join(ROOT,directory),{recursive:true})){
    if(/\.(js|mjs|py)$/.test(file))files.push(path.join(directory,file));
  }
}
files.push('src/main.js','render.mjs','serve.mjs','video-codec.mjs');
let references=0,pythonRoots=0;
for(const file of files){
  const full=path.join(ROOT,file),text=await fs.readFile(full,'utf8');
  if(/\.(js|mjs)$/.test(file)){
    const pattern=/\b(?:from\s*|import\s*\(\s*|new\s+URL\s*\(\s*|get\s*\(\s*)(['"])(\.\.?\/[^'"\r\n]+)\1/g;
    for(const match of text.matchAll(pattern)){
      if(match[2].includes('${')||/\.wav$/.test(match[2]))continue;
      const target=path.resolve(path.dirname(full),match[2]);
      await fs.access(target).catch(()=>{throw Error(`Broken reference: ${file} -> ${match[2]}`);});
      references++;
    }
  }else{
    for(const match of text.matchAll(/Path\(__file__\)\.resolve\(\)\.parents\[(\d+)\]/g)){
      const resolved=path.resolve(path.dirname(full),...Array(Number(match[1])).fill('..'));
      assert.equal(resolved.toLowerCase(),path.resolve(ROOT).toLowerCase(),`Incorrect Python root: ${file}`);
      pythonRoots++;
    }
  }
}
for(const scene of CURRENT_SCENES){
  const version=scene.id.replace(/^(worldme-v\d+)-.+$/,'$1');
  for(const file of ['anim.js','timeline.js','music.js'])await fs.access(path.join(ROOT,'src/mv/versions',version,file));
}
const packageJson=JSON.parse(await fs.readFile(path.join(ROOT,'package.json'),'utf8'));
for(const command of Object.values(packageJson.scripts)){
  const script=command.match(/^node ([^ ]+)/)?.[1];
  if(script)await fs.access(path.join(ROOT,script));
}
const stale=(await fs.readdir(ROOT)).filter(file=>/worldme.*\.(mjs|py)$/.test(file));
assert.deepEqual(stale,[],'Versioned MV tools must not return to the root directory');
console.log(JSON.stringify({passed:true,files:files.length,references,pythonRoots,currentScenes:CURRENT_SCENES.length}));
