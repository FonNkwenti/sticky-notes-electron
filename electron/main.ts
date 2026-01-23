import { app, BrowserWindow, ipcMain, globalShortcut } from 'electron'
import fs from 'node:fs/promises'
// import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    width: 400,
    height: 600,
    minWidth: 300,
    minHeight: 200,
    frame: false,
    transparent: true,
    hasShadow: true,
    vibrancy: 'sidebar', // options: 'sidebar', 'under-window', 'hud', 'popover'
    visualEffectState: 'active', // keep vibrancy when inactive
    // titleBarStyle: 'hiddenInset', // 'hiddenInset' gives us the native traffic lights which is nice, or 'hidden' for pure custom.
    // Numi often hides them or makes them minimal. 
    // If 'hidden', we need to implement our own traffic lights or just have drag. 
    // The user wants it "similar to Numi". Numi has traffic lights that appear on hover usually or are subtle.
    // Let's go with 'hidden' and relying on drag for now, or 'hiddenInset' if we want standard behavior.
    // User said "cannot be resized or moved". 'hiddenInset' solves moving via titlebar area usually, but with frame:false we need CSS.
    // Let's stick to 'hidden' but ensure CSS handles drag.
    titleBarStyle: 'hidden', 
    trafficLightPosition: { x: 12, y: 12 },
    resizable: true, 
    minimizable: true,
    maximizable: false, // sticky notes usually don't maximize
    // msg: "hello", // Dummy property to verify I'm editing the right block? No, just valid config.
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      scrollBounce: true,
    },
  })
  
  // Make it always on top if desired (Numi feature), can be toggled later.
  // win.setAlwaysOnTop(true, 'floating')

  win.on('resize', saveBounds)
  win.on('move', saveBounds)

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  // Restore settings
  loadSettings().then(settings => {
    if (!win) return
    if (settings.bounds) {
      win.setBounds(settings.bounds)
    }
    if (settings.alwaysOnTop) {
      win.setAlwaysOnTop(true, 'floating')
    }
  })
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  createWindow()
})

// IPC Handlers
const NOTE_FILE = 'sticky-note.txt'
const SETTINGS_FILE = 'settings.json'

let saveTimeout: NodeJS.Timeout | null = null

function saveBounds() {
  if (!win) return
  if (saveTimeout) clearTimeout(saveTimeout)
  
  saveTimeout = setTimeout(async () => {
    const bounds = win?.getBounds()
    if (bounds) {
      const currentSettings = await loadSettings()
      await saveSettings({ ...currentSettings, bounds })
    }
  }, 500)
}

async function saveSettings(settings: any) {
  const userDataPath = app.getPath('userData')
  const filePath = path.join(userDataPath, SETTINGS_FILE)
  try {
    await fs.writeFile(filePath, JSON.stringify(settings, null, 2), 'utf-8')
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

async function loadSettings() {
  const userDataPath = app.getPath('userData')
  const filePath = path.join(userDataPath, SETTINGS_FILE)
  try {
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    return {} 
  }
}

ipcMain.handle('load-content', async () => {
  const userDataPath = app.getPath('userData')
  const filePath = path.join(userDataPath, NOTE_FILE)
  try {
    const data = await fs.readFile(filePath, 'utf-8')
    return data
  } catch (error) {
    return '' // Default empty or "Welcome..."
  }
})

ipcMain.handle('get-settings', async () => {
  return await loadSettings()
})

ipcMain.on('save-content', async (_event, content: string) => {
  const userDataPath = app.getPath('userData')
  const filePath = path.join(userDataPath, NOTE_FILE)
  try {
    await fs.writeFile(filePath, content, 'utf-8')
  } catch (error) {
    console.error('Failed to save note:', error)
  }
})

ipcMain.on('set-always-on-top', async (_event, alwaysOnTop: boolean) => {
  if (win) {
    win.setAlwaysOnTop(alwaysOnTop, 'floating')
  }
  // Load existing settings to merge (or just overwrite if simple)
  // For now, let's just save this property. In a real app we'd load first.
  const currentSettings = await loadSettings()
  await saveSettings({ ...currentSettings, alwaysOnTop })
})

ipcMain.on('update-settings', async (_event, newSettings: any) => {
  const currentSettings = await loadSettings()
  await saveSettings({ ...currentSettings, ...newSettings })
})

app.whenReady().then(async () => {
  createWindow()

  globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (win) {
      if (win.isVisible()) {
        win.hide()
      } else {
        win.show()
      }
    }
  })
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
