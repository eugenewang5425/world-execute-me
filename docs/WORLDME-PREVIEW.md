# world.execute(me); — Visual study 001

15 秒风格样片，1920×1080，30 fps。方向：代码终端、故障艺术、数字爱情。

## 成片

- `output/worldme-preview.mp4`：H.264 + AAC，可直接播放。
- `output/worldme-preview-stills/`：五个镜头的检查静帧。
- 原有 `output/world-execute-me.mp4` 与 `src/mv/versions/worldme/` 保留。

## 分镜

| 样片时间 | 画面 | 动作 |
|---|---|---|
| 0–2.4 s | 建立连接 | 终端逐字输入，连接圆环呼吸，进度线延伸 |
| 2.4–6.8 s | a world for two | 数据从散点汇成青红双色心脏，绕轴转动，随音轨 RMS 脉动 |
| 6.8–10.6 s | you === null | 青色逐渐被警报红替换，两侧粒子分离，局部扫描线错位 |
| 10.6–12.6 s | world.execute(me); | 中央打字，与 “even if it breaks me.” 构成视觉隐喻 |
| 12.6–15 s | 歌名落版 | 微小心脏继续跳动，末尾 0.4 秒淡出 |

画面文字是原创叙事短句，不是歌词字幕。使用 Canvas 2D 逐帧生成，3D 心形由参数曲面与透视投影生成，所有随机为确定性。没有使用其他 MV 的画面。

## 音轨

使用项目已存在的 `.tools/ref/song.wav` 中 **64.000–79.000 秒**，保留速度与音高；首尾做极短淡入、0.45 秒淡出。该文件为此前参考视频提取的 22,050 Hz 单声道音频，成片重采样为 48 kHz 不代表恢复原录音音质。正式版可换清晰母带后重新对轴。

歌曲：Mili — world.execute(me);。官方作品入口：https://www.youtube.com/watch?v=ESx_hy1n7HA 。音乐版权归原权利人。

## 复现

在项目根目录执行：

```powershell
node scripts/archive/prototype/build-worldme-preview.mjs
node render.mjs --film worldme-preview --frames=0:450 --workers=4 --out=output/worldme-preview.mp4
```

`--frames` 使用断点续渲。修改画面后，要换一个新的 `--frames-dir` 输出目录，避免复用旧帧。例如 `--frames-dir=frames-worldme-preview-v2`。

源文件：`src/mv/versions/worldme-preview/anim.js`；时长与音频截取位置：`timeline.js`；音频幅度与瞬态由 `scripts/archive/prototype/build-worldme-preview.mjs` 从截取音频生成到 `signal.json`。

预览入口：本地服务的 `/index.html?film=worldme-preview`。
