---
title: "和 AI 一起把 Canvas 2D 动效引擎搬进 Web：bocchi-misayos-ui 折腾笔记"
slug: bocchi-misayos-ui-canvas-engine
published: 2026-12-15
draft: false
category: "工程实践"
tags:
  - TypeScript
  - Canvas 2D
  - 动效
  - 开源
image: "./images/bocchi-misayos-stage.jpg"
description: "记录 Sakura 拉着 AI 用纯 TypeScript + Canvas 2D 复刻上游动效舞台的过程，以及在链式贝塞尔、离屏遮罩、双层画布模糊和抽屉手感上的几处取舍。"
---

::github{repo="4678546/bocci-template"}

一开始只是在 GitHub 上看到上游项目 [baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5) 的效果很惊艳，想着干脆在网页端复刻一套拿来做博客开屏。本来以为“试着移植一下应该很快”，结果拉着 AI 从 `v2.0.0` 一路磨到了 `v2.0.4`。

先坦白一句，这套 `bocchi-misayos-ui` 里的底层 Canvas 2D 数学计算、渲染管线和适配器代码，**主要是靠 AI 协助编写和重构出来的**。Sakura 自己做的事情，主要是对照上游逐帧比对效果、定交互规范、抓出违和的手感问题，再让 AI 一遍遍改到顺眼为止。

这篇笔记就简单记录几个折腾过程中踩过坑、也觉得挺有意思的取舍。

## 为什么在 v2.0 砍掉所有框架壳子

早期版本里还掺着 `.vue` 单文件组件和一些额外的外壳样式，结果一旦想把它接进纯 TypeScript、React 或者像 Astro 这种静态博客，立刻就会遇到打包器报错和样式冲突。

后来干脆拍板在 `v2.0` 里把外面的壳子全部拆掉，只留下纯正的 **ESM（标准 JavaScript 模块格式）** 产物：

- **核心引擎（`bocchi-misayos-ui`）**：零运行时第三方依赖，只调用浏览器原生的 `CanvasRenderingContext2D` 和 `requestAnimationFrame`，给它一个 DOM 容器就能跑；
- **Vue 3 与 React 18/19 适配器（`/vue`、`/react`）**：同样让 AI 用纯 `.ts` 写成，编译输出标准 `.js` + `.d.ts` 类型声明，不带任何 `.vue` 或 `.tsx` 编译期包袱。

这样接进博客的 `Swup` 无刷新路由里时，切页只需在生命周期里调一下 `mount()` 和 `unmount()` 就行，轻便很多。

## 链式贝塞尔时间线：`BezierAnimation`

整套舞台最讨喜的还是那种丝滑的入场节奏。它不是靠写死好几个 `setTimeout` 凑出来的，而是用了一套按**动画进度百分比**串联的 `BezierAnimation`：

```ts
const titleIn = BezierAnimation.createFloat(0, 1, 800, BezierControlPoints.CUBIC_OUT)
const subtitleIn = BezierAnimation.createFloat(0, 1, 600, BezierControlPoints.EXPO_OUT)

// 当 titleIn 跑到 35% 进度时自动启动 subtitleIn
titleIn.then(subtitleIn, 0.35)
titleIn.start(performance.now())
```

为了避免高帧率下每帧都重新硬算三次贝塞尔方程，`BezierControlPoints` 会为每组控制点缓存一张 11 个点的 `Float32Array` 采样表。求值时先快速查表定位区间，再结合斜率决定走牛顿迭代还是二分收敛，算起来既省开销又足够准。

## `SplashUI` 的镂空进度条与 Logo 飞入

开屏那一段有两个小细节：

1. **奔跑剪影进度条**：先在离屏 `maskCanvas` 上画一条白色圆角进度条，然后把混合模式切换成 `destination-out`（可以理解成“用下一张图把底图对应像素擦掉”），按 `20fps` 的节奏把 `bocchi_loading.png` 精灵图的当前帧从进度条里挖空，最后再把人物本体画回主画布，就成了贴合轮廓的奔跑镂空效果。
2. **Logo 跨屏飞入**：点击任意处开始后，开屏背景淡出，底下的主舞台会先带着 `1000ms` 的 `logoDelayMs` 挂载就位，同时让 `logo.png` 沿着 `cubic-bezier(0.9, 0.0, 0.1, 1.0)` 从屏幕正中飞进主菜单左上角的精确位置，视觉上就像同一张图直接落在了舞台上。

## 防止高分屏掉帧的两处拆解

在高 **DPR（设备像素比，屏幕越高越清晰但也更吃画布像素）** 的显示器上，全屏 Canvas 2D 最怕每帧做像素级描边和全屏高斯模糊。实际测试掉帧后，和 AI 一起把这两块改成了：

- **离屏预烘焙**：立绘角色周围的三次扩张纯白描边（`createDilatedTintCanvas`）、投影描边，以及程序画出来的黑胶唱片纹理（`createVinylCanvas`），都在图片加载完那一刻一次性画好存进离屏 Canvas，渲染循环里只做贴图和旋转。
- **双画布 + CSS 合成层模糊**：右侧抽屉拉出来时，背景舞台需要一起模糊并放大 `1.05×`。与其每帧在 Canvas 里硬跑 `ctx.filter`，不如把 `stageCanvas`（背景舞台）和 `uiCanvas`（抽屉与按钮）拆成两层，抽屉展开时只去改 `stageCanvas` 的 CSS `filter` 和 `transform`，直接把模糊和缩放交给浏览器的 GPU 合成层。

## `pinOnHover`：自己用着别扭就改顺手

刚移植完 `Misayos` 抽屉时，为了还原原版，`drawerTrigger: 'both'` 的默认行为是“鼠标悬停展开，移出边缘立刻缩回去”，必须刻意点一下左边的箭头才锁定。

结果真正放到博客开屏里当导航用时，手稍微一抖滑出抽屉范围，菜单“啪”一下就缩回去了，点个链接跟玩反应力测试一样。于是在 `v2.0.3` 里加了一个默认开启的 `pinOnHover: true`：

- 鼠标首次 hover 展开抽屉时直接自动锁定（箭头圆点变成 `#FC67A7` 粉色）；
- 只有点击左侧箭头或者抽屉外面的暗色遮罩才会收起，同时临时压住 hover 重开（`suppressHoverUntilLeave`），直到指针移出感应区才恢复；
- 触屏设备（`pointerType === 'touch'`）自动跳过 hover，保留纯点击开关。

## 补齐移动端与真实预加载（`v2.0.4`）

到了 `v2.0.4`，重点顺手把移动端和弱网体验一起补全了：

- **竖屏与异形屏安全区**：`computeStageViewport` 会读取 CSS 的 `env(safe-area-inset-*)` 避开刘海和挖孔，竖屏（宽高比 `< 1.15`）自动切成上下杂志构图并适当放大抽屉触控区，超宽屏则居中锁定安全比例并补全左右底色侧翼。
- **开屏真实预加载门禁**：开屏进度条不再只是固定读秒动画，而是会在后台并行把 6 张纹理和 Web 字体真正解码、烘焙完（`preloadBocchiAssets`），在 `TAP TO START` 出现前屏蔽误点击和按键跳过，防止一进去看到空白底图。

## 致谢与协议

这套库能做出来，最核心的视觉排版、链式贝塞尔曲线参数、48° 局部百叶窗、加载精灵图、SVG 图标和角色贴图，全部 1:1 移植自上游仓库 [baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)。

角色与精灵贴图遵循上游的 **CC0-1.0** 协议，引擎代码和样式表则以 **MIT** 协议开源。
