/**
 * DeepSeek Harness Desktop - Electron main process
 *
 * Launches the dsh web server as a child process and embeds the web UI
 * in a BrowserWindow. The kernel (apps/cli) is unchanged — the Electron wrapper
 * only manages the child process lifecycle and window lifecycle.
 */

import { spawn, execSync, type ChildProcess } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow, shell } from 'electron'

const __dirname = dirname(fileURLToPath(import.meta.url))

const DEFAULT_PORT = '3080'

// Resolve paths relative to __dirname (apps/desktop/lib/).  The project root is
// three levels up: lib/ → desktop/ → apps/ → project-root.
const PROJECT_ROOT = join(__dirname, '..', '..', '..')
const cliBinPath = join(PROJECT_ROOT, 'apps', 'cli', 'lib', 'bin.js')

let mainWindow: BrowserWindow | null = null
let serverProcess: ChildProcess | null = null

/**
 * Find the system node binary.  Inside Electron, process.execPath points to the
 * Electron binary itself, not the system node used to run the harness CLI.
 */
function findNodeBinary(): string {
  // SNAP environment (Snapcraft) provides a clear, safe fallback.
  if (process.env.SNAP) return join(process.env.SNAP!, 'usr', 'bin', 'node')
  // Try the PATH; /usr/bin/node is the most common installation on Linux.
  try {
    return execSync('command -v node', { encoding: 'utf8' }).trim()
  } catch {
    // Last resort — hardcoded fallback (correct on most Linux systems).
    return '/usr/bin/node'
  }
}

/**
 * Poll until the dsh web server responds on the given port, or timeout.
 */
async function waitForServer(port: string, timeoutMs = 30000): Promise<void> {
  const { default: http } = await import('node:http')
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    try {
      await new Promise<void>((resolve, reject) => {
        const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
          if (res.statusCode === 200) resolve()
          else reject(new Error(`status ${res.statusCode}`))
        })
        req.on('error', reject)
        req.setTimeout(2000, () => {
          req.destroy()
          reject(new Error('timeout'))
        })
      })
      return
    } catch {
      await new Promise(r => setTimeout(r, 500))
    }
  }
  throw new Error(`web server did not start within ${timeoutMs}ms`)
}

/**
 * Start the dsh web server as a child process using the system node binary.
 */
async function startServer(): Promise<string> {
  return new Promise((resolve, reject) => {
    const port = process.env.DSH_WEB_PORT || DEFAULT_PORT
    const nodeBin = findNodeBinary()

    console.log('[Desktop] Starting dsh web server on port', port, '...')
    console.log('[Desktop] Using node:', nodeBin)

    serverProcess = spawn(
      nodeBin,
      [cliBinPath, 'web'],
      {
        // dsh CLI reads config from the project root.
        cwd: PROJECT_ROOT,
        env: { ...process.env, DSH_WEB_PORT: port },
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: false,
      }
    )

    serverProcess.stdout?.on('data', (data: Buffer) => {
      process.stdout.write('[dsh] ' + data)
    })

    serverProcess.stderr?.on('data', (data: Buffer) => {
      process.stderr.write('[dsh:err] ' + data)
    })

    serverProcess.on('error', (err) => {
      console.error('[Desktop] Failed to start server:', err)
      reject(err)
    })

    waitForServer(port)
      .then(() => {
        console.log('[Desktop] Server ready')
        resolve(`http://127.0.0.1:${port}`)
      })
      .catch((err) => {
        console.error('[Desktop] Server never became ready:', err)
        reject(err)
      })
  })
}

/**
 * Create the main BrowserWindow.
 */
function createWindow(url: string): void {
  console.log('[Desktop] Creating main window...')

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'DeepSeek Harness',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: join(__dirname, 'preload.js'),
    },
    show: false,
  })

  // Prevent visual flash — show only after the page has loaded.
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    console.log('[Desktop] Window shown')
  })

  mainWindow.loadURL(url)

  // Open external links in the system browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/**
 * Graceful shutdown — stop the child server process.
 */
async function shutdown(): Promise<void> {
  console.log('[Desktop] Shutting down...')
  if (serverProcess) {
    const proc = serverProcess
    serverProcess = null
    if (proc.exitCode === null) {
      proc.kill('SIGTERM')
      await new Promise<void>((resolve) => {
        const force = setTimeout(() => {
          if (proc.exitCode === null) proc.kill('SIGKILL')
          resolve()
        }, 1000)
        proc.once('exit', () => {
          clearTimeout(force)
          resolve()
        })
      })
    }
  }
  if (mainWindow) {
    mainWindow.destroy()
    mainWindow = null
  }
}

// Ensure only one instance runs at a time.
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  console.log('[Desktop] Another instance is already running')
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(async () => {
    try {
      const url = await startServer()
      createWindow(url)
    } catch (err) {
      console.error('[Desktop] Failed to start:', err)
      app.quit()
    }
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      shutdown().then(() => app.quit())
    }
  })

  app.on('activate', () => {
    if (mainWindow === null) {
      const port = process.env.DSH_WEB_PORT || DEFAULT_PORT
      createWindow(`http://127.0.0.1:${port}`)
    }
  })

  app.on('before-quit', () => {
    shutdown()
  })
}
