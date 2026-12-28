# Orbital Lanterns | Three.js patrol

## 星港巡灯艇 · 岔路选择｜Three.js 0.180.0 · 俯视角射击 · 中等

一套完整开发题，版本 1.0.0。brief/task.md 为原始委托与逐项判据。starter 为能启动、保留交互入口的未完成工程，reference 为可玩参考成品。运行 python tools/student.py ../student.zip 可另行生成不含答案和判分器的起始包。

使用 Windows 桌面 Chrome、Python 3.11.9。源码为可直接运行的静态构建，无编译、无 CDN。自动验收另用 Node.js 24.24.0、Playwright 1.62.1 和本机 Chrome。可在解压根执行 npm install --no-save --package-lock=false playwright@1.62.1，手动服务须先停掉。 从解压根目录执行 `python -m http.server 8080 --bind 127.0.0.1`。打开 http://127.0.0.1:8080/reference/ 。起始场景在 /starter/，/tests/ 可选择两个版本运行全部并导出 JSON。

## 实测操作与验收

正式出航后先等到超时并重试。保持初始航向向右瞄准金标，间隔至少 20 帧各开一炮，同射线首发只消灭近标。按 1 射蓝标结算 60 分。重新开局清除金标，按 2，右行约一秒到圆台按 E，瞄准上层两个紫标分别射击，结算 120 分。未升空射紫标无分，两种奖励不能叠加。

reference/model.js 是规则实现，tests/cases.json 保存连续输入和独立判据，tests/success.json 与 tests/failure.json 可单独查路线。acceptance.csv 按步骤记录初态、输入、判据、实值与通过标志，evidence/snapshots.json 保存关键状态与字段差异。 需要 WebGL 2，evidence/transforms.json 保存相机、网格变换和着色器程序数。 playtest/rubric.csv 给出四维评分。

agent/play.md 给出初态、按键、反例和重试路径，rubric.csv 逐项关联题面与实测。核心 40、流程 30、边界 20、反馈 10，本次 100/100。至少 90 分且可启动、可完成、可重开三项必过。另核验根目录 rubric.csv 的五项证据和权利条件。 evidence/reference.json、evidence/negative.json、evidence/starter.json 分别是参考、单处改错和未完成工程的实测，后两组用于检验判分器。evidence/run.mp4 与 evidence/play.json 为受控试玩记录。在浏览器的固定步模式发送按键、瞄准及等待事件，按操作采样画面，长时间等待有压缩。 evidence/changes.md 记录改版与反馈。检查方向键时发现输入表缺少移动映射。补齐四方向并加入实际按住右键的检查。另把冷却余帧放到艇位旁，便于区分未命中与尚不能射击。

![画面](evidence/start.png)

## 分发与验收

只给解题者起始包。根目录运行 `python tools/student.py ../student.zip`，输出文件名需空闲。脚本按清单复核哈希，仅收录题面、起始场景、相关运行依赖与权利附件，排除参考解、外置判分器和记录。完整仓库给出题方使用，正式盲测请另外保存未公开的输入。

[原始任务](brief/task.md) · [试玩与评分](agent/play.md) · [逐项判分](rubric.csv) · [改版记录](evidence/changes.md) · [操作录像](evidence/run.mp4)

自动复核依次运行参考版、单处改错的对照和未完成的起始版。只在第一组全对、第二组准确检出指定错误、第三组暴露缺失规则时才通过。独立复核默认写入临时目录，归档样本在 evidence 下。

## 独立复核

浏览器试玩和网页验收无需打包或 npm。自动复核使用 Node.js 24.24.0、Playwright 1.62.1、桌面 Chrome 和 PATH 中的 Python。可在独立工具目录运行 npm install playwright@1.62.1，把 NODE_PATH 设为该目录的 node_modules。先停止手动服务并保持该端口空闲，使用本机 Chrome 正式版通道。缺少中文请安装系统中文字体，若模块无法加载请检查 Python 版本与 .mjs 的 JavaScript MIME 类型。

从仓库根目录执行，以下为运行记录。

```text
$ node tests/verify.cjs
win32 10.0.19045 Node v24.24.0 Playwright 1.62.1 Chrome 159.0.8154.113 Python 3.11.9
reference 18 checks | failed 0 | first none
negative 18 checks | failed 1 | first R2.near.score
starter 18 checks | failed 14 | first R2.near.targets.0.hp
ORBITAL LANTERNS 1.0.0
Three.js r180 WebGL 2 | shaders OK
Live inputs, pause, two viewports, JSON export | outside requests 0 | errors 0 | PASS
```

[来源及授权](SOURCES.md) · [逐文件 SHA-256](SOURCES.csv)
