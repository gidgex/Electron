import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  openFile: (filters?: any) => ipcRenderer.invoke('dialog:openFile', filters),
  saveFileDialog: (defaultExt?: string) => ipcRenderer.invoke('dialog:saveFile', defaultExt),
  saveFile: (data: { filePath: string; data: string; encoding?: string }) =>
    ipcRenderer.invoke('file:save', data),
  readFile: (filePath: string) => ipcRenderer.invoke('file:read', filePath),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  getPath: (name: string) => ipcRenderer.invoke('app:getPath', name),
  onMenuAction: (callback: (action: string) => void) => {
    ipcRenderer.on('menu-action', (_event, action) => callback(action));
  },
});
