"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    openFile: (filters) => electron_1.ipcRenderer.invoke('dialog:openFile', filters),
    saveFileDialog: (defaultExt) => electron_1.ipcRenderer.invoke('dialog:saveFile', defaultExt),
    saveFile: (data) => electron_1.ipcRenderer.invoke('file:save', data),
    readFile: (filePath) => electron_1.ipcRenderer.invoke('file:read', filePath),
    minimize: () => electron_1.ipcRenderer.invoke('window:minimize'),
    maximize: () => electron_1.ipcRenderer.invoke('window:maximize'),
    close: () => electron_1.ipcRenderer.invoke('window:close'),
    isMaximized: () => electron_1.ipcRenderer.invoke('window:isMaximized'),
    getPath: (name) => electron_1.ipcRenderer.invoke('app:getPath', name),
    onMenuAction: (callback) => {
        electron_1.ipcRenderer.on('menu-action', (_event, action) => callback(action));
    },
});
