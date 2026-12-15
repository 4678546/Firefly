---
title: "Hello, Sakura's Blog：一个安静折腾的小角落"
slug: hello-sakura-blog
published: 2026-12-14
pinned: true
draft: false
category: "随笔"
tags:
  - Astro
  - 博客
  - 建站
description: "Sakura's Blog 建站说明：基于 Firefly 主题搭建，记录平时拉着 AI 一起折腾的小东西和日常碎碎念。"
---

把默认演示内容一点点清理干净之后，**Sakura's Blog** 总算是有点自己的样子了。

平时 Sakura 算是一个比较安静、稍微有点社恐的人，不太习惯在热闹的平台长篇大论。建这个小站的想法其实很简单，就是想留一个能随时翻看、也算属于自己的角落，用来放平时写代码、折腾工具和日常看东西时记下来的零碎笔记。

## 站在现成的肩膀上

这个站并不是从零手敲出来的。框架用的是静态站点生成器 [withastro/astro](https://github.com/withastro/astro)，博客主体直接采用了开源主题 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)（它基于 [saicaca/fuwari](https://github.com/saicaca/fuwari) 二次开发）。

Firefly 本身已经把 `Swup`（让页面像单页应用一样无刷新切换的工具）和 `Pagefind`（不用后端也能用的纯静态全文搜索）都配好了，对不太想花精力在前端基建上的人来说非常省心。

至于站点里的个人信息清洗、全屏开屏接入，还有导航栏里那个中/英/日三语界面切换，具体代码实现**主要是靠 AI 协助完成的**。Sakura 自己做的事，基本就是出出主意、盯一下画面顺不顺眼、遇到不合适的地方再让它返工修改。本来只是想“稍微试着改两行看看”，结果拉着 AI 越改越上头，就变成了现在这样。

## 关于那个开屏和界面取舍

进站时看到的全屏开屏，调用了之前在 GitHub 托管的纯 TypeScript 动效包 [bocchi-misayos-ui](/projects/bocchi-misayos-ui/)，而它的视觉排版、动效曲线和角色贴图素材，全部 1:1 移植自上游仓库 [baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)（素材遵循上游的 CC0-1.0 协议）。

中间其实走过一点弯路：最早尝试把这套舞台塞在首页最上方占满整屏，后来发现实在太抢正文的风头了，而且会把原来好好的壁纸和导航栏顶下去。最后干脆收成了一层独立的**全屏开屏幕布**——只在打开首页 `/` 的首次会话时出现一次，从文章直链点进来就不会被打扰；平时如果想再看一遍，点一下顶部导航栏的小星星按钮就能重开。

另外顺手让 AI 复用 Firefly 自带的三语字典，做了一个轻量的客户端 UI 切换（只改导航、侧边栏和按钮文案，不动文章正文），这样在开屏里切完语言进入博客时，界面也不会显得太割裂。

## 以后大概会放些什么

这里大概不会有什么高深莫测的技术教程，主要会慢慢记录这些内容：

- **日常开发与折腾记录**：平时写 Java / Vue 相关东西时踩到的坑，或者拉着各种 AI Agent 协作做小工具的复盘；
- **个人小项目**：比如 `bocchi-misayos-ui`、`everything-mcp` 这类在折腾过程中顺手攒出来的东西；
- **安静的日常**：偶尔记录一点平时喜欢的作品、音乐和生活里的零碎想法。

如果你刚好逛到这里，希望这个小角落能让你觉得安静又舒服 ^ω^。

## 开源致谢

最后再认真感谢一下让这个博客能这么快搭起来的开源项目与原作者们：

- **站点框架**：[withastro/astro](https://github.com/withastro/astro)
- **博客主题**：[CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)（基于 [saicaca/fuwari](https://github.com/saicaca/fuwari)）
- **开屏视觉与素材上游**：[baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)

::github{repo="CuteLeaf/Firefly"}
