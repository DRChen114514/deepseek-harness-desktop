# `@deepseek-ai/dsh-desktop`

[English](README.md) | 中文

桌面端应用在 Electron 窗口内运行现有的 `dsh web` 服务器：它以子进程方式启动 web 内核并嵌入其提供的 UI，内核本身（[`../cli/README.md`](../cli/README.md) 与 `packages/*`）保持不变。

## 组成

| 文件 | 作用 |
|---|---|
| [`src/main.ts`](src/main.ts) | Electron 主进程：spawn `dsh web`，轮询等待 HTTP 200，打开窗口，并随窗口一起清理子进程。 |
| [`src/preload.ts`](src/preload.ts) | 通过 context bridge（上下文桥接）向渲染进程暴露平台与版本信息。 |
| [`launch.sh`](launch.sh) | 自定位启动脚本：构建缺失的产物，然后启动 Electron。 |
| [`deepseek-harness.desktop`](deepseek-harness.desktop) | freedesktop 入口（desktop entry），用于应用菜单与桌面双击启动。 |
| [`build/icon.png`](build/icon.png) | 应用图标。 |

## 启动

桌面入口与启动脚本共用与 `pnpm dsh web` 相同的内核和 `node_modules`。任选以下方式启动：

1. 应用菜单：按 Super 键并搜索 "DeepSeek Harness"（`~/.local/share/applications/deepseek-harness.desktop`）。
2. 桌面图标：双击 `~/Desktop/deepseek-harness.desktop`。
3. 命令行：`pnpm desktop`。

首次启动时，启动脚本会构建任何缺失的产物（web dist、CLI lib、desktop lib）；之后的启动直接复用。

## 构建

`pnpm run build:desktop` 一步完成 web 前端、CLI lib 与桌面包装层的构建。若只重建包装层，运行 `pnpm --filter @deepseek-ai/dsh-desktop run build`。

## 打包

该应用不打包为单个可执行文件。`dsh web` 内核通过 `require.resolve('@deepseek-ai/dsh-web-frontend/dist/index.html')` 解析前端，因此自包含的 AppImage 或便携式二进制文件必须打包整个 workspace 的 `node_modules`。桌面入口改为从 checkout 目录启动，复用 `pnpm dsh web` 已使用的内核与依赖。
