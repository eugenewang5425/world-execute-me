// Validate the reader and its relationship to the current director timeline.
// Uses an isolated, temporary Chrome profile; never touches personal browser notes.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import puppeteer from 'puppeteer-core';
import {segments as director} from '../../src/mv/versions/worldme-v8/director.mjs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(dir, '../../output/creative-atlas-qa');
await fs.mkdir(out, {recursive:true});
const data = JSON.parse(await fs.readFile(path.join(dir, 'atlas-index.json'), 'utf8'));
assert.equal(data.segments.length, 38);
assert.equal(data.effects.length, 36);
for (const s of data.segments) {
  const d = director.find(x=>x.id===s.id);
  assert.ok(d, s.id);
  assert.equal(s.start, d.start, `${s.id} start`);
  assert.equal(s.end, d.end, `${s.id} end`);
  assert.deepEqual(s.options.map(o=>o.id), ['A','B','C'].map(k=>`${s.id}-${k}`));
  assert.equal(new Set(s.options.map(o=>o.description)).size, 3);
}

const chrome = process.env.ATLAS_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({executablePath:chrome,headless:true});
const report = {segments:38,options:114,effects:36,timelineMatches:true,jsErrors:[],badLinks:[],screenshots:[]};
try {
  const page = await browser.newPage();
  page.on('pageerror', e=>report.jsErrors.push(e.message));
  await page.setViewport({width:1600,height:1100,deviceScaleFactor:1});
  await page.goto(pathToFileURL(path.join(dir, 'index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  // Disable smooth scrolling for repeatable screenshots; the reader retains it.
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  for (let i=0;i<8;i++) {
    await page.click(`[data-chapter="${i}"]`);
    assert.deepEqual(await page.$$eval('article:not([hidden])',a=>a.map(x=>x.id)),[`chapter-${i}`]);
    assert.ok(await page.$eval('#toc', x=>x.children.length)>0);
  }
  report.chapterNavigation = 8;
  const links = await page.$$eval('article a[href]', as=>as.map(a=>a.getAttribute('href')));
  for (const href of new Set(links)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const target = href.startsWith('file:') ? fileURLToPath(href) : path.resolve(dir,decodeURIComponent(href.split('#')[0]));
    try {await fs.access(target)} catch {report.badLinks.push(href)}
  }
  assert.deepEqual(report.badLinks,[]);
  report.localLinksChecked = [...new Set(links)].filter(x=>!/^https?:/.test(x)).length;
  await page.type('#query','过拟合');
  const results = await page.$$eval('#results button',els=>els.length);
  assert.ok(results>3);
  await page.click('#results button');
  assert.equal(await page.$eval('#query',e=>e.value),'');
  report.searchMatches = results;
  await page.click('[data-chapter="4"]');
  assert.equal(await page.$$eval('.notebox',a=>a.length),38);
  await page.$eval('[data-choice="S13"]',el=>el.closest('details').open=true);
  await page.select('[data-choice="S13"]','C');
  await page.type('[data-note="S13"]','QA：保留输入—等待—响应—恢复。');
  await page.reload();
  assert.equal(await page.$eval('[data-choice="S13"]',el=>el.value),'C');
  assert.equal(await page.$eval('[data-note="S13"]',el=>el.value),'QA：保留输入—等待—响应—恢复。');
  report.notesPersistAcrossReload = true;
  await page.evaluate(()=>{
    window.__qaBlob=null;
    URL.createObjectURL = blob=>{window.__qaBlob=blob;return 'blob:qa';};
    HTMLAnchorElement.prototype.click=function(){};
    document.querySelector('#exportNotes').click();
  });
  const exported = await page.evaluate(async()=>JSON.parse(await window.__qaBlob.text()));
  assert.equal(exported.notes.S13.choice,'C');
  report.notesExportValid = true;
  await page.evaluate(()=>localStorage.removeItem('worldme-creative-atlas-notes-v1'));
  await page.reload();
  await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  async function capture(name) {
    await page.screenshot({path:path.join(out,name),fullPage:false});
    report.screenshots.push(name);
  }
  await page.click('[data-chapter="0"]');
  await capture('01-reader-desktop.png');
  await page.click('[data-chapter="4"]');
  await page.$eval('[data-choice="S13"]',el=>el.closest('details').previousElementSibling.scrollIntoView());
  await capture('02-options-desktop.png');
  await page.click('[data-chapter="5"]');
  await capture('03-mechanisms-desktop.png');
  await page.setViewport({width:390,height:844,deviceScaleFactor:1});
  await page.click('[data-chapter="6"]');
  const dims = await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(dims.scroll<=dims.viewport+1,`global horizontal overflow: ${JSON.stringify(dims)}`);
  await page.$eval('#chapter-6 h1',el=>el.scrollIntoView());
  await capture('04-reader-mobile.png');
  report.mobileNoGlobalOverflow = true;
  assert.deepEqual(report.jsErrors,[]);
  report.passed=true;
} finally {
  await browser.close();
  await fs.writeFile(path.join(out,'qa-report.json'),JSON.stringify(report,null,2));
}
console.log(JSON.stringify(report,null,2));
