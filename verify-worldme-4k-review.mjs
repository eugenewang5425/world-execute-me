import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import puppeteer from 'puppeteer-core';

const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
  args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required','--force-high-performance-gpu']});
try {
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1440,height:1200});
  const url=pathToFileURL(path.resolve('docs/worldme-v13/review.html'));url.searchParams.set('quality','4k');
  await page.goto(url.href);
  await page.waitForFunction('document.querySelector("video").videoWidth===3840');
  const dimensions=await page.$eval('video',v=>[v.videoWidth,v.videoHeight,v.duration]);
  assert.deepEqual(dimensions,[3840,2160,216.9]);
  assert.equal(await page.$$eval('.shots button',bs=>bs.length),23);
  await page.evaluate(()=>document.querySelectorAll('.shots button')[21].click());
  await page.waitForFunction('!document.querySelector("video").seeking&&Math.abs(document.querySelector("video").currentTime-12679/60)<.002');
  await page.click('#next');
  await page.waitForFunction('!document.querySelector("video").seeking&&Math.abs(document.querySelector("video").currentTime-12680/60)<.002');
  await page.click('#slow');assert.equal(await page.$eval('video',v=>v.playbackRate),.5);
  await page.click('#normal');
  await page.evaluate(()=>{const v=document.querySelector('video');v.muted=true;return v.play()});
  await page.waitForFunction('document.querySelector("video").currentTime>211.9');
  await page.$eval('video',v=>v.pause());
  const playback=await page.$eval('video',v=>({time:v.currentTime,quality:v.getVideoPlaybackQuality().totalVideoFrames,error:v.error}));
  assert.equal(playback.error,null);assert.ok(playback.quality>5);
  await page.screenshot({path:'output/v13-4k/review.png',fullPage:true});
  await page.click('#full');await page.waitForFunction('document.querySelector("video").videoWidth===1920&&document.querySelector("video").duration>200');
  await page.click('#reel');await page.waitForFunction('Math.abs(document.querySelector("video").duration-102.85)<.002');
  await page.click('#uhd');await page.waitForFunction('document.querySelector("video").videoWidth===3840');
  assert.deepEqual(errors,[]);
  await fs.writeFile('docs/worldme-v13/4k/review-qa.json',JSON.stringify({passed:true,dimensions,chapterButtons:23,frameStep:1/60,halfSpeed:true,playback,sourceSwitching:['1080p','studies','4k'],errors},null,2));
  console.log('4K player: dimensions, chapters, frame step, half speed and playback passed');
} finally {await browser.close();}
