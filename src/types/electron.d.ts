export interface ElectronAPI {
  openFile: (filters?: any) => Promise<{ filePath: string; content?: string; buffer?: string; type: string } | null>;
  saveFileDialog: (defaultExt?: string) => Promise<string | null>;
  saveFile: (data: { filePath: string; data: string; encoding?: string }) => Promise<{ success: boolean; error?: string }>;
  readFile: (filePath: string) => Promise<{ content?: string; buffer?: string; type: string; error?: string }>;
  minimize: () => Promise<void>;
  maximize: () => Promise<void>;
  close: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  getPath: (name: string) => Promise<string>;
  onMenuAction: (callback: (action: string) => void) => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
