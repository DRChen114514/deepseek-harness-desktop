# DeepSeek Harness Desktop

English | [中文](README.zh.md)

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

### Build Executable

```sh
cd apps/desktop
pnpm run build
```

## Run

Start the desktop app from a checkout:

```sh
cd apps/desktop
pnpm run dev
```

The window hosts the same Web UI that `pnpm dsh --profile web` serves from the repository root.

## Run from source

Run the harness CLI itself from this checkout, without installing the published package:

```sh
pnpm dsh --profile web
```

The build is required once after a fresh checkout and again whenever artifacts need updating; `pnpm dsh` launches `apps/cli/src/bin.ts` through `tsx` and forwards every argument. A one-shot task runs as `pnpm dsh --profile headless "run the tests"`. See [the CLI reference](apps/cli/reference/README.md#source-execution) for launcher and profile behavior.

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
