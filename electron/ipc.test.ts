import { describe, it, expect, vi, beforeAll } from 'vitest';
import { ipcMain, globalShortcut } from 'electron';
import fs from 'node:fs/promises';

// Mock electron
vi.mock('electron', () => {
  const ipcMainHandler = vi.fn();
  const ipcMainOn = vi.fn();
  const globalShortcutRegister = vi.fn();
  
  class MockBrowserWindow {
    webContents = {
      on: vi.fn(),
      send: vi.fn(),
    };
    loadURL = vi.fn();
    loadFile = vi.fn();
    setAlwaysOnTop = vi.fn();
    isVisible = vi.fn();
    hide = vi.fn();
    show = vi.fn();
    on = vi.fn();
    setBounds = vi.fn();
    getBounds = vi.fn().mockReturnValue({ x: 100, y: 100, width: 400, height: 600 });
    
    constructor() {
      MockBrowserWindow.instances.push(this);
    }
    static instances: MockBrowserWindow[] = [];
  }

  return {
    app: {
      getPath: vi.fn().mockReturnValue('/mock/user/data'),
      on: vi.fn(),
      whenReady: vi.fn().mockResolvedValue(undefined),
      quit: vi.fn(),
    },
    BrowserWindow: MockBrowserWindow,
    ipcMain: {
      handle: ipcMainHandler,
      on: ipcMainOn,
    },
    globalShortcut: {
        register: globalShortcutRegister,
        unregisterAll: vi.fn(),
    }
  };
});

// Mock fs
vi.mock('node:fs/promises', () => ({
  default: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
  },
}));

describe('Main Process IPC', () => {
  let handlers: Record<string, Function> = {};

  beforeAll(async () => {
    // Capture handlers when they are registered
    (ipcMain.handle as any).mockImplementation((channel: string, listener: Function) => {
      handlers[channel] = listener;
    });
    (ipcMain.on as any).mockImplementation((channel: string, listener: Function) => {
      handlers[channel] = listener;
    });

    // Import main to trigger registration
    await import('./main');
  });

  it('registers load-content and save-content handlers', () => {
    expect(handlers['load-content']).toBeDefined();
    expect(handlers['save-content']).toBeDefined();
  });

  it('load-content handler reads from the correct file', async () => {
    const loadHandler = handlers['load-content'];
    
    // Mock fs.readFile
    (fs.readFile as any).mockResolvedValue('Mock Note Content');

    const result = await loadHandler();
    expect(fs.readFile).toHaveBeenCalledWith(expect.stringContaining('sticky-note.txt'), 'utf-8');
    expect(result).toBe('Mock Note Content');
  });

  it('set-always-on-top handler updates window state', async () => {
     const setAlwaysOnTopHandler = handlers['set-always-on-top'];
     expect(setAlwaysOnTopHandler).toBeDefined();

     const mockWin = (await import('electron')).BrowserWindow.instances[0];
     expect(mockWin).toBeDefined();

     // Call the handler
     await setAlwaysOnTopHandler(null, true);
     expect(mockWin.setAlwaysOnTop).toHaveBeenCalledWith(true, 'floating');

     await setAlwaysOnTopHandler(null, false);
     expect(mockWin.setAlwaysOnTop).toHaveBeenCalledWith(false, 'floating');
  });

  it('set-always-on-top handler persists state to file', async () => {
    const setAlwaysOnTopHandler = handlers['set-always-on-top'];
    
    await setAlwaysOnTopHandler(null, true);
    expect(fs.writeFile).toHaveBeenCalledWith(
      expect.stringContaining('settings.json'), 
      expect.stringContaining('true'), 
      'utf-8'
    );
 });

 it('get-settings handler returns parsed settings', async () => {
  const getSettingsHandler = handlers['get-settings'];
  expect(getSettingsHandler).toBeDefined();

  (fs.readFile as any).mockResolvedValue(JSON.stringify({ alwaysOnTop: true }));

  const settings = await getSettingsHandler();
  expect(settings).toEqual({ alwaysOnTop: true });
});

  it('registers global shortcut and toggles window visibility', async () => {
    const { globalShortcut, BrowserWindow } = await import('electron');
    const mockWin = BrowserWindow.instances[0];

    // Check registration
    expect(globalShortcut.register).toHaveBeenCalledWith('CommandOrControl+Shift+S', expect.any(Function));

    // Get the callback
    // The first call to register might be the one we want.
    // If other shortcuts are registered, we'd need to find the specific one.
    // Assuming only one for now.
    const callback = (globalShortcut.register as any).mock.calls.find((call: any[]) => call[0] === 'CommandOrControl+Shift+S')[1];
    expect(callback).toBeDefined();
    
    // Case 1: Window is visible -> Hide
    mockWin.isVisible.mockReturnValue(true);
    callback();
    expect(mockWin.hide).toHaveBeenCalled();
    // In strict mode, we might verify it didn't call show, but let's just check the positive action first.

    // Reset mocks
    (mockWin.hide as any).mockClear();
    (mockWin.show as any).mockClear();

    // Case 2: Window is hidden -> Show
    mockWin.isVisible.mockReturnValue(false);
    callback();
    expect(mockWin.show).toHaveBeenCalled();
  });
});