# DeepSeek Harness Desktop

[English](README.md) | 中文

基于 Electron 构建的桌面端 Agent 开发工具，为 AI Agent 交互提供原生桌面体验。

## 功能特性

- 原生桌面应用（Windows、macOS、Linux）
- 基于 Electron 的 Web UI
- 插件化架构，支持扩展
- 支持热重载的本地开发环境

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 8+

### 安装

```sh
pnpm install
pnpm run build
```

### 构建可执行文件

```sh
cd apps/desktop
pnpm run build
```

## 运行

从代码检出启动桌面应用：

```sh
cd apps/desktop
pnpm run dev
```

窗口承载的 Web UI 与仓库根目录下 `pnpm dsh --profile web` 提供的是同一个。

## 从源码运行

不安装已发布的包，直接从这个检出运行 harness CLI：

```sh
pnpm dsh --profile web
```

全新检出后需要执行一次构建，之后在产物需要更新时再次执行；`pnpm dsh` 通过 `tsx` 启动 `apps/cli/src/bin.ts` 并原样转发所有参数。一次性任务用 `pnpm dsh --profile headless "run the tests"`。启动器与 profile 的行为见 [CLI 参考](apps/cli/reference/README.md#source-execution)。

## 项目结构

```
deepseek-harness-desktop/
├── apps/
│   ├── desktop/     # Electron desktop application
│   ├── web/         # Web UI components
│   └── cli/         # Command-line interface
├── packages/        # Shared packages
└── docs/            # Documentation
```

## 许可证

MIT
