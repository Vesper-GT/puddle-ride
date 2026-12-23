# Puddle Ride · 奶蛙兜风记

Ring the bell on a seaside bike ride. The duck on the back answers first. The frog gets the last laugh.

沿海骑一段，按一下车铃。先听后座的小鸭搭腔，再看奶蛙笑起来。

**[Ride now · 在线骑行](https://vesper-gt.github.io/puddle-ride/)**　·　[Offline HTML · 离线下载](https://github.com/Vesper-GT/puddle-ride/raw/refs/heads/main/奶蛙兜风记.html)　·　[Release notes](CHANGELOG.md)　·　[MIT](LICENSE)

[![The frog pedals a red bicycle past a lighthouse with a little duck on the back](media/ride.jpg)](https://vesper-gt.github.io/puddle-ride/)

## First ride

The bike moves on its own. Press **Space** for the bell, **J** to hop and **C** to cycle through five views. Hold **W** to speed up or **S** to slow down. Use **A/D** to steer. Drag to orbit, scroll or pinch to zoom. **P** pauses the ride so you can frame a shot. **M** toggles sound.

<details>
<summary>See the pedal cycle · 查看踏板循环动图</summary>

![A looping side view of the rider and passenger](media/pedals.gif)

</details>

The interface is in Chinese. Open the offline HTML in a WebGL browser. No install or network connection is needed after download.

## Build and test

Use Node.js 20 or later. No package installation is needed for these two commands.

```sh
node build.js
node --test test/offline.test.js
```

Follow the motion from [ride.js](src/ride.js) to the chain in [bike.js](src/bike.js) and the rider in [frog.js](src/frog.js). To report a problem, [open an issue](https://github.com/Vesper-GT/puddle-ride/issues/new) with your browser, device, steps and expected result. Please mention whether it happens with sound on or off.

## 快速开始

双击 **奶蛙兜风记.html**，在启用 WebGL 的浏览器里打开。页面会自动骑行。先按一下黄色的「叮铃」，听车铃、鸭叫和三声笑。也可以用右上角的喇叭单独控制声音。运行时无需联网。

## 操作

| 动作 | 操作方法 |
| --- | --- |
| 围着奶蛙转、拉近镜头 | 拖动、鼠标滚轮或双指缩放 |
| 按铃 | 空格或「叮铃」 |
| 加速、减速 | 按住 W 或「按住加速」，S 减速 |
| 左右转向 | A、D 或方向键 |
| 跳一下 | J 或对应按钮 |
| 切换机位 | C 循环，1 到 5 直接选 |
| 暂停和继续 | P，暂停时仍可移动镜头 |
| 开关声音 | M |
| 隐藏或显示按钮 | H 或双击画面，Esc 恢复 |
| 保存照片 | 右上角相机，保存不含按钮的 PNG |

## 从源码生成

在解压后的目录中运行 `node build.js` 即可生成独立 HTML。构建只依赖 Node.js 和随附的 Three.js r160，许可见 `vendor/LICENSE`。

* `src/frog.js` 按一组横截面生成身体，沿高度混合头部转动。四肢根据车把和踏板的位置弯曲，眼睛和嘴形跟随面部曲面。
* `src/bike.js` 根据行驶距离计算轮轴、牙盘、踏板和链节的位置。
* `src/ride.js` 定义动作节拍、五个机位和短片分镜。`src/audio.js` 合成配乐、铃声、鸭叫和笑声。
* `src/world.js`、`src/village.js`、`src/horizon.js`、`src/plants.js` 构造海面、街景、天空与花草。`src/duck.js` 控制后座乘客。
* `src/app.js` 连接相机、操控、声音与拍照。

可选的测试和导出脚本在 Windows 上使用 Edge、Node.js 26 和 Playwright 1.62.1。动图导出另需 sharp 0.35.6。依赖齐备后，在项目根目录执行下列命令。

```sh
node build.js
node test/check.js
node test/film.js
node test/sticker.js
```

`test/check.js` 检查断网加载、交互、图片保存和不同视口的布局。`test/film.js` 以每秒 30 帧渲染 24 秒的 1920 × 1080 画面，用 WebCodecs 编码 H.264 和 AAC，并在浏览器中检查播放。需要浏览器具备相应编码能力。`test/sticker.js` 导出 320 × 320、48 帧循环的透明 GIF。

## Credits and license · 参考与许可

The source code is released under the [MIT License](LICENSE). Three.js r160 retains its [own MIT notice](vendor/LICENSE). The character design references the community archive linked below. This project does not grant rights to third-party character designs or reference images.

本项目自写代码采用 MIT 许可。角色外形参考了社区整理的[奶蛙三视图和表情档案](https://works.cohub.live/w/157e937b-95da-4c17-add4-f916e37c3574/milk-frog-museum/1980bbadcb26/content/index.html)。模型、贴图、音乐和音效由代码生成。仓库没有打包参考网站的图片或视频，代码许可不涵盖第三方角色设计或参考图。
