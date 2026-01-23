export interface IpcRenderer {
  loadContent: () => Promise<string>;
  saveContent: (content: string) => Promise<void>;
  setAlwaysOnTop: (alwaysOnTop: boolean) => Promise<void>;
  getSettings: () => Promise<any>;
  updateSettings: (settings: any) => Promise<void>;
}

declare global {
  interface Window {
    ipcRenderer: IpcRenderer;
  }
}
