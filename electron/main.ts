import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { buildMenu } from './menu';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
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
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  const menu = buildMenu(mainWindow);
  Menu.setApplicationMenu(menu);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});

// IPC Handlers
ipcMain.handle('dialog:openFile', async (_event, filters) => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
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
  if (result.canceled || result.filePaths.length === 0) return null;
  const filePath = result.filePaths[0];
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.txt' || ext === '.html' || ext === '.htm' || ext === '.rtf') {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { filePath, content, type: ext.replace('.', '') };
  }
  const buffer = fs.readFileSync(filePath);
  return { filePath, buffer: buffer.toString('base64'), type: ext.replace('.', '') };
});

ipcMain.handle('dialog:saveFile', async (_event, defaultExt) => {
  if (!mainWindow) return null;
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'Word Document', extensions: ['docx'] },
      { name: 'OpenDocument Text', extensions: ['odt'] },
      { name: 'PDF', extensions: ['pdf'] },
      { name: 'HTML', extensions: ['html'] },
      { name: 'Text File', extensions: ['txt'] },
    ],
    defaultPath: `document.${defaultExt || 'docx'}`,
  });
  if (result.canceled) return null;
  return result.filePath;
});

ipcMain.handle('file:save', async (_event, { filePath, data, encoding }) => {
  try {
    if (encoding === 'base64') {
      fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
    } else {
      fs.writeFileSync(filePath, data, 'utf-8');
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('file:read', async (_event, filePath) => {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.txt' || ext === '.html' || ext === '.htm') {
      return { content: fs.readFileSync(filePath, 'utf-8'), type: ext.replace('.', '') };
    }
    const buffer = fs.readFileSync(filePath);
    return { buffer: buffer.toString('base64'), type: ext.replace('.', '') };
  } catch (err: any) {
    return { error: err.message };
  }
});

ipcMain.handle('window:minimize', () => mainWindow?.minimize());
ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.handle('window:close', () => mainWindow?.close());
ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized());

ipcMain.handle('app:getPath', (_event, name) => {
  return app.getPath(name as any);
});
