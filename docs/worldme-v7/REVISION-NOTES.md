# v7 样片与实现记录

- 四支带音频样片：穿越与记忆 10 秒、给予与执行 14.5 秒、生物给予 7.5 秒、共振与失联 15 秒。合辑 47 秒；不是全曲成片。
- AD 位于 (0.382W, 0.382H)，BC 位于 (0.618W, 0.618H)。两者白色辉光、先后出现；年份逐帧从现代倒退到公元前，不停留为固定数字。
- dizzy 到隧道只使用一个参数曲面，连续挤出纵深。deeply 依次显示命令、目录树、ls 清单 / 编号索引、JSON 记忆记录。
- you 先在中央出现，me 随后出现，镜头抬升，两者对称分开。空间终端始终面向镜头。
- 顶部 HUD 和底部背景板已移除；歌词只留一条流式输出及光标。粒子与字符有辉光。
- 关键词触发整幅反色，具体词与持续时间在 anim.js 的 keywordDurations。left 的既有统一配色与电音触发保留。
- DOF 使用三维深度纹理和 32 次采样，最大散焦半径 22 像素；deeply 的焦点先于穿面移动，形成“清楚 → 失焦 → 新层清楚”。波干涉段保留较深景深。
- 所有终端采用 PowerShell 风格：标签、窗口控制、PS 路径提示符；目录使用 tree /F、Get-ChildItem，文件使用 Get-Content。
- chorus 后 7.1 秒保持同一空间：绕行共享轨道 → 贴近矩阵 → 穿入纵深 → 发现边界 → 反向绕行。相机 z 从 +10 到 -11，改变观察距离与速度，并在两个 strange 处转向；场景没有用循环匀速自转延长时长。

## 原创与参考

重新抽查本地参考视频的 18 个时间点，并顺序比较 64–76 秒的镜头发展。重点是保持主体身份同时换观察距离：先看到整体轮廓，再贴近表面，继而利用近处快速掠过、远处缓慢移动的视差揭示空间。只借鉴留白与密度交替、轮廓可读性、宏观构图与微观字符细节共存、黑白底切换的节奏。未将其帧、纹理或现成镜头放入本片。

[用户提供的代码转录页](https://estertion.win/2016/06/world-executeme/)用于核对语义：给予后自身资源重置、前段请求执行与结尾执行自身的区别、先释放并移除 you 再反复寻找。页面中的年代参数仅作为历史刻度参考，最新镜头采用连续倒数。转录不是经过编译验证的完整软件，不能由此证明“整首零语法错误”。本片的终端目录、内存字段与 agent 等待状态属于原创视觉表达。

前次用户评论区解读保存在 [创作笔记](../worldme-v6/CREATIVE-NOTES.md)，作为意象参考，不作为 Java 机制或历史事实的证明。

## GPU 与交付验证

旧 v6 QA 记录的实际 GPU 为 Intel Graphics；旧 MP4 使用 libx264 CPU 编码。现已为 WebGL 请求 high-performance，并为本项目离屏浏览器设置高性能 GPU 偏好。运行时读取实际 ANGLE renderer，指定 require-gpu=NVIDIA 时不满足就报错。编码显式使用 h264_nvenc，GPU 的选择与编码器分别验证，不用“已开启硬件加速”替代证据。

```powershell
node render.mjs --film worldme-v7-travel --frames=0:600 --frames-dir=output/frames-v7-travel-focus --workers=2 --encoder=h264_nvenc --require-gpu=NVIDIA --out=output/worldme-v7-travel.mp4
node scripts/archive/v7/verify-worldme-v7.mjs
node scripts/archive/v7/finalize-worldme-v7.mjs
```

有画面修改时必须用新的 frames-dir，避免断点续渲读入旧帧。每支 MP4 附带 render.json，记录实际 GPU、编码器与帧数。

检验包括逐词附近抽帧、重复跳转、深度渲染状态、单行字幕、年代位置及单调变化、关键词整体反色、失联电音反相、全片解码、帧数与音画时长。NVIDIA 重复绘制偶有极少像素 1/255 的舍入差异，报告同时保留精确哈希是否相等与像素差，不能声称逐字节完全确定。

歌词对齐来自 CTC 估计，尚未逐词人工听校。GPU 利用率可能仍不高：逐帧读回、PNG 编码与写盘仍包含 CPU 工作，不人为增加无用负载来抬高利用率。
