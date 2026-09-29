# MV 源码导航

从 [index.js](index.js) 进入：这里定义默认镜头、当前五个重制段落和统一加载方法。
播放器与离线渲染器共用相同 film ID；旧时间轴和已保存的剪接表仍可使用。

| 要修改的内容 | 实现位置 |
|---|---|
| 最新五段的动画与时间轴 | [versions/worldme-v13](versions/worldme-v13) |
| 共享 WebGL 世界、粒子、摄影机与基础故事 | [versions/worldme-v8](versions/worldme-v8) |
| 电路、感知、身份互换和系统崩溃等保留镜头 | [versions/worldme-v11](versions/worldme-v11) |
| 沙盒与终端表面组件 | [versions/worldme-v12](versions/worldme-v12) |
| 从全曲时间定位实际实现 | [最终 4K 剪接表](../../docs/worldme-v13/4k/source-map.json) |
| 完整渲染入口 | [full.mjs](../../scripts/render/full.mjs) |

`versions/` 保存可复现的版本实现，其中部分早期模块仍是最终版依赖，不能把整个目录视为废弃代码。
它们统一收纳在此处，日常开发通过上表和统一入口定位；后续替换共享组件时再逐步拆出独立模块，避免目录整理改变画面。

`../main.js` 负责播放器，`../render-resolution.js` 负责画布分辨率。这两者不包含具体镜头设计。
