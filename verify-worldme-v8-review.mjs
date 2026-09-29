import puppeteer from 'puppeteer-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--force-high-performance-gpu']});
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:1440,height:1100});await page.goto(pathToFileURL(resolve('docs/worldme-v8/review.html')).href);await page.waitForFunction('document.querySelector("video").readyState>=1');
 const before=await page.evaluate(()=>({duration:document.querySelector('video').duration,sections:document.querySelectorAll('article').length,videoWidth:document.querySelector('video').videoWidth,overflow:document.documentElement.scrollWidth>innerWidth}));
 await page.evaluate(()=>{document.querySelector('[data-t="82.83"]').click();document.querySelector('video').pause();});await page.waitForFunction('Math.abs(document.querySelector("video").currentTime-82.83)<.1 && !document.querySelector("video").seeking && document.querySelector("video").readyState >= 2');
 const result={...before,jumpTime:await page.$eval('video',v=>v.currentTime),errors};
 if(before.sections!==38||before.videoWidth!==1920||Math.abs(before.duration-216.9)>.05||before.overflow||errors.length)throw Error(JSON.stringify(result));
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'output/worldme-v8-review-page.png'});await writeFile('output/worldme-v8-review-qa.json',JSON.stringify(result,null,2));console.log(result);
}finally{await browser.close();}
