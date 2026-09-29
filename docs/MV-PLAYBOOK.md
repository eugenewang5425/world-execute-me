# MV-PLAYBOOK — 音乐视频/长片创作手册

从两个参考项目提炼的方法论，供后续长片/歌曲 MV 使用。
参考 A：B 站 Opus 5.5 版《world.execute(me);》（13015 帧，Three.js/WebGL2+GLSL，简介见下）
参考 B：[JohnHeibel/PDoomVideo](https://github.com/JohnHeibel/PDoomVideo)（1393★，Opus 5.5 MV 源码，核心文档已入库本目录：ANIMATION_GUIDE.md / STORYBOARD.md / render.mjs / timeline.js）

## 一、叙事结构

- **章节制**：全片按歌词/主题切章节，一章一个源文件，一章一个主视觉概念。
  B 站片 30 章（开机→定义→电与时间→副歌→万物皆点→互换→振动→非法参数→崩溃→处决→LOVE→关机），
  每章绑定**真实公式/科学事实**（V−E+F=2、克拉尼图形、向日葵 137.508°、Transformer 注意力、
  薛定谔叠加……）——"公式即画面"，可信度和观赏性同时成立。
- **副歌复用**：副歌镜头做成参数化模板（换色/换内容），观众获得结构感。
- **故障也是素材**：B 站片"非法参数"一章直接用引擎实时抛出的真实报错与调用栈；
  IEEE-754 精度丢失 → Infinity → NaN 也是一幕。渲染事故不删，转化为叙事。
- **帧数叙事**：fork 炸弹 `:(){ :|:& };:` 一章，进程 1→4096，**切镜速度随之翻倍**——
  结构本身表达指数增长。
- **首尾闭环**：关机 = 开机序列倒放；N: 262144 → 1。

## 二、工程组织（PDoomVideo 模式）

- `src/ch/cXX_name.js` 一章一文件，IIFE 包裹防命名冲突；
  `chapter(name, start, end, [[t, shotFn], ...])` 注册，shot fn 是 `(t, lt, dur)` **纯函数**、画完整帧。
- **共享文件冻结**：core/timeline/cast/props 只读；子代理只改自己的章节文件，
  发现共享 bug 上报不修——多代理并行不互相踩。
- **两份先行文档**（模型自己写、给并行子代理用）：
  `STORYBOARD.md` 逐镜头分镜（含每章调色板）；`ANIMATION_GUIDE.md` 风格与 API 契约。
- **两代迭代**：第一代自由发挥（legacy/），看完后给明确方向（笔刷质感/转场衔接/每镜有趣）重做第二代。
- **约束极简**：PDoomVideo 只给了两条创作方向（用 Clawd 角色 + 每句歌词有趣的可视化和转场），
  其余全由模型创意。**方向少而硬，比长清单更出活。**
- **性能预算写进契约**：≤2.5s/帧（上限 4s），成本主要来自 fill 形状数量——少而大，胜过多而小。

## 三、渲染工程（本仓库 render.mjs v2 已落地）

| 能力 | 用法 | 来源 |
|---|---|---|
| 并行 worker 池 | `--workers=4`（同一浏览器多 page，共享 GPU） | PDoomVideo |
| 断点续渲 | `--frames=100:140`（已有帧自动跳过） | PDoomVideo |
| 接触表自检 | `--sheet=1.0,2.5,4.0`（拼图 + 打印 ms/帧） | PDoomVideo |
| 静帧抽查 | `--stills=1.0,4.0` | PDoomVideo |
| GPU flags | `--use-angle=d3d11 --enable-gpu-rasterization` | PDoomVideo |
| 原子写帧 | `.tmp` → rename，防半帧 | PDoomVideo |

自检纪律（ANIMATION_GUIDE 原文）：检查每个 shot 的首帧/尾帧/中间几帧、
关键 hit 前后 0.1s 的运动连续性、进出转场、字幕遮挡区。

## 四、质感差异化路线

- **p5.brush 水彩笔刷**（PDoomVideo）：wash/fill/bleed/hatch 四层绘制模型 +
  `jit()` 12fps 重播种的"手绘沸腾"线——画风与纯矢量截然不同。
- **GLSL shader**（B 站片）：光线步进的晶格巨构、频谱城市—— Three.js/WebGL2 路线，
  适合单帧万级细节；需要真 GPU 无头渲染。
- **官方 3D 借力**（docs/vibe-motion-skills/）：3D-Chladni `--audio` 音频驱动粒子、
  threejs-earth 地球航线、鱼眼 shader——clone-and-export，不自研。

## 五、成本模型（B 站片公开数据）

总 token 13.06 亿，其中 **cache read 占 97.6%**（1.27G read / 7.3M output）——
长会话迭代+缓存命中是大体量动画的正确姿势；按 API 挂牌价折算约 570 美元。
启示：优先在同一会话内持续迭代（缓存命中），子代理共享长上下文。

## 六、版权红线（B 站片示例做法）

配乐注明词曲版权方 + 引用官方 Copyright Guidelines + 标注非营利二创 + AI 生成声明 +
画面由程序逐帧计算生成（未使用生成模型）。商用前必须换 CC0/授权音乐。
