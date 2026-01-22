import { describe, it, expect, vi, beforeAll } from 'vitest';
import { ipcMain } from 'electron';
import fs from 'node:fs/promises';

// Mock electron
vi.mock('electron', () => {
  const ipcMainHandler = vi.fn();
  const ipcMainOn = vi.fn();
  
  class MockBrowserWindow {
    webContents = {
      on: vi.fn(),
      send: vi.fn(),
    };
    loadURL = vi.fn();
    loadFile = vi.fn();
    setAlwaysOnTop = vi.fn();
    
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
     // Verify handler is registered (it won't be yet, so this part of test will fail or the lookup will return undefined)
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
});
