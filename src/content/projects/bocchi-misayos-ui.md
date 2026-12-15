---
title: "bocchi-misayos-ui"
slug: bocchi-misayos-ui
published: 2026-12-15
draft: false
order: 100
status: "published"
image: "images/bocchi-misayos-ui.jpg"
description: "纯 TypeScript Canvas 2D 动效与 UI 引擎，1:1 复刻 SplashUI / Misayos / Poulsen 舞台与链式贝塞尔动画，内置零编译依赖的 Vue 3 与 React 18/19 适配器。"
tags:
  - TypeScript
  - Canvas 2D
  - Vue 3
  - React
link:
  - label: "GitHub"
    icon: "fa7-brands:github"
    value: "https://github.com/4678546/bocci-template"
  - label: "在线预览"
    icon: "material-symbols:open-in-new"
    value: "https://4678546.github.io/bocci-template/demo/preview.html"
  - label: "npm"
    icon: "simple-icons:npm"
    value: "https://www.npmjs.com/package/bocchi-misayos-ui"
---

`bocchi-misayos-ui` 是一个零运行时依赖的纯 TypeScript Canvas 2D UI 与链式三次贝塞尔动效引擎，在 Web 端 1:1 还原了上游 [baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5) 的视觉与动画表现，并提供标准 ESM 编译的 Vue 3 与 React 18/19 预集成适配器。

## 核心特性

- **两段式开屏衔接**：`SplashUI`（`#1F1F1F` 背景、`destination-out` 精灵镂空进度条、呼吸提示）点击后通过 `cubic-bezier(0.9, 0, 0.1, 1)` 将 Logo 飞入主菜单目标区域。
- **`Misayos` 与 `Poulsen` 双舞台**：包含 48° 局部百叶窗、黑胶唱片旋转、3-pass 扩张白边立绘、9 颗二次贝塞尔方块以及可悬停自动锁定（`pinOnHover`）的右侧抽屉。
- **三语切换与主视觉保护**：支持 `en` / `zh-CN` / `ja-JP` 实时切换交互菜单与提示文案，同时保持海报级图形字排版 1:1 不变形。
- **零编译依赖适配器**：除原生 TypeScript API（`createBocchiShowcase`）外，内置 `bocchi-misayos-ui/vue` 与 `bocchi-misayos-ui/react`，无需 `.vue` 或 `.tsx` 加载器即可直接使用。
- **移动端与异形屏适配 + 真实资源预加载**：支持竖屏上下构图、超宽屏安全区与 `env(safe-area-inset-*)` 避让；开屏阶段并行预加载纹理与字体并在就绪前屏蔽误跳过。

## 快速使用

```bash
npm install bocchi-misayos-ui
npx bocchi-sync-assets ./public/bocchi
```

```ts
import { createBocchiShowcase } from "bocchi-misayos-ui";

const showcase = createBocchiShowcase({
  container: document.getElementById("app")!,
  initialScene: "misayos",
  locale: "zh-CN",
  showSplash: true,
  assets: { baseUrl: "/bocchi" },
  misayosOptions: { drawerTrigger: "both", pinOnHover: true },
  onAction: (id) => console.log("clicked:", id),
});

showcase.mount();
```

## 开源协议

- 引擎源码与 CSS 令牌基于 **MIT License** 开源；
- 角色与精灵贴图素材遵循上游 **CC0-1.0** 协议。
