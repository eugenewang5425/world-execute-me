# world.execute(me); — 代码生成的 4K 音乐影像

用终端、粒子、空间几何和程序化运镜，讲述一个程序从建立世界、学习爱到被沙盒困住的过程。

**原生 3840×2160 · 60 fps · 216.9 秒 · 13,014 帧**

> 光敏提示：画面包含快速反色、强烈闪烁、镜头抖动和高速切换。

## 这是什么

本仓库公开《world.execute(me);》MV 的动画源码、歌词时间轴、特效参数、分镜、制作方法与验收记录。画面由 **Canvas 2D / WebGL2 / GLSL** 逐帧计算生成，使用 OpenAI Codex 辅助编写与修订程序，未使用图像或视频生成模型。创意方向、歌词解读、分镜和审美调整由作者参与完成。

当前成片为 **V13**。它由不同迭代中保留的镜头组合而成：`src/mv/versions/worldme-v13/` 是最新重制部分，完整源码还依赖 V4–V12 的共享组件与保留片段。4K 脚本会从源码重新绘制整曲，不需要旧版本 MP4。

源码公开版本不包含原曲录音、参考视频、成片、逐帧缓存、模型权重、下载的第三方项目或其他视频实验。源素材请自行合法取得，作品与参考信息见 [CREDITS.md](CREDITS.md)。

## 先看哪里

日常使用从 `npm run preview` 和 `npm run render` 开始；修改镜头先看 [源码导航](src/mv/README.md)，查找工具先看 [脚本说明](scripts/README.md)。

```text
src/
  main.js              播放器与渲染桥
  mv/
    index.js           MV 统一入口与当前镜头列表
    versions/          各代镜头实现、共享组件和时间轴
scripts/
  render/              当前整曲与样片渲染
  build/               当前数据与音轨准备
  verify/              当前验收与目录检查
  lib/                 脚本公共组件
  archive/             按版本归档的旧工具
docs/                  分镜、制作方法和历史验收
```

版本实现集中保留在 `versions/`，因为最终成片仍调用其中的旧组件；旧构建脚本则独立收进 `scripts/archive/`，不再平铺在根目录。已保存的 film ID 与历史缓存名称保持兼容。

| 内容 | 入口 |
|---|---|
| 最新分镜 | [V13 分镜](docs/worldme-v13/SHOT-PLAN.md) |
| 镜头、公式与参数修改位置 | [V13 实现说明](docs/worldme-v13/README.md) |
| 从剧本到运镜、特效的经验整理 | [创作研究与制作方法库](docs/worldme-creative-atlas/README.md) |
| 原生 4K 渲染原理与验收 | [4K 说明](docs/worldme-v13/4k/README.md) |
| 全曲镜头来源 | [17 段剪接记录](docs/worldme-v13/4k/source-map.json) |
| WebGL 渲染器 | [world.js](src/mv/versions/worldme-v8/world.js) |
| 高分辨率画布适配 | [render-resolution.js](src/render-resolution.js) |

历史文档中的“方案”与“已实现”有区分。历史验收结果来自作者制作机器，不能视为当前电脑已通过验收；发布副本中的本机绝对路径已归一化。

历史 JSON 验收报告保留当时的文件名和哈希；查找当前源码时，以这里的目录导航为准。

## 安装与静音预览

基础预览需要 **Node.js 24 或更新版本**和支持 WebGL2 的浏览器。完整导出当前以 Windows x64、Chrome、NVIDIA GPU / NVENC 为基准，实测 RTX 5070 Laptop GPU。Python 仅用于可选的数据构建与验收。

```powershell
git clone https://github.com/eugenewang5425/world-execute-me.git
cd world-execute-me
npm ci
npm run preview
```

打开 `http://127.0.0.1:5177/`。默认显示开头镜头；没有音轨时会使用静音预览。以下地址可分别查看镜头：

- `/index.html?film=worldme-v13-opening`：终端开机、沙盒创建、并行空间穿梭。
- `/index.html?film=worldme-v13-geometry`：维度、圆、正弦、切线、限制函数与电流。
- `/index.html?film=worldme-v13-training`：迭代轨迹逼近限制函数。
- `/index.html?film=worldme-v13-execution`：光标增殖与多语数字。
- `/index.html?film=worldme-v13-love`：曲线、心形、空间回收与最终撞击。
- 在参数末尾加 `&scale=2`，用原生 4K 画布预览。

空格播放/暂停，方向键逐帧移动，Shift + 方向键移动十帧。不要直接双击 `index.html`，ES 模块需要通过本地 HTTP 服务加载。

## 准备自己的合法音源

项目的词级时间轴基于一条 **216.9 秒、48 kHz、双声道、16-bit PCM** 的音轨。不同发行版本或开头留白可能造成错位；请自行检查时间对齐。原制作音轨的校验值保存在 `docs/assets-local-manifest.json`，仓库不提供下载。

将合法取得并对齐的音轨放在 `src/mv/versions/worldme-v8/full.wav`，然后执行：

```powershell
npm run prepare:audio
```

这个脚本只按既有时间表切分 V9–V13 预览音轨，不下载音乐，不改动歌词时间轴和视觉参数。全曲 4K 导出仅需 `full.wav`，不需要所有预览片段音轨。

## 渲染

先输出少量静帧检查构图：

```powershell
node render.mjs --film=worldme-v13-geometry --scale=2 --stills=5,10,15 --out=output/stills
```

整曲渲染：

```powershell
npm run render
```

输出 `output/worldme-v13-full-4k.mp4`。脚本使用 H.264 NVENC 和 AAC，支持按完成片段续渲。可通过 `MV_CHROME` 指定 Chrome 路径，`MV_REQUIRE_GPU` 指定渲染器必须包含的设备名称，`MV_WORKERS` 调整并行页面数。例如：

```powershell
$env:MV_REQUIRE_GPU = 'NVIDIA'
$env:MV_WORKERS = '2'
npm run render
```

预览不要求 NVIDIA；当前整曲导出使用 NVENC，需要支持该编码器的 NVIDIA GPU。历史渲染、分析和验证脚本可能还需要各版本本地音轨、字体、Python 环境或旧帧缓存，具体以对应文档为准。

## 画面中的主要机制

- **创建与回收**：八个同型沙盒、平面到波面、5,616 个并行空间；结尾再次回看同一空间语言。
- **连续几何**：滚动圆与摆线、sin/cos 投影、三维波面、切线、指数约束与电流形变。
- **感知与等待**：电路和细胞膜、电压/电流/膜电位示意、双源干涉、逐渐失序的 `await you`。
- **理解与崩溃**：粒子坐标收敛为 LOVE、32 层递归与反向传播、数值溢出、NaN 和代码列坠落。
- **执行与爱**：1→4096 节点的空间增殖、层间传光、能量球、五种曲线与隐式心形曲面。
- **未能逃出的尝试**：退光、散点、边界回收、最终光标碰撞，裂纹和数据矩阵仍留在屏幕内。

生理过程、神经网络与系统行为包含艺术化表达。画面中的删除、错误、执行和权限操作均为动画字符串，不执行真实系统操作。

## 发布说明

这是制作工程的精选源码发布分支。本地完整开发历史与独立实验未一并公开，代码来源提交及文件清单见 `publication-manifest.json`。本仓库未附带开源许可证；音乐、歌词、参考作品和各依赖的权利与许可分别归其相应权利人。
