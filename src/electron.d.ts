export interface IpcRenderer {
  loadContent: () => Promise<string>;
  saveContent: (content: string) => Promise<void>;
  // Add other IPC methods here
}

declare global {
  interface Window {
    ipcRenderer: IpcRenderer;
  }
}
