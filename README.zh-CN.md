<div align="center">

# Sumrak

**一款宁静的浏览器，脚下就是太空。**

[English](README.md) · [Русский](README.ru.md) · 中文

[**下载 Windows 版**](https://github.com/nikitowa/Sumrak/releases/latest) · Windows 10 和 11，64 位

<img src="img/home.webp" alt="Sumrak 起始页：从轨道俯瞰星球" width="820">

**Sumrak 4 将于 2026 年 12 月 29 日发布。** 在此之前，上面的链接指向之前的 3.9 版。

</div>

*Sumrak* 意为“暮光”。起始页是从轨道看到的景象，星球边缘的暮光随真实时间变化，夜晚城市会亮起灯光。

Sumrak 4 基于 Firefox 引擎，之前的版本基于 Chromium。

## 星球

工作、音乐和其他一切都可以拥有自己的星球。每个星球都有独立的标签页、快捷链接、颜色和声音，你可以在它们之间飞行。其他星球的标签页会休眠，不再占用内存，而音乐继续播放。

<img src="img/music.webp" alt="带光环的音乐星球" width="820">

星球功能默认关闭，可在设置中启用。

## 功能

**更少广告。** 完整版 uBlock Origin 会在首次启动时自动安装。

**更省内存。** 不用的标签页会休眠，还可以为整个浏览器设置内存上限。启动游戏时，Sumrak 会安静下来。

**一键使用 Tor。** 紫色标签页通过 Tor 网络，普通标签页不通过。需要真正匿名时，请使用 Tor Browser。

**扩展。** 来自 Firefox 商店。

**密码。** Sumrak 可以记住密码，密码只保存在你的电脑上。

**轻松搬家。** 可以从 Chrome、Edge 等浏览器导入书签、密码和历史记录。

**自带工具。** 其中六个一开始就有：

| 工具 | 用途 |
|---|---|
| 声音 | 均衡器、每个标签页的音量、睡眠定时器 |
| 翻译 | 在你的电脑上翻译整个页面，文字不会发送到任何地方 |
| 笔记 | 直接在网站上高亮和贴便签 |
| 稍后处理 | 收起标签页，并在合适的时间返回 |
| 跳过片段 | 跳过 YouTube 视频中的口播广告 |
| AI | 在侧边面板中打开 Duck.ai、ChatGPT、Mistral 等 |

另外六个可在工具商店一键安装：截图、网站变暗、视频速度、阅读模式、把页面发到手机，以及专注。

## 有星球相伴的设置

每个部分都有自己的星球，历史记录和书签也有了独立页面。

<img src="img/settings.webp" alt="带有大星球的设置页面" width="820">

<img src="img/planets.webp" alt="星球设置" width="820">

**三种语言：** 中文、英语和俄语。

## 安装

1. 打开[最新版本](https://github.com/nikitowa/Sumrak/releases/latest)，下载 `.exe` 文件。
2. 运行它，无需管理员权限。

程序目前还没有付费证书签名，因此 Windows 可能会显示蓝色的“Windows 已保护你的电脑”窗口。点击“更多信息”，然后点击“仍要运行”。请只从本页面下载 Sumrak。

## 更新

Sumrak 会自动发现新版本，并在安装前询问你。每次更新都有作者签名，没有签名的文件浏览器不会接受。如果新版本无法启动，会自动恢复到上一版本。

## 须知

Sumrak 是一个年轻的业余项目，难免会出问题。如果遇到问题，请[提交 issue](https://github.com/nikitowa/Sumrak/issues)，说明你点击了什么，最好附上截图。

- 目前仅支持 Windows。
- 如果你之前使用 Sumrak 3.9，快捷链接、星球、书签和历史记录会一起搬过来，网站需要重新登录。
- 没有账号，也不收集统计数据。书签、历史记录、密码和设置都保存在你的电脑上。

## 致谢

Sumrak 建立在这些开源项目之上：[Firefox](https://github.com/mozilla-firefox/firefox)（MPL 2.0）、[uBlock Origin](https://github.com/gorhill/uBlock)（GPLv3）、[Bergamot Translator](https://github.com/browsermt/bergamot-translator) 与 Mozilla 语言模型（MPL 2.0）、[Tor](https://www.torproject.org)、[SponsorBlock](https://sponsor.ajay.app)，以及 Onest 和 Unbounded 字体。Sumrak 与 Mozilla 没有关联。包括 3.9 版在内的完整列表见[许可证页面](https://sumrak.space/licenses.html)。
