import { create } from 'zustand';

export interface DocumentTab {
  id: string;
  title: string;
  filePath: string | null;
  content: string;
  isDirty: boolean;
  lastSaved: number | null;
  format: 'docx' | 'odt' | 'html' | 'txt' | null;
  wordCountGoal: number | null;
  createdAt: number;
}

export interface RecentFile {
  path: string;
  name: string;
  timestamp: number;
  format: string;
}

export interface Bookmark {
  id: string;
  name: string;
  pos: number;
  createdAt: number;
}

interface DocumentState {
  tabs: DocumentTab[];
  activeTabId: string;
  zoom: number;
  sidebarOpen: boolean;
  sidebarPanel: 'navigation' | 'styles' | 'comments' | 'properties' | 'bookmarks';
  darkDocument: boolean;

  // Dialog visibility
  showFindReplace: boolean;
  showPrintPreview: boolean;
  showSettings: boolean;
  showTableDialog: boolean;
  showImageDialog: boolean;
  showAbout: boolean;
  showPageSetup: boolean;
  showParagraphSettings: boolean;
  showSymbolPicker: boolean;
  showLinkDialog: boolean;
  showWatermark: boolean;
  showHeaderFooter: boolean;
  showWordCountDetails: boolean;
  showKeyboardShortcuts: boolean;
  showColumnsDialog: boolean;
  showBordersDialog: boolean;
  showDateTimePicker: boolean;
  showTableProperties: boolean;
  showFontDialog: boolean;

  // Feature state
  focusMode: boolean;
  typewriterMode: boolean;
  showRuler: boolean;
  showFormatBar: boolean;
  showStatusBar: boolean;
  autoSaveEnabled: boolean;
  autoSaveInterval: number;
  spellCheckEnabled: boolean;
  showInvisibles: boolean;
  showLineNumbers: boolean;
  fullScreen: boolean;
  recentFiles: RecentFile[];
  bookmarks: Bookmark[];

  // Page setup
  pageSize: 'letter' | 'a4' | 'legal' | 'a3' | 'a5' | 'b5' | 'custom';
  pageOrientation: 'portrait' | 'landscape';
  pageMargins: { top: number; bottom: number; left: number; right: number };
  pageColumns: number;

  // Watermark
  watermarkText: string;
  watermarkEnabled: boolean;

  // Header/Footer
  headerText: string;
  footerText: string;
  showHeaderFooterInEditor: boolean;

  // Actions
  addTab: (tab?: Partial<DocumentTab>) => void;
  removeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, updates: Partial<DocumentTab>) => void;
  setZoom: (zoom: number) => void;
  toggleSidebar: () => void;
  setSidebarPanel: (panel: 'navigation' | 'styles' | 'comments' | 'properties' | 'bookmarks') => void;
  toggleDarkDocument: () => void;

  // Dialog actions
  setShowFindReplace: (show: boolean) => void;
  setShowPrintPreview: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
  setShowTableDialog: (show: boolean) => void;
  setShowImageDialog: (show: boolean) => void;
  setShowAbout: (show: boolean) => void;
  setShowPageSetup: (show: boolean) => void;
  setShowParagraphSettings: (show: boolean) => void;
  setShowSymbolPicker: (show: boolean) => void;
  setShowLinkDialog: (show: boolean) => void;
  setShowWatermark: (show: boolean) => void;
  setShowHeaderFooter: (show: boolean) => void;
  setShowWordCountDetails: (show: boolean) => void;
  setShowKeyboardShortcuts: (show: boolean) => void;
  setShowColumnsDialog: (show: boolean) => void;
  setShowBordersDialog: (show: boolean) => void;
  setShowDateTimePicker: (show: boolean) => void;
  setShowTableProperties: (show: boolean) => void;
  setShowFontDialog: (show: boolean) => void;

  // Feature actions
  toggleFocusMode: () => void;
  toggleTypewriterMode: () => void;
  toggleRuler: () => void;
  toggleFormatBar: () => void;
  toggleStatusBar: () => void;
  toggleAutoSave: () => void;
  setAutoSaveInterval: (ms: number) => void;
  toggleSpellCheck: () => void;
  toggleInvisibles: () => void;
  toggleLineNumbers: () => void;
  toggleFullScreen: () => void;
  addRecentFile: (file: RecentFile) => void;
  clearRecentFiles: () => void;
  addBookmark: (bookmark: Bookmark) => void;
  removeBookmark: (id: string) => void;

  // Page setup actions
  setPageSize: (size: DocumentState['pageSize']) => void;
  setPageOrientation: (orientation: 'portrait' | 'landscape') => void;
  setPageMargins: (margins: Partial<DocumentState['pageMargins']>) => void;
  setPageColumns: (cols: number) => void;

  // Watermark actions
  setWatermarkText: (text: string) => void;
  setWatermarkEnabled: (enabled: boolean) => void;

  // Header/Footer actions
  setHeaderText: (text: string) => void;
  setFooterText: (text: string) => void;
  setShowHeaderFooterInEditor: (show: boolean) => void;
}

