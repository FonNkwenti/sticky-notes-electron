export interface IpcRenderer {
  loadContent: () => Promise<string>;
  saveContent: (content: string) => Promise<void>;
  setAlwaysOnTop: (alwaysOnTop: boolean) => Promise<void>;
  getSettings: () => Promise<any>;
}

declare global {
  interface Window {
    ipcRenderer: IpcRenderer;
  }
}
