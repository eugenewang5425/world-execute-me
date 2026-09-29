import {segments as previous,bible as priorBible} from '../worldme-v6/director.mjs';
export const segments=structuredClone(previous);
const patch=(id,changes)=>Object.assign(segments.find(s=>s.id===id),changes);
const b=(trigger,visual,camera,focus)=>({trigger,visual,camera,focus});
const travel=segments.find(s=>s.id==='S12');
travel.status='v7 局部样片已渲染';
travel.colour='黄青年代双流；AD / BC 都是白色辉光，AD 位于左上黄金分割点，消失后 BC 才在右下黄金分割点出现。目录青色，文件内记录珊瑚色。';
travel.beats[0].visual='同一套螺纹顶点连续增加纵深，平面螺纹挤出成紧密双螺旋；不叠画第二条旧隧道。dizzy 字母沿曲线排列。';
travel.beats[2].visual='AD 出现在画面宽高各 38.2% 的交点，纯白字与白色辉光；年份从 2026 逐帧快速倒退至公元 1 年，消失后才能出现 BC。不再停成静态数字。';
travel.beats[3].visual='BC 出现在画面宽高各 61.8% 的交点，纯白字与白色辉光；从公元前 1 年加速向更早年代倒退，经过数千年。没有公元 0 年，年代牌不跟随三维滚转。';
travel.beats[5].visual='先看 PowerShell 标签、PS 路径提示符、Set-Location 与 tree /F 命令；第一次深入进入 DIRECTORY，显示 context、sessions、memory 的缩进目录树和 you.trace。经过两侧 Get-ChildItem 文件清单与 INDEX 编号表。';
travel.beats[6].visual='第二次深入进入 MEMORY #0042 / you.trace：显示 Get-Content 命令和 JSON 记录，subject、shared_orbit、bond: retained、index: 0x00AF、fragment: [me,you]；next_reply 是尚未获得的下一条回复。命令、目录、索引、记录采用不同结构。';
travel.beats[5].focus='第一次 deeply 前 0.16 秒先拉焦：当前终端明显模糊，目录平面变清楚，然后沿原有速度曲线穿面。';
travel.beats[6].focus='第二次 deeply 前 0.16 秒把焦点从目录交给记忆记录。使用真实几何深度的屏幕后处理，模糊半径最高 22 像素；不是全画面统一高斯模糊。';
travel.exit='记忆中的 shared_orbit 成为下段信号的源头；当前关系 retained，next_reply 的空值是下一次回复尚未到达。';
patch('S13',{status:'v7 局部样片已渲染',beats:[
 b('局部 0.07 / 0.97 s，两次条件','共享记忆成为信号源；左侧 me、右侧 you，少量通道有脉冲移动。','近景建立两端，以音频瞬态轻微改变视角。','源 → 接收端。'),
 b('1.87 s give / 2.35 s all','三条信号通道分化为二十四条，青、黄、粉、绿粒子从源头奔向接收端。','沿弧形通道侧移，保持 me / you 位置连续。','移动信号前缘。'),
 b('2.83 s stimulations','接收球周围多层环被点亮，彩色信号包围感受野。','加快四分之一圈方向的绕行，构图从横向变为纵深。','信号汇入 you 的位置。')
 ],code:['memory.shared_orbit','signal.emit(all)','target: you'],exit:'彩色通道转入候选终端阵列；下一段把“全部”收束成“唯一”。'});
patch('S14',{status:'v7 局部样片已渲染',beats:[
 b('chorus 局部 3.79 s，第一个 then','十二个候选终端组成四列三层，pid 0001 使用黄色，其余冷青。','抬高后回正，显示窗口前后层次。','候选阵列中心。'),
 b('6.13 s only','其他窗口向边缘和纵深撤退，仅保留 me；粒子向选中窗口收拢。','快速推近选中窗口，远处窗口同时变小。','唯一被保留的 me。'),
 b('6.91 s satisfaction','散点收成闭合环，完成从多个候选到唯一对象的选择。','短暂稳镜读完整形状。','闭合位置。')
 ],code:['candidate[]','keep(me)','target: you'],exit:'闭合圆环再次分化为两个可交叠的轨道。'});
patch('S15',{status:'v7 局部样片已渲染',beats:[
 b('chorus 局部 7.39 s，条件','两条彩色粒子轨道分离运行，终端提出 make(you, happy)。','从斜侧近景逐渐回到正面。','两个轨道交会处。'),
 b('8.77 s happy','两轨道合拢，形成暖白且带彩色边缘的共享环。','一次短推，让共享区域变大。','合拢缝。'),
 b('9.73 s run / 10.27 s execution','轨道展开为纵深约二十五单位的粒子矩阵，WORLD / request 窗口输出 me.requestExecution(world);，八个空间环构成正在运行的世界。','从侧绕进入贴近前层的视角，再沿纵轴加速穿入；近层越过画框，远层缓慢展开，依靠视差形成同一空间的持续运动。','当前是请求执行，最终自我交出留到结尾；近粒子先失焦，深处空间成为观察目标。')
 ],code:['make(you, happy)','me.requestExecution(world);'],exit:'世界外缘变成模拟器的限制框；与后段同一 execute 的自我交出含义形成呼应。'});