let tabCounter = 1;

function createNewTab(overrides?: Partial<DocumentTab>): DocumentTab {
  const id = `tab-${Date.now()}-${tabCounter++}`;
  return {
    id,
    title: 'Untitled Document',
    filePath: null,
    content: '',
    isDirty: false,
    lastSaved: null,
    format: null,
    wordCountGoal: null,
    createdAt: Date.now(),
    ...overrides,
  };
}

export const useDocumentStore = create<DocumentState>((set, get) => {
  const initialTab = createNewTab();
  return {
    tabs: [initialTab],
    activeTabId: initialTab.id,
    zoom: 100,
    sidebarOpen: false,
    sidebarPanel: 'navigation',
    darkDocument: false,

    // Dialogs
    showFindReplace: false,
    showPrintPreview: false,
    showSettings: false,
    showTableDialog: false,
    showImageDialog: false,
    showAbout: false,
    showPageSetup: false,
    showParagraphSettings: false,
    showSymbolPicker: false,
    showLinkDialog: false,
    showWatermark: false,
    showHeaderFooter: false,
    showWordCountDetails: false,
    showKeyboardShortcuts: false,
    showColumnsDialog: false,
    showBordersDialog: false,
    showDateTimePicker: false,
    showTableProperties: false,
    showFontDialog: false,

    // Features
    focusMode: false,
    typewriterMode: false,
    showRuler: true,
    showFormatBar: true,
    showStatusBar: true,
    autoSaveEnabled: false,
    autoSaveInterval: 30000,
    spellCheckEnabled: true,
    showInvisibles: false,
    showLineNumbers: false,
    fullScreen: false,
    recentFiles: [],
    bookmarks: [],

    // Page setup
    pageSize: 'letter',
    pageOrientation: 'portrait',
    pageMargins: { top: 72, bottom: 72, left: 72, right: 72 },
    pageColumns: 1,

    // Watermark
    watermarkText: '',
    watermarkEnabled: false,

    // Header/Footer
    headerText: '',
    footerText: '',
    showHeaderFooterInEditor: false,

    // Tab actions
    addTab: (overrides) => {
      const tab = createNewTab(overrides);
      set((s) => ({ tabs: [...s.tabs, tab], activeTabId: tab.id }));
    },

    removeTab: (id) => {
      const { tabs, activeTabId } = get();
      if (tabs.length <= 1) return;
      const idx = tabs.findIndex((t) => t.id === id);
      const newTabs = tabs.filter((t) => t.id !== id);
      let newActive = activeTabId;
      if (activeTabId === id) {
        newActive = newTabs[Math.min(idx, newTabs.length - 1)].id;
      }
      set({ tabs: newTabs, activeTabId: newActive });
    },

    setActiveTab: (id) => set({ activeTabId: id }),

    updateTab: (id, updates) =>
      set((s) => ({
        tabs: s.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      })),

    setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(400, zoom)) }),
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    setSidebarPanel: (panel) => set({ sidebarPanel: panel, sidebarOpen: true }),
    toggleDarkDocument: () => set((s) => ({ darkDocument: !s.darkDocument })),

    // Dialog setters
    setShowFindReplace: (show) => set({ showFindReplace: show }),
    setShowPrintPreview: (show) => set({ showPrintPreview: show }),
    setShowSettings: (show) => set({ showSettings: show }),
    setShowTableDialog: (show) => set({ showTableDialog: show }),
    setShowImageDialog: (show) => set({ showImageDialog: show }),
    setShowAbout: (show) => set({ showAbout: show }),
    setShowPageSetup: (show) => set({ showPageSetup: show }),
    setShowParagraphSettings: (show) => set({ showParagraphSettings: show }),
    setShowSymbolPicker: (show) => set({ showSymbolPicker: show }),
    setShowLinkDialog: (show) => set({ showLinkDialog: show }),
    setShowWatermark: (show) => set({ showWatermark: show }),
    setShowHeaderFooter: (show) => set({ showHeaderFooter: show }),
    setShowWordCountDetails: (show) => set({ showWordCountDetails: show }),
    setShowKeyboardShortcuts: (show) => set({ showKeyboardShortcuts: show }),
    setShowColumnsDialog: (show) => set({ showColumnsDialog: show }),
    setShowBordersDialog: (show) => set({ showBordersDialog: show }),
    setShowDateTimePicker: (show) => set({ showDateTimePicker: show }),
    setShowTableProperties: (show) => set({ showTableProperties: show }),
    setShowFontDialog: (show) => set({ showFontDialog: show }),

    // Feature toggles
    toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
    toggleTypewriterMode: () => set((s) => ({ typewriterMode: !s.typewriterMode })),
    toggleRuler: () => set((s) => ({ showRuler: !s.showRuler })),
    toggleFormatBar: () => set((s) => ({ showFormatBar: !s.showFormatBar })),
    toggleStatusBar: () => set((s) => ({ showStatusBar: !s.showStatusBar })),
    toggleAutoSave: () => set((s) => ({ autoSaveEnabled: !s.autoSaveEnabled })),
    setAutoSaveInterval: (ms) => set({ autoSaveInterval: ms }),
    toggleSpellCheck: () => set((s) => ({ spellCheckEnabled: !s.spellCheckEnabled })),
    toggleInvisibles: () => set((s) => ({ showInvisibles: !s.showInvisibles })),
    toggleLineNumbers: () => set((s) => ({ showLineNumbers: !s.showLineNumbers })),
    toggleFullScreen: () => set((s) => ({ fullScreen: !s.fullScreen })),
    addRecentFile: (file) => set((s) => ({
      recentFiles: [file, ...s.recentFiles.filter((f) => f.path !== file.path)].slice(0, 20),
    })),
    clearRecentFiles: () => set({ recentFiles: [] }),
    addBookmark: (bookmark) => set((s) => ({
      bookmarks: [...s.bookmarks, bookmark],
    })),
    removeBookmark: (id) => set((s) => ({
      bookmarks: s.bookmarks.filter((b) => b.id !== id),
    })),

    // Page setup
    setPageSize: (size) => set({ pageSize: size }),
    setPageOrientation: (orientation) => set({ pageOrientation: orientation }),
    setPageMargins: (margins) => set((s) => ({
      pageMargins: { ...s.pageMargins, ...margins },
    })),
    setPageColumns: (cols) => set({ pageColumns: cols }),

    // Watermark
    setWatermarkText: (text) => set({ watermarkText: text }),
    setWatermarkEnabled: (enabled) => set({ watermarkEnabled: enabled }),

    // Header/Footer
    setHeaderText: (text) => set({ headerText: text }),
    setFooterText: (text) => set({ footerText: text }),
    setShowHeaderFooterInEditor: (show) => set({ showHeaderFooterInEditor: show }),
  };
});
