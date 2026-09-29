import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:1440,height:1200});await page.goto(pathToFileURL(path.resolve('docs/worldme-v13/review.html')).href);await page.waitForFunction('Number.isFinite(document.querySelector("video").duration)');
 assert.ok(Math.abs(await page.$eval('video',v=>v.duration)-216.9)<.03);
 const labels=await page.$$eval('.shots button',bs=>bs.map(b=>b.textContent));assert.equal(labels.length,23);
 await page.evaluate(()=>document.querySelectorAll('.shots button')[21].click());await page.waitForFunction('Math.abs(document.querySelector("video").currentTime-12679/60)<.03 && !document.querySelector("video").seeking');
 await page.click('#next');await page.waitForFunction('!document.querySelector("video").seeking');assert.ok(Math.abs(await page.$eval('video',v=>v.currentTime)-12680/60)<.001);
 await page.click('#reel');await page.waitForFunction('Number.isFinite(document.querySelector("video").duration)&&document.querySelector("video").duration<150');assert.ok(Math.abs(await page.$eval('video',v=>v.duration)-102.85)<.03);
 await page.evaluate(()=>document.querySelectorAll('.shots button')[21].click());await page.waitForFunction('!document.querySelector("video").seeking');const jump=await page.$eval('video',v=>v.currentTime);assert.ok(Math.abs(jump-(72.1+12679/60-186.15))<.001);
 await page.click('#slow');assert.equal(await page.$eval('video',v=>v.playbackRate),.5);await page.click('#normal');
 await page.click('#full');await page.waitForFunction('document.querySelector("video").duration>200');await page.evaluate(()=>{let v=document.querySelector('video');v.currentTime=211.9;v.muted=true;return v.play()});await page.waitForFunction('document.querySelector("video").currentTime>212.2');await page.$eval('video',v=>v.pause());await page.screenshot({path:'output/v13-review.png',fullPage:true});assert.deepEqual(errors,[]);
 await fs.writeFile('docs/worldme-v13/review-qa.json',JSON.stringify({passed:true,fullDuration:216.9,reelDuration:102.85,chapterButtons:23,frameStep:1/60,navigation:true,mutedPlayback:true,errors},null,2));console.log('Review player verified');
}finally{await browser.close();}
