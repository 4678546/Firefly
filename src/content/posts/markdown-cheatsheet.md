---
title: "Markdown 写作速查（本地草稿）"
slug: markdown-cheatsheet
published: 2026-12-14
draft: true
category: "写作参考"
tags:
  - Markdown
description: "本地写作草稿模板，仅在开发环境可见，生产构建自动忽略。"
---

## Frontmatter 模板

```yaml
---
title: "文章标题"
slug: post-slug
published: 2026-12-15
draft: false
category: "工程实践"
tags:
  - TypeScript
description: "一句话摘要"
image: "./images/cover.jpg"
pinned: false
---
```

## 常用语法

### GitHub 仓库卡片

```markdown
::github{repo="4678546/bocci-template"}
```

### 提示框（Admonition）

> [!NOTE]
> 用于补充背景说明或注意事项。

> [!TIP]
> 用于记录实用技巧或最佳实践。

### 数学公式（KaTeX）

行内公式：$E = mc^2$

$$
B(t) = (1-t)^3 P_0 + 3(1-t)^2 t P_1 + 3(1-t) t^2 P_2 + t^3 P_3
$$
