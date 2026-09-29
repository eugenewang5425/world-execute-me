# V9 三组学习修订：交付记录

2026-09-29。本轮为局部学习与修订，共 45.7 秒；V8 整曲保留，其余分段的待改项见 [AUDIT.md](AUDIT.md)。不将局部完成表述为整曲重做完成。

## 成片

| 文件 | 原曲时间 | 时长 / 帧数 | 合集起点 |
|---|---|---|---|
| `output/worldme-v9-geometry.mp4` | 34.2–49.5 s | 15.3 s / 918 | 0:00 |
| `output/worldme-v9-execution.mp4` | 152.9–167.0 s | 14.1 s / 846 | 0:15.3 |
| `output/worldme-v9-love.mp4` | 182.3–198.6 s | 16.3 s / 978 | 0:29.4 |
| `output/worldme-v9-studies.mp4` | 三段顺序拼接 | 45.7 s / 2742 | — |

均为 1920×1080、60 fps、H.264、48 kHz 立体声 AAC。合集不加额外转场，音轨直接由三个对应 PCM 段拼接，避免使用有编码延迟的 AAC 段作为拼接时间基准。

三段实际 WebGL renderer 均返回 **NVIDIA GeForce RTX 5070 Laptop GPU / D3D11**，编码使用 **h264_nvenc**。这证明空间图形与编码使用了独显；2D 字体和图表仍包含 Canvas CPU 工作，并非整个管线都在 GPU 上运行。

## 验证与限制

- `output/worldme-v9-delivery-qa.json`：三个片段及合集均通过 ffprobe 检查和 FFmpeg 完整解码；音视频时长相符。
- `output/worldme-v9-qa.json`：550 个浏览器采样检查点，无脚本错误；普通内容景深关闭、歌词单行未超框。297 个受困段时间点，每点检查 me 可见核心的 96 个表面样本，均留在边界内。
- `output/worldme-v9-review-qa.json`：三段切换、单帧步进、同步时间、页面宽度与实际播放检查通过。一次播放采样的参考/修订时间差约 0.0175 秒。
- `output/v9-encoded-check/`：从最终 MP4 解码抽取 29 个关键画面，检查构图、文字重叠、内外关系、近景及全景。已修正 you 标注与 LOVE 的重叠、多视图初期节点亮度。
- 多视图合成增加显式画布读回；反色帧的歌词同步使用深色。`scripts/archive/v9/verify-worldme-v9-pixels.py` 对交付文件每帧检查字幕区域的像素动态范围，用于发现缺失合成和低对比帧，不作为画面审美或歌词准确率的评分。
- 参考观察：完整解码 6506 个源帧，对选定段落 5531 帧分析变化；184 张逐秒画面通览，受困段额外逐源帧观察 103 张。**不是人工逐帧审阅完整歌曲。**
- 歌词沿用已有对齐数据。没有声称本轮重新人工听辨每个词的发音边界。数学检查、无解码错误不等于节奏及审美已经定稿。

## 复现

```powershell
node render.mjs --film worldme-v9-love --frames=0:978 --frames-dir=output/frames-v9-love-new --workers=2 --encoder=h264_nvenc --require-gpu=NVIDIA --out=output/worldme-v9-love.mp4
node scripts/archive/v9/verify-worldme-v9.mjs
node scripts/archive/v9/package-worldme-v9.mjs
node scripts/archive/v9/verify-worldme-v9-review.mjs
```

源文件：`src/mv/versions/worldme-v9/anim.js`（三段）、`heart.js`（边界与碰撞）、`timeline.js`（截取范围）、`music.js`（对应音轨）。修改视觉后使用新的 frames-dir，避免复用旧 PNG。

直接打开 [review.html](review.html) 可对照参考与修订，并展开 V8 反例；只让修订视频发声。参考只供比较，不将其画面素材嵌入修订成片。
