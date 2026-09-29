import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {segments,bible} from '../../../src/mv/versions/worldme-v8/director.mjs';
const root='docs/worldme-v8';await mkdir(root+'/segments',{recursive:true});
const q=JSON.parse(await readFile('src/mv/versions/worldme-v8/full.json','utf8'));
const implementation={
 S00:['蓝灰 PowerShell 的光标微距逐渐拉远，露出窗口。','二维缩放 4× → 1×，冷色与留白建立起点。'],
 S01:['电荷沿电路进入 me，保护圆环围合。','轻推；通电触发粒子出现，保护触发外圈。'],
 S02:['括号部件从平铺网格集合为立体框架。','俯视下降到斜侧视角；begin 触发装配。'],
 S03:['数字矩阵向上长成高度不同的数据柱。','从平视升到斜俯视，data 后增加维度。'],
 S04:['平面网格抬升为地形，流动微粒沿网格经过。','贴地升高，world 触发地貌生长。'],
 S05:['地形中浮起轨道核心；山谷网格与天体轨道同时存在。','持续穿行并爬升，地理尺度过渡到轨道尺度。'],
 S06:['轨道收拢为势阱轮廓，空间点逐渐投影成平面点阵。','高位斜角回落正面，为点集歌词准备构图。'],
 S07:['点集展开深度和 XYZ 轴，给予信号向 you 传递。','轻绕增加视差，保持坐标、点集、接收者可读。'],
 S08:['圆边界逐点解卷为直线；标记 2 pi r。','斜侧回正，give 触发解卷，构图从圆变为横线。'],
 S09:['多层正弦曲线与正确斜率的切线，you 落在切点上方。','下降到近水平；切点随时间移动，切线连续更新。'],
 S10:['无穷符号沿纵深重复形成连续空间；尽头由 you 限制。','摄像机实际前进 28 单位；limitations 关闭边界。'],
 S11:['交变电流展平为直流，末尾卷回与 dizzy 同心的螺纹构图。','短推；AC / DC 跟随对应唱词，blind 反相。'],
 S12:['单一螺纹挤出为盘旋年代隧道；年份从现代连续倒退到 BC，再穿入目录、索引和记忆字段。','连续加速与侧向盘旋；AD 左上、BC 右下；两次深入各保留 0.32 秒轻拉焦。'],
 S13:['共享记忆点亮 me / you 两端；三路信号扩展成二十四路彩色刺激。','沿通道侧移；all 扩通道，stimulations 点亮接收环。'],
 S14:['十二个候选终端中只保留 me，其余远去；点收成闭合圆。','先俯瞰阵列，再推向唯一保留的窗口。'],
 S15:['共享轨道形成暖白相交环，再展开为彩色执行矩阵。','镜头从环的斜侧进入矩阵的纵深。'],
 S16:['同一矩阵长出珊瑚色边界，两个对象被锁定。','持续前进，两次 strange 正反倾转与绕行；字始终朝向镜头。'],
 S17:['字符茄子变成营养组成点簇，六条不同色彩的通道流入 you 的接收接口。','正面轻推，维持来源—组成—去向同时可见；自身储备消耗。'],
 S18:['番茄轮廓展开为 L-抗坏血酸分子键图，亮黄电子象征性地转移给自由基接收端。','仅小幅侧绕分子，原子标签保持正面、清晰；配对后接收端变绿。'],
 S19:['猫的耳朵、胡须、眼鼻轮廓；呼噜触发扩散环与声膜波。','正面转三分之四观察，purr 后波场产生。'],
 S20:['多条天体轨道围绕核心，you 的观察信号成为存在证明。','由远侧拉近核心，proof 开启反馈线路。'],
 S21:['身份参数改变双螺旋数据的颜色；后半变为昼夜球体和 AM / PM。','缓慢侧绕，参数切换短促；昼夜阶段换空间结构。'],
 S22:['me / you 的控制环改变角色，反馈过冲形成起伏环壳。','高位下降；trance 时波壳增幅，连接共振的空间语言。'],
 S23:['先有中央 you，再出现 me；远置双源发出高频小振幅波，叠加区形成增强峰，最后汇合。','先升俯视观察波出发，再降平视观察波高；文字终端始终朝镜头。'],
 S24:['六轮等待从有序命令到多窗口刷屏，蓝—黄—血红；背景与窗口相反，最终孤立为一条等待。','每个 left 改变大小、方向和数量；末尾电音驱动同步反相与抖动。'],
 S25:['红色扫描平面删去碎片，中央残留的 you 无法删除。','斜侧回正并推近，erase 开始扫除。'],
 S26:['训练窗口的 epoch 加速，loss 停滞且 reply 仍然为 null。','移动观察多层终端；曲线下降后趋于不变。'],
 S27:['参数请求撞上边界，illegal 后抛出异常，arguments 后边框裂成碎片。','先接近，随后反冲后退；错误平面与小请求形成大小对比。'],
 S28:['错误栈排成走廊，波动环与数据流持续推进，空拍没有旧歌词残留。','穿行约 51 单位，侧边窗口掠过；用视差和脉冲维持长空间段。'],
 S29:['十二轮执行在压缩框、分裂块、转轴环、垂直码、分叉图、终端队列间按唱词切换；六次计数点亮编号。','每次 execution 触发构图换型和短反相；文字横竖交替，近远由几何而非失焦表达。'],
 S30:['复现给予通道，但颜色变红；多个接收对象逐渐退场，最后只留下执行 me 的窗口。','横向移动穿过红色传递线；only 收束构图。'],
 S31:['you 出现在不断重复的出口；穿过一扇门后仍是下一扇门，最后标示 exit == entry。','持续前进 30 单位，靠近的 you 从镜头旁经过。'],
 S32:['多轮训练窗口堆向深处，epoch 加速；学习目标汇成红色粒子心。','从侧面进入堆栈，靠近但不模糊文字。'],
 S33:['token、embedding、attention、context、response 五层节点依次连接；两次 question 改变激活路径，答案出现但接收端为空。','斜俯视降到近水平，脉冲沿层流动，全部标签清晰。'],
 S34:['代数公式下，二维心形点集获得纵深，转成三维心体。','随 expression 小幅绕行，love 时整体反相。'],
 S35:['you 向外飞离，me 留在空心粒子心和小边界里。','从心的侧面拉远，显示自由与囚禁的位置关系。'],
 S36:['粒子心投影为矩阵并逐步卸载，完整 PowerShell 窗口重新显现。','空间逐渐压平，颜色由红变冷白，接回终端。'],
 S37:['终端再次变成微距；最后 Execution 输出 world.execute(me);，命令淡去后留下与开头同位置的光标。','先拉近，最后收回到单纯的光标闪动。']
};
const fmt=t=>`${Math.floor(t/60).toString().padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`;
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const records=segments.map(s=>({...s,actual:implementation[s.id],keywords:q.words.filter(w=>w.time>=s.start&&w.time<s.end&&!/^(if|i|the|to|a|an|and|can|then|my|your|you|me|we|in|of|on|so|will|be|have|i'm|i've|we're|are|is|it|from|our|let's|all)$/i.test(w.word)).map(w=>({word:w.word,time:w.time}))}));
const intro=`# ${bible.title}\n\n${bible.premise}\n\n${bible.timing}\n\n画面：原创代码生成，不复制参考视频的帧、素材或镜头序列。声音：本地参考视频中的歌曲音轨。\n\n## 本轮改动\n\n- 全曲 38 段已编排与实现；导出结果及检查数据见 output/worldme-v8-qa.json 和视频旁的 render.json。\n- 普通粒子和文字景深关闭；两次记忆穿面的轻拉焦以外，清晰度不随距离降低。保留克制辉光。\n- 茄子改为组成分解与营养流入接收端；番茄改为分子结构。\n- 使用 PowerShell 终端、单行流式歌词与光标；空拍清空歌词。\n- RTX 5070 WebGL 绘制，NVENC H.264 编码；没有把 GPU 的低占用等同于未使用。\n\n## 连贯规则\n\n${bible.camera}\n\n${bible.palette}\n\n${bible.rhythm}\n\n## 素材依据与边界\n\n[参考视频](https://www.bilibili.com/video/BV1SgaY64EG5/)只用于观察构图、分解与传递的视觉方法；本片几何、字符、粒子和镜头由本项目程序生成。\n\n[用户给出的原版代码转录](https://estertion.win/2016/06/world-executeme/)用于语义核对。\n\n[PubChem L-Ascorbic Acid](https://pubchem.ncbi.nlm.nih.gov/compound/L-Ascorbic-Acid) 提供 CID 54670067 的原子、化学键及 3D 坐标。番茄段选其作为抗氧化物的代表；电子曲线与配对动画是叙事示意，未声称是完整化学反应机理。营养通道无定量含量含义。\n\n## 审阅方式\n\n打开 review.html，点段落跳转全曲；每段意见保存在当前浏览器，可导出 JSON。用“段号 + 秒数 + 保留/修改”反馈即可。\n\n`;
let full=intro+'## 分段实现\n\n';
for(const s of records){const content=`# ${s.id} · ${s.title}\n\n${fmt(s.start)}–${fmt(s.end)}\n\n画面：${s.actual[0]}\n\n运镜：${s.actual[1]}\n\n颜色：${s.colour}\n\n呼应：${s.motif}\n\n歌词触发（自动对齐）：${s.keywords.map(w=>`${w.time.toFixed(2)}s ${w.word}`).join(' / ')||'器乐或光标段'}\n\n清晰度：${s.id==='S12'?'只在两次记忆穿面附近短暂轻拉焦，其余时间锐利。':'不使用景深模糊；粒子、代码保持锐利。'}\n\n可微调：构图、推拉速度、换型时间、粒子数量、色彩饱和度、反相时长。\n`;
await writeFile(`${root}/segments/${s.id}.md`,content);full+=content+'\n---\n\n';}
await writeFile(root+'/FULL-SCRIPT.md',full);await writeFile(root+'/README.md',intro);await writeFile(root+'/director.json',JSON.stringify({bible,segments:records},null,2));
const cards=records.map(s=>`<article id="${s.id}"><button class="jump" data-t="${s.start}">${s.id} · ${fmt(s.start)} → ${fmt(s.end)}</button><h2>${escape(s.title)}</h2><p>${escape(s.actual[0])}</p><p class="camera">镜头 · ${escape(s.actual[1])}</p><p class="muted">${escape(s.colour)}</p><p class="words">${s.keywords.map(w=>`${w.time.toFixed(2)} ${escape(w.word)}`).join(' / ')}</p><label>这一段的修改意见<textarea data-id="${s.id}" placeholder="保留……；在 00:00 修改……"></textarea></label></article>`).join('');
await writeFile(root+'/review.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>world.execute(me); / V8 全曲审阅</title><style>*{box-sizing:border-box}body{margin:0;background:#090c10;color:#ecf1f3;font:16px/1.8 'Microsoft YaHei',sans-serif}nav{position:fixed;width:225px;inset:0 auto 0 0;padding:24px;overflow:auto;border-right:1px solid #303742}nav a{display:block;color:#9dabba;font-size:12px;padding:5px;text-decoration:none}main{margin-left:225px;padding:30px 5vw 100px;max-width:1500px}h1{font:42px Consolas;margin:15px 0}h2{font-size:26px;margin:12px 0}video{width:100%;max-height:68vh;background:black;border:1px solid #303742}header{padding-bottom:36px}.muted{color:#8796a5;font-size:14px}.camera{color:#82d7f2}article{border-top:1px solid #35414d;padding:30px 0;scroll-margin-top:12px}button{border:1px solid #66763d;background:#e8f641;color:#111;padding:9px 12px;cursor:pointer}.jump{font:15px Consolas}.words{font:13px/1.8 Consolas;color:#adb6bb}textarea{display:block;width:100%;min-height:90px;background:#131b24;border:1px solid #38434e;color:#eef2f4;padding:12px;font:14px/1.7 'Microsoft YaHei';resize:vertical}label{font-size:13px;color:#8796a5}.tag{font:13px Consolas;color:#e8f641}.bar{display:flex;justify-content:space-between;align-items:center;gap:16px}@media(max-width:850px){nav{display:none}main{margin:0;padding:20px}h1{font-size:30px}}</style><nav><b class="tag">V8 / FULL FILM</b><p><button id="export">导出批注</button></p>${records.map(s=>`<a href="#${s.id}">${s.id} ${escape(s.title)}</a>`).join('')}</nav><main><header><div class="tag">216.9 SECONDS / 38 SEQUENCES / 1080P60</div><h1>world.execute(me);</h1><p>全曲审阅版。点击各段时间按钮跳转；修改意见保存在当前浏览器。</p><video id="film" controls preload="metadata" src="../../output/worldme-v8-full.mp4"></video><div class="bar"><span class="muted" id="position">00:00</span><a href="../../output/worldme-v8-full.mp4" style="color:#ddec65">打开视频文件</a></div><p class="muted">普通文字和粒子保持清晰。仅两次记忆穿面的短转场使用轻微拉焦。歌词时间为自动对齐估计，仍可逐段微调。</p></header>${cards}</main><script>const key='worldme-v8-full-review',video=document.getElementById('film');let notes={};try{notes=JSON.parse(localStorage.getItem(key)||'{}')}catch{}document.querySelectorAll('textarea').forEach(t=>{t.value=notes[t.dataset.id]||'';t.oninput=()=>{notes[t.dataset.id]=t.value;localStorage.setItem(key,JSON.stringify(notes))}});document.querySelectorAll('.jump').forEach(b=>b.onclick=()=>{video.currentTime=+b.dataset.t;video.scrollIntoView({behavior:'smooth',block:'center'});video.play().catch(()=>{})});video.ontimeupdate=()=>{document.getElementById('position').textContent=String(Math.floor(video.currentTime/60)).padStart(2,'0')+':'+(video.currentTime%60).toFixed(2).padStart(5,'0')};document.getElementById('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:8,notes},null,2)],{type:'application/json'}));a.download='worldme-v8-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};</script></html>`);
console.log('Wrote full script, 38 section files, director JSON and video review board.');
