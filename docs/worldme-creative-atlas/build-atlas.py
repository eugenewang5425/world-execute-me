"""Build an offline reader from the editable Markdown creative atlas."""
from pathlib import Path
import json
import re
import html
import markdown

ROOT = Path(__file__).resolve().parent
FILES = ['README.md', '01-production.md', '02-effects.md', '03-interpretation.md',
         '04-segment-options.md', '05-biology-training.md', '06-continuity.md', '07-templates-sources.md']
LABELS = ['阅读入口', '制作方法与复盘', '36 张效果卡', '歌曲深读', '38 段 · 114 套方案',
          '生理与训练机制', '三条整曲路线', '模板与来源']
texts = [(ROOT / f).read_text(encoding='utf-8') for f in FILES]
segments = []
for m in re.finditer(r'^## (S\d{2})｜([\d.]+)–([\d.]+)｜(.+?)\n(.*?)(?=^## |\Z)', texts[4], re.M | re.S):
    sid, start, end, title, body = m.groups()
    opts = re.findall(r'^- \*\*([ABC]) (.+?)\*\*：(.*)$', body, re.M)
    if [o[0] for o in opts] != ['A', 'B', 'C']:
        raise ValueError(f'{sid}: three distinct option records required')
    segments.append(dict(id=sid, start=float(start), end=float(end), title=title,
                         options=[dict(id=f'{sid}-{key}', title=name, description=desc) for key, name, desc in opts],
                         fullNotes=body.strip(), status='proposed'))
assert len(segments) == 38
assert all(abs(a['end']-b['start']) < 1e-8 for a,b in zip(segments, segments[1:]))
assert segments[0]['start'] == 0 and segments[-1]['end'] == 216.9
effects = re.findall(r'^### ([TPWCELR]\d{2}) (.+)$', texts[2], re.M)
assert len(effects) == 36 and len(set(i for i,_ in effects)) == 36
articles, nav, searchable = [], [], []
for i, (file, label, text) in enumerate(zip(FILES, LABELS, texts)):
    md = markdown.Markdown(extensions=['tables', 'fenced_code', 'toc', 'sane_lists'])
    body = md.convert(text)
    body = re.sub(r'id="([^"]+)"', lambda m:f'id="d{i}-{m[1]}"', body)
    body = re.sub(r'href="#([^"]+)"', lambda m:f'href="#d{i}-{m[1]}"', body)
    for j, f in enumerate(FILES):
        body = body.replace(f'href="{f}"', f'href="#chapter-{j}" data-open-doc="{j}"')
    body = re.sub(r'<table>(.*?)</table>', r'<div class="tablewrap"><table>\1</table></div>', body, flags=re.S)
    if i == 4:
        def add_note(m):
            sid = re.search(r'S\d{2}', m[0])[0]
            return m[0] + f'<details class="notebox"><summary>为 {sid} 记录选择与微调</summary><div class="notegrid"><label>方案<select data-choice="{sid}"><option value="">尚未选择</option><option>A</option><option>B</option><option>C</option><option>重新设计</option></select></label><label>理由 / 想保留的动作 / 下一次修改<textarea data-note="{sid}" rows="3" placeholder="这只是你的本地笔记，不会改变导演稿。"></textarea></label></div></details>'
        body = re.sub(r'<h2 id="[^"]+">S\d{2}.*?</h2>', add_note, body)
    articles.append(f'<article id="chapter-{i}" data-file="{file}" {"hidden" if i else ""}>{body}</article>')
    nav.append(f'<button class="chapter {"active" if i == 0 else ""}" data-chapter="{i}"><b>{i:02}</b>{label}</button>')
    blocks = re.split(r'(?=^## )', text, flags=re.M)
    for block in blocks:
        heading = re.search(r'^#{1,3} (.+)$', block, re.M)
        searchable.append(dict(doc=i, title=heading[1] if heading else label, text=block))

data = dict(version='2026-09-29.1', status='research-and-proposals', duration=216.9,
            segmentCount=38, optionCount=114, effectCount=36, segments=segments,
            effects=[dict(id=i,title=t) for i,t in effects], chapters=list(zip(FILES,LABELS)))
