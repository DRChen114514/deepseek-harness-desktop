/**
 * Preload script - exposes safe APIs to the renderer process
 */

import { contextBridge } from 'electron'

// Expose safe APIs to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
})
