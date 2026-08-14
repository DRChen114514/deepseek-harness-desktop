# DeepSeek Harness Desktop

A desktop agent harness application built with Electron, providing a native desktop experience for AI agent interactions.

## Features

- Native desktop application (Windows, macOS, Linux)
- Web UI powered by Electron
- Plugin-based architecture for extensibility
- Local development with hot reload support

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+

### Installation

```sh
pnpm install
pnpm run build
```

### Run Desktop App

```sh
cd apps/desktop
pnpm run dev
```

### Build Executable

```sh
cd apps/desktop
pnpm run build
```

## Project Structure

```
deepseek-harness-desktop/
├── apps/
│   ├── desktop/     # Electron desktop application
│   ├── web/         # Web UI components
│   └── cli/         # Command-line interface
├── packages/        # Shared packages
└── docs/            # Documentation
```

## License

MIT
