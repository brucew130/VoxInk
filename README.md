# 声笺 · VoxNote

[打开声笺](https://brucew130.github.io/shengjian/) · [English](README.en.md) · [反馈问题](https://github.com/brucew130/shengjian/issues)

声笺是一款在浏览器里运行的普通话语音转写工具。可以边说边看文字，也可以导入已有录音，校对后复制或导出 TXT。识别由 [TinyASR](https://github.com/dkaraush/tinyasr) 和 WebAssembly 在设备上完成，无需注册或提供 API 密钥。

**识别普通话，输出简体或繁体中文。** 点顶部的地球图标可以切换界面语言，包括简体中文、繁體中文、English、Français、Español、日本語和 Deutsch。界面语言与识别模型相互独立。

## 第一次使用

1. 用浏览器打开[在线应用](https://brucew130.github.io/shengjian/)。首次加载约 40 MB，建议使用 Wi-Fi。
2. 等待模型就绪，选择简体或繁体。允许麦克风权限后开始录音，或点音频文件图标导入录音。支持的格式取决于浏览器，建议先试 WAV 或 MP3。
3. 停止录音后可直接修改文字。再次录音会在文末另起一行，保留原文和修改。要另开一篇，点纸笔图标。
4. 点时钟图标浏览历史，按最近修改时间排列。垃圾桶按钮会先询问再删除。

## 安装与离线使用

| 设备 | 安装方法 |
| --- | --- |
| iPhone / iPad | Safari 打开链接，点分享，再选“添加到主屏幕” |
| Android | Chrome 菜单中选择“安装应用”或“添加到主屏幕” |
| 电脑 | 用 Edge 或 Chrome 打开，选择浏览器提供的安装选项 |

安装后请联网打开一次，等待模型和页面资源缓存完成。可断网重开验证。电脑与手机独立运行，扫码打开后，手机使用自己的模型，无需电脑保持开机。

## 数据与隐私

- 加载页面和模型时会访问托管站点。应用在本机处理音频，不上传录音或转写文本，也不保存原始录音。
- 文字记录保存在当前浏览器的本地存储中，重开时恢复上次文稿。不同设备、浏览器或域名之间不会自动同步。安装版与浏览器也可能使用不同的存储空间。
- 清除网站数据、结束无痕会话或系统回收存储空间可能导致记录丢失。重要内容请及时导出。长音频在解码时会占用较多内存，可分段导入。

## 本地运行与自托管

这是静态 PWA，无需构建或推理服务器。下载仓库后，在仓库根目录运行以下命令。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

在电脑浏览器打开 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)。直接双击 HTML 文件无法正常加载识别引擎。

部署到 GitHub Pages、Goodkit 或其他 HTTPS 静态站点时，保留文件之间的相对路径。服务器需允许约 37 MB 的单个模型文件，提供正确的 WebAssembly MIME 类型，并原样提供两个 `.gz` 文件。手机录音和离线缓存需要安全上下文。更新资源时请同步修改 `sw.js` 的缓存版本。

## 第三方组件

- [TinyASR](https://github.com/dkaraush/tinyasr) 提供语音识别引擎和中文模型。`engine.js` 改编自其网页示例，使用单线程 WebAssembly。见 [Apache 2.0 许可证](LICENSE-TinyASR.txt)。
- [Silero VAD](https://github.com/snakers4/silero-vad) 用于语音活动检测。见 [MIT 许可证](LICENSE-Silero.txt)。
