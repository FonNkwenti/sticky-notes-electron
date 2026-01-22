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
    constructor() {}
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
});