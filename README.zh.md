# DeepSeek Harness Desktop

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

### 运行桌面应用

```sh
cd apps/desktop
pnpm run dev
```

### 构建可执行文件

```sh
cd apps/desktop
pnpm run build
```

## 项目结构

```
deepseek-harness-desktop/
├── apps/
│   ├── desktop/     # Electron 桌面应用
│   ├── web/         # Web UI 组件
│   └── cli/         # 命令行工具
├── packages/        # 共享包
└── docs/            # 文档
```

## 许可证

MIT