(ROOT/'atlas-index.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
template = r'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>world.execute(me); 创作研究室</title>
<style>
:root{color-scheme:dark;--bg:#111318;--panel:#191d24;--ink:#e4e6eb;--muted:#9da7b5;--line:#303640;--gold:#efca83;--cyan:#98ccd5}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.85 "Microsoft YaHei",system-ui,sans-serif}button,input,select,textarea{font:inherit}button,a,summary{cursor:pointer}a{color:var(--cyan);text-underline-offset:4px}aside{position:fixed;inset:0 auto 0 0;width:278px;background:#16191f;border-right:1px solid var(--line);padding:26px 19px;overflow:auto}.brand{font:15px/1.4 Consolas,monospace;color:var(--gold);letter-spacing:.4px;margin:0 7px 5px}.subtitle{color:var(--muted);font-size:12px;margin:0 7px 22px}#query{width:100%;border:1px solid #454d59;border-radius:8px;background:#0e1116;color:var(--ink);padding:10px 12px;margin-bottom:18px}.chapter{display:flex;text-align:left;gap:12px;align-items:center;width:100%;border:0;border-radius:7px;background:none;color:#afb7c5;padding:10px 8px;margin:3px 0;font-size:13px}.chapter b{font:12px Consolas;color:#777f90}.chapter.active{background:#2a2930;color:var(--gold)}.chapter:hover{background:#252b35}#toc{border-top:1px solid var(--line);margin:20px 4px;padding-top:16px}#toc button{display:block;width:100%;text-align:left;border:0;background:none;color:#8d9aab;font-size:11px;line-height:1.6;padding:5px 0}#toc button:hover{color:#fff}main{margin-left:278px;max-width:1510px;padding:34px 58px 100px}.top{display:flex;justify-content:space-between;align-items:center;gap:15px;color:var(--muted);font-size:12px}.tools{display:flex;gap:9px}.tools button{background:#20262f;border:1px solid #394351;border-radius:6px;color:#c8d0dc;font-size:12px;padding:7px 10px}.stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line);border-radius:10px;margin:23px 0 32px;overflow:hidden}.stat{background:#191c23;padding:14px 22px;border-right:1px solid var(--line)}.stat:last-child{border:0}.stat strong{font:30px Consolas;color:var(--gold);display:block}.stat span{color:var(--muted);font-size:12px}article{max-width:1100px}article h1{font-size:31px;font-weight:550;line-height:1.45;margin:0 0 22px;color:#f2ede2;letter-spacing:-.5px}article h2{font-size:22px;line-height:1.5;margin:46px 0 18px;padding-top:25px;border-top:1px solid var(--line);scroll-margin-top:25px;color:#ecd6ac}article h3{font-size:17px;line-height:1.6;margin:29px 0 12px;color:#bedce0}article p{margin:13px 0;color:#cbd0d9}article li{margin:9px 0;color:#cbd0d9}article strong{color:#f1e8d7;font-weight:600}article blockquote{border-left:3px solid var(--gold);padding:3px 22px;margin:25px 0;background:#201f25}.tablewrap{overflow-x:auto;margin:20px 0;border:1px solid var(--line);border-radius:8px}table{border-collapse:collapse;width:100%;min-width:580px;font-size:13px;line-height:1.75}th,td{text-align:left;vertical-align:top;padding:12px 14px;border-bottom:1px solid #303640;border-right:1px solid #272d36}th{background:#232a33;color:#e5d3af;font-weight:500}td{color:#bfc8d4}tr:last-child td{border-bottom:0}pre{background:#0b0e13;border:1px solid #303945;border-radius:8px;padding:22px;overflow-x:auto;line-height:1.65;font-size:13px}code{font-family:Consolas,"Microsoft YaHei",monospace;color:#b2d4d7}p code,li code,td code{background:#202832;padding:2px 4px;border-radius:4px}#results{margin-bottom:25px}#results button{display:block;width:100%;text-align:left;background:#1e252e;border:1px solid #36404e;color:#d9e3ec;padding:14px 17px;margin:8px 0;border-radius:7px}#results small{display:block;color:#8e9eb2;margin-top:7px;line-height:1.65}.resultcount{color:#d5be8f;font-size:13px}.notebox{background:#172128;border:1px solid #2c414b;border-radius:7px;margin:0 0 20px;padding:10px 15px}.notebox summary{font-size:12px;color:#90bcc9}.notegrid{display:grid;grid-template-columns:140px 1fr;gap:15px;margin:12px 0}.notegrid label{font-size:12px;color:#a7b5c5}.notegrid select,.notegrid textarea{display:block;width:100%;margin-top:5px;background:#101820;color:#e0e9f3;border:1px solid #3d5362;border-radius:5px;padding:8px;font-size:12px}.foot{color:#7e899b;border-top:1px solid #303640;font-size:12px;margin-top:45px;padding-top:16px}.toast{position:fixed;bottom:22px;right:24px;background:#32404b;color:#dfedf5;padding:10px 18px;border-radius:8px;font-size:12px;display:none}body.printAll aside,body.printAll .top,body.printAll .stats,body.printAll #results{display:none}body.printAll main{margin:0;padding:20px}body.printAll article{display:block!important}body.printAll .notebox{display:none}@media(max-width:950px){aside{position:static;width:auto;padding:20px;border-right:0}aside nav{display:grid;grid-template-columns:1fr 1fr}#toc{display:none}.subtitle{margin-bottom:10px}main{margin:0;padding:24px 22px 70px}.stats{margin-top:18px}.stat{padding:10px}.top{align-items:flex-start;flex-direction:column}article h1{font-size:25px}.notegrid{grid-template-columns:1fr}}@media print{body{background:white;color:black}article p,article li,td,code{color:#222}article h1,article h2,article h3,article strong{color:#111}article{break-before:page}pre,th,article blockquote{background:#f2f2f2}.foot,.toast{display:none}}
</style>
<aside><div class="brand">world.execute(me);</div><div class="subtitle">创作研究与制作方法库 / 2026.09.29</div><input id="query" type="search" placeholder="搜索：过拟合、焦点、S13…" aria-label="全文搜索"><nav>@@NAV@@</nav><div id="toc"></div></aside>
<main><div class="top"><span>研究稿 1 · 源文档可编辑 · 所有新方案均待试拍</span><div class="tools"><button id="exportNotes">导出选案笔记</button><button id="print">打印全册</button></div></div><div class="stats"><div class="stat"><strong>36</strong><span>分类效果卡</span></div><div class="stat"><strong>38</strong><span>全曲分段</span></div><div class="stat"><strong>114</strong><span>不同表达候选</span></div><div class="stat"><strong>3</strong><span>整曲叙事路线</span></div></div><div id="results" hidden></div>@@ARTICLES@@<div class="foot">学习参考的结构与因果，也审查它的问题。笔记仅保存在本地浏览器，可导出；不会自动修改源码、提交 Git 或发送给任何人。</div></main><div class="toast" id="toast"></div>
<script id="searchData" type="application/json">@@SEARCH@@</script>
<script>
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],records=JSON.parse($('#searchData').textContent);let active=0,notes={};const key='worldme-creative-atlas-notes-v1';try{notes=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',1800)}
function show(i,scroll=true){active=Number(i);$$('article').forEach((a,j)=>a.hidden=j!==active);$$('.chapter').forEach(b=>b.classList.toggle('active',+b.dataset.chapter===active));$('#toc').replaceChildren(...$$(`#chapter-${active} h2,#chapter-${active} h3`).map(h=>{const b=document.createElement('button');b.textContent=h.textContent;b.onclick=()=>{h.scrollIntoView();history.replaceState(null,'','#'+h.id)};return b}));if(scroll)window.scrollTo(0,0);}
$$('[data-chapter]').forEach(b=>b.onclick=()=>{show(b.dataset.chapter);history.replaceState(null,'','#chapter-'+active)});$$('[data-open-doc]').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.dataset.openDoc);history.replaceState(null,'','#chapter-'+active)});
function restoreHash(){const id=decodeURIComponent(location.hash.slice(1));if(id.startsWith('chapter-'))show(+id.split('-')[1]||0,false);else if(/^d\d+-/.test(id)){show(+id.match(/^d(\d+)-/)[1],false);requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView())}else show(0,false)}restoreHash();window.addEventListener('hashchange',restoreHash);
$('#query').oninput=()=>{const q=$('#query').value.trim().toLowerCase();$('#results').hidden=!q;$('#results').replaceChildren();if(!q)return;const found=records.filter(r=>r.text.toLowerCase().includes(q));const count=document.createElement('p');count.className='resultcount';count.textContent=`找到 ${found.length} 个相关段落；最多显示 50 项。`;$('#results').append(count);for(const r of found.slice(0,50)){const b=document.createElement('button'),s=document.createElement('small');b.textContent=r.title;const at=r.text.toLowerCase().indexOf(q);s.textContent=r.text.slice(Math.max(0,at-45),at+130).replace(/[#*`]/g,'');b.append(s);b.onclick=()=>{show(r.doc);$('#query').value='';$('#results').hidden=true;const h=$$(`#chapter-${r.doc} h1,#chapter-${r.doc} h2,#chapter-${r.doc} h3`).find(h=>h.textContent===r.title);if(h){h.scrollIntoView();history.replaceState(null,'','#'+h.id)}};$('#results').append(b)}window.scrollTo(0,0)};
for(const el of $$('[data-choice],[data-note]')){const id=el.dataset.choice||el.dataset.note,field=el.dataset.choice?'choice':'note';el.value=notes[id]?.[field]||'';el.addEventListener('input',()=>{notes[id]={...(notes[id]||{}),[field]:el.value};try{localStorage.setItem(key,JSON.stringify(notes))}catch{toast('无法自动保存，请导出笔记')}})}
$('#exportNotes').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),notes},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='worldme-creative-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('#print').onclick=()=>{document.body.classList.add('printAll');window.print();document.body.classList.remove('printAll')};window.addEventListener('afterprint',()=>document.body.classList.remove('printAll'));
</script></html>'''
page = template.replace('@@NAV@@', ''.join(nav)).replace('@@ARTICLES@@', ''.join(articles))
page = page.replace('@@SEARCH@@', json.dumps(searchable, ensure_ascii=False).replace('</','<\\/'))
(ROOT/'index.html').write_text(page, encoding='utf-8')
report = dict(markdownCharacters=sum(len(t) for t in texts), chineseCharacters=sum(len(re.findall(r'[\u4e00-\u9fff]',t)) for t in texts),
              chapters=len(FILES), segmentCount=len(segments), optionCount=sum(len(s['options']) for s in segments), effectCount=len(effects),
              htmlBytes=len(page.encode('utf-8')), continuousCoverage=[segments[0]['start'],segments[-1]['end']])
(ROOT/'build-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False))