patch('S16',{status:'v7 局部样片已渲染',beats:[
 b('chorus 局部 12.07 s trapped','珊瑚色盒状边界从零撑开，包住同一彩色矩阵。','镜头已在世界内部，不切景；向深处推进才发现远端仍是边界。','焦点短暂落到近层，再交给远处被锁住的空间。'),
 b('12.97 / 13.45 s，两次 strange','同一空间先倾转，再反向绕过粒子层，终端字仍面向观众。','两次唱词触发左右绕行与正反滚转；推进轨迹连续，横移和旋转让前后层的视差不断变化。','稳定文字对照失稳空间。'),
 b('13.87 s simulation','边界上方显示分别锁住 me 和 you 的两条命令，说明两个对象共同受限。','短稳镜接下一段新概念。','模拟器窗口。')
 ],code:['world.lockThing(me);','world.lockThing(you);'],exit:'新概念回到字符轮廓，从模拟器约束进入生物给予。'});
patch('S17',{status:'v7 局部样片已渲染',beats:[
 b('biology 局部 1.27 s eggplant','先用紫色 @ * : . 排出茄子轮廓，绿色粒子形成萼片。','正侧三分之四构图，代码窗口与轮廓分置。','可辨认的茄子轮廓。'),
 b('1.87 s then','同一批字符坐标向深度展开，转化为紫色粒子体。','轻微绕行看见前后视差。','ASCII 表面 → 三维粒子体。'),
 b('3.49 s nutrients','切入细胞膜尺度，绿色营养数据包向黄色接收主体移动，供体 reserve 从 100% 降到 0%，接收体增亮。','尺度突然放大，视线转到两膜之间。','传递前缘。')
 ],code:['shape("eggplant")','transfer(you)','membrane: open'],exit:'给予的运动方向保持从左到右，接番茄的同构句式。'});
patch('S18',{status:'v7 局部样片已渲染',beats:[
 b('biology 局部 4.16 s，新概念','青紫退去，珊瑚色字符排成圆番茄，保留绿色萼片。','与茄子形成同构但不同颜色和形状的镜头。','轮廓身份。'),
 b('4.93 s tomato','字符平面变为珊瑚色粒子球体，旋转显出体积。','绕行方向与上一主体相反。','粒子球表面。'),
 b('6.31 s give / 6.73 s antioxidants','概念性电子供受模型：青色电子包从供体移到接收壳层，抵达后壳层产生波纹并由 unpaired 变 balanced；供体同时暗淡、库存下降。','从果实体积切到电子尺度，微距跟随传递。','电子抵达与壳层状态变化。')
 ],code:['shape("tomato")','transfer(you)','shell: unpaired -> balanced'],exit:'粒子壳层的振动留给后续声音模型；这里只是歌词意象，不是特定分子的科学模拟。'});
const emotion=segments.find(s=>s.id==='S23');emotion.status='v7 局部样片已渲染';emotion.beats[0]=b('0–1.87 s，两次条件','先出现中央 you；第二次条件进入时 me 出现，两主体对称拉开到 12.4 单位，所有终端使用面向镜头的平面。','由近景抬升到俯视看波的出发，随后沿已确认的镜头路径降到平视。','you → 两主体 → 波的相遇区域。');
segments.find(s=>s.id==='S24').status='v7 局部样片已渲染';
export const bible={...priorBible,title:'world.execute(me); / 全曲分段导演稿 v7',
 camera:priorBible.camera+' 焦点交接必须在可读停留后发生：旧层从清楚变模糊，新层先被对焦再承接穿面运动。三维深度纹理参与后处理，粒子、线、字符和终端都写入深度；底部歌词保持清楚。波干涉段用较深景深，以便比较波峰高度。',
 contrast:priorBible.contrast+' 情绪关键词可触发整幅画面的短反色，包括主体、背景、场内文字和字幕。dizzy / travel / deeply / stimulations / only / satisfaction / happy / execution / trapped / strange / nutrients / antioxidants / vibrations / completion 使用逐词触发的 0.08–0.16 秒反色；left 保留蓝黄红、统一终端配色和混音电音反相。',
 typography:priorBible.typography+' 本版使用 Windows Terminal 内的 PowerShell 标签、窗口控制和 PS 路径提示符；目录与读取命令使用 PowerShell 习惯。只保留最下方一条当前歌词的流式终端输出与光标，带辉光，无字幕背景板；不再显示上一行歌词。移除顶部 HUD。空间终端随相机朝向变化，保持可读。',
 identity:priorBible.identity+' 目录树、索引和记录用不同的排版结构表示；具体目录与字段是原创叙事道具。',
 timing:'四支样片沿用本地原音轨：travel 54.30–64.30、chorus 64.30–78.80、biology 78.80–86.30、emotion 108.55–123.55 秒；合辑共 47 秒，第三与第四支之间为选段跳转。逐词触发由 CTC 估计，时间分辨率约 60 ms 并有 80 ms 字符预备量；未宣称逐字人工听校完成。其余分段边界为导演设计。'
};
