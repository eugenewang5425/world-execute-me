import {segments as prev,bible as prevBible} from '../worldme-v7/director.mjs';
export const segments=structuredClone(prev);
const edit=(id,p)=>Object.assign(segments.find(s=>s.id===id),p);
edit('S16',{end:78.8});edit('S17',{start:78.8,end:82.83,title:'茄子拆分成营养通道'});edit('S18',{start:82.83,end:86.3,title:'番茄进入分子尺度'});edit('S19',{start:86.3});edit('S23',{end:116.96});edit('S24',{start:116.96});
export const bible={...prevBible,title:'world.execute(me); / V8 全曲审阅版',timing:'全曲 216.9 秒，1920×1080 / 60 fps / 13014 帧。使用连续原音轨；396 个唱词由 CTC 强制对齐，模型时间格为 60 ms，视觉提前 80 ms。未把自动对齐等同于逐字听校。',camera:'普通文字与粒子保持清晰，终端面向镜头。仅两次深入记忆的各 0.32 秒启用局部拉焦：7 单位清晰带，模糊上限 6 px。长期空间镜头通过实际推进、横移、俯仰和几何变形建立视差。',edit:'38 个独立段落可用段号与秒数反馈；文档中列出的分镜是设计意图，V8 IMPLEMENTATION 中的镜头清单对应当前实现。'};
for(const s of segments){
 s.status='V8 全曲画面已实现；以导出验收记录确认渲染';
 s.beats.forEach(b=>b.focus='保持文字与粒子锐利；用位置、大小、运动及色彩区分主次。');
}
const b=(trigger,visual,camera)=>({trigger,visual,camera,focus:'主体与文字清晰；不使用景深模糊。'});
edit('S17',{model:'字符轮廓 → 营养分组 → 流式吸收',code:['Give-Nutrients -To you','Receive-Item','reserve: transferred'],beats:[b('80.07 eggplant','紫色字符和点构成可识别茄子，绿色萼片。','正面微推，轮廓保持可读。'),b('80.97–81.57，给予','茄子分解为六种不同颜色的营养点簇，各自带标签与流动通道；右侧是接收接口。','轻推，保持来源、组成与接收端同时在场。'),b('82.29 nutrients','点簇沿各自通道进入 you，来源逐渐消耗。','短稳镜读出传递结果。')],exit:'新一轮条件句建立番茄字符轮廓，进入分子尺度。'});
edit('S18',{model:'代表性抗氧化物的真实键图 + 象征性电子传递',code:['C6H8O6 / ASCORBIC ACID','Transfer-Electron -To you','radical -> paired'],beats:[b('83.73 tomato','红色番茄轮廓短暂建立。','正面入场。'),b('83.98–84.63','字符体消退，展开 L-抗坏血酸三维原子与化学键；O 红、C 白、H 青。','小幅侧绕，显示键的空间关系；原子文字朝向镜头。'),b('85.11–85.91','亮黄电子沿弧线移至自由基示意，接收端从红变绿。','推进观察转移，保持整分子清晰。')],exit:'生物给予接入猫的轮廓与呼噜声膜；化学过程是视觉隐喻，并非反应机理仿真。'});
segments.find(s=>s.id==='S12').beats.slice(5).forEach(b=>b.focus='穿面附近仅 0.32 秒轻微拉焦；其余时间目录、索引、记忆字段全部清晰。');
