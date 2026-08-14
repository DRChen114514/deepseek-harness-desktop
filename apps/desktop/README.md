# `@deepseek-ai/dsh-desktop`

English | [中文](README.zh.md)

The desktop app runs the existing `dsh web` server inside an Electron window. It starts the web kernel as a child process and embeds the served UI; the kernel itself ([`../cli/README.md`](../cli/README.md) and `packages/*`) is unchanged.

## Components

| File | Role |
|---|---|
| [`src/main.ts`](src/main.ts) | Electron main process: spawns `dsh web`, polls for HTTP 200, opens the window, and tears down the child and window together. |
| [`src/preload.ts`](src/preload.ts) | Exposes platform and version info to the renderer over the context bridge. |
| [`launch.sh`](launch.sh) | Self-locating launcher: builds any missing artifact, then starts Electron. |
| [`deepseek-harness.desktop`](deepseek-harness.desktop) | freedesktop entry for app-menu and desktop double-click launch. |
| [`build/icon.png`](build/icon.png) | App icon. |

## Launch

The desktop entry and the launcher share the same kernel and `node_modules` as `pnpm dsh web`. Launch any of these ways:

1. App menu: press Super and search "DeepSeek Harness" (`~/.local/share/applications/deepseek-harness.desktop`).
2. Desktop icon: double-click `~/Desktop/deepseek-harness.desktop`.
3. Command line: `pnpm desktop`.

On first launch the launcher builds any missing artifact (web dist, CLI lib, desktop lib); later launches reuse them.

## Build

`pnpm run build:desktop` builds the web frontend, the CLI lib, and the desktop wrapper in one step. To rebuild only the wrapper, run `pnpm --filter @deepseek-ai/dsh-desktop run build`.

## Packaging

The app is not packaged as a single executable. The `dsh web` kernel resolves its frontend through `require.resolve('@deepseek-ai/dsh-web-frontend/dist/index.html')`, so a self-contained AppImage or portable binary would have to bundle the whole workspace `node_modules`. The desktop entry launches from the checkout instead, sharing the kernel and dependencies that `pnpm dsh web` already uses.
