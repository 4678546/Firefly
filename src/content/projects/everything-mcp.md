---
title: "everything-mcp"
slug: everything-mcp
published: 2026-12-14
draft: false
order: 90
status: "published"
image: ""
description: "面向 AI 编程助手的 Windows 本地极速文件检索 MCP 服务端，复用已有 Everything 索引、按需静默运行，免安装常驻。"
tags:
  - MCP
  - Windows
  - Everything
  - AI Agent
link:
  - label: "GitHub"
    icon: "fa7-brands:github"
    value: "https://github.com/4678546/everything-mcp"
---

`everything-mcp` 将 Windows 下 [Everything](https://www.voidtools.com/) 的全盘文件索引能力封装为标准 **MCP（Model Context Protocol）** 工具，让 Claude Code、Cursor、Codex 等 AI 编程助手可以直接按文件名、类型、修改时间和体积检索本地文件，而无需在目录树里逐层扫描。

## 提供工具

| 工具名 | 用途 |
| --- | --- |
| `everything_search` | 按通配符或正则表达式检索文件名 |
| `everything_search_by_type` | 按文件类别检索（图片、视频、文档、代码等） |
| `everything_find_recent` | 查找近期修改过的文件 |
| `everything_file_details` | 获取单个文件或目录的元数据详情 |
| `everything_count_stats` | 统计匹配文件数量与总大小 |

## 设计特点

- **直接复用已有索引**：若本机已安装 Everything，直接复用其 `Everything.db`，按需静默启动并在空闲 600 秒或 MCP 退出后自动结束，不重复建库。
- **不留常驻窗口与托盘**：未安装 Everything 时回退至内置无界面实例，仅在调用工具时运行。
- **零环境侵入**：只管理自身拉起的子进程，不干扰用户原有的 Everything 配置与运行状态。

## 致谢与协议

基于 [elis132/everything-mcp](https://github.com/elis132/everything-mcp) 与 voidtools Everything 构建，项目代码遵循 **MIT License**。
