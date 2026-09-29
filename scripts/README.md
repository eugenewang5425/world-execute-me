# 工具按用途归类

在仓库根目录运行命令。通常只需要下列入口：

| 命令 | 用途 |
|---|---|
| `npm run preview` | 浏览器预览 |
| `npm run render` | 最终版整曲原生 4K 渲染 |
| `npm run render -- --plan` | 仅展开最终剪接表，检查所有段落来源 |
| `npm run render:frames -- --film=worldme-v13-geometry --scale=2 --stills=5,10` | 少量静帧检查 |
| `npm run render:studies` | 最新五段的 1080p 样片 |
| `npm run verify:browser` | 最新镜头的浏览器行为检查 |
| `npm run verify:layout` | 检查源码引用和目录迁移 |
| `npm run prepare:audio` | 从自备音源切分预览配乐 |

- `render/`：当前整曲、样片和 1080p 剪接工具。`full.mjs` 从源码生成全曲，`assemble-hd.mjs` 则依赖已渲染的片段。
- `build/`：当前版数据构建脚本；会重建部分时间轴和效果参数，普通预览不需要运行。
- `verify/`：当前版浏览器、编码、节奏及复核工具。涉及成片的检查需要先完成相应渲染。
- `lib/`：脚本公共路径工具，确保脚本位置变化不会改变音轨、文档和输出位置。
- `archive/v*/`：旧版构建、渲染、研究和验收脚本，按代收纳，仅在复盘时使用。它们可能依赖未发布的本地素材。

版本号仍保留在片段 ID、时间轴和缓存文件名中，以兼容历史剪接与验收记录。不要为了名称整齐而混用不同版本的缓存。
