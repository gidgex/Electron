"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const menu_1 = require("./menu");
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 900,
        minHeight: 600,
        frame: false,
        titleBarStyle: 'hidden',
        backgroundColor: '#0a0a12',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        icon: path.join(__dirname, '../assets/icon.png'),
    });
    const isDev = process.argv.includes('--dev');
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    const menu = (0, menu_1.buildMenu)(mainWindow);
    electron_1.Menu.setApplicationMenu(menu);
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    electron_1.app.quit();
});
electron_1.app.on('activate', () => {
    if (mainWindow === null)
        createWindow();
});
// IPC Handlers
electron_1.ipcMain.handle('dialog:openFile', async (_event, filters) => {
    if (!mainWindow)
        return null;
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: filters || [
            { name: 'Documents', extensions: ['docx', 'odt', 'rtf', 'txt', 'html'] },
            { name: 'Word Documents', extensions: ['docx'] },
            { name: 'OpenDocument Text', extensions: ['odt'] },
            { name: 'Rich Text', extensions: ['rtf'] },
            { name: 'Text Files', extensions: ['txt'] },
            { name: 'HTML', extensions: ['html', 'htm'] },
            { name: 'All Files', extensions: ['*'] },
        ],
    });
    if (result.canceled || result.filePaths.length === 0)
        return null;
    const filePath = result.filePaths[0];
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.txt' || ext === '.html' || ext === '.htm' || ext === '.rtf') {
        const content = fs.readFileSync(filePath, 'utf-8');
        return { filePath, content, type: ext.replace('.', '') };
    }
    const buffer = fs.readFileSync(filePath);
    return { filePath, buffer: buffer.toString('base64'), type: ext.replace('.', '') };
});
electron_1.ipcMain.handle('dialog:saveFile', async (_event, defaultExt) => {
    if (!mainWindow)
        return null;
    const result = await electron_1.dialog.showSaveDialog(mainWindow, {
        filters: [
            { name: 'Word Document', extensions: ['docx'] },
            { name: 'OpenDocument Text', extensions: ['odt'] },
            { name: 'PDF', extensions: ['pdf'] },
            { name: 'HTML', extensions: ['html'] },
            { name: 'Text File', extensions: ['txt'] },
        ],
        defaultPath: `document.${defaultExt || 'docx'}`,
    });
    if (result.canceled)
        return null;
    return result.filePath;
});
electron_1.ipcMain.handle('file:save', async (_event, { filePath, data, encoding }) => {
    try {
        if (encoding === 'base64') {
            fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
        }
        else {
            fs.writeFileSync(filePath, data, 'utf-8');
        }
        return { success: true };
    }
    catch (err) {
        return { success: false, error: err.message };
    }
});
electron_1.ipcMain.handle('file:read', async (_event, filePath) => {
    try {
        const ext = path.extname(filePath).toLowerCase();
        if (ext === '.txt' || ext === '.html' || ext === '.htm') {
            return { content: fs.readFileSync(filePath, 'utf-8'), type: ext.replace('.', '') };
        }
        const buffer = fs.readFileSync(filePath);
        return { buffer: buffer.toString('base64'), type: ext.replace('.', '') };
    }
    catch (err) {
        return { error: err.message };
    }
});
electron_1.ipcMain.handle('window:minimize', () => mainWindow?.minimize());
electron_1.ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
        mainWindow.unmaximize();
    }
    else {
        mainWindow?.maximize();
    }
});
electron_1.ipcMain.handle('window:close', () => mainWindow?.close());
electron_1.ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized());
electron_1.ipcMain.handle('app:getPath', (_event, name) => {
    return electron_1.app.getPath(name);
});
