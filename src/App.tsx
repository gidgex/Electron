import React, { useEffect, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { editorExtensions } from './components/Editor/extensions';
import { useDocumentStore } from './stores/documentStore';
import TitleBar from './components/TitleBar/TitleBar';
import TabBar from './components/TabBar/TabBar';
import MenuBar from './components/Editor/MenuBar';
import StatusBar from './components/Editor/StatusBar';
import Sidebar from './components/Sidebar/Sidebar';
import FindReplace from './components/Dialogs/FindReplace';
import TableDialog from './components/Dialogs/TableDialog';
import ImageDialog from './components/Dialogs/ImageDialog';
import PrintPreview from './components/Dialogs/PrintPreview';
import AboutDialog from './components/Dialogs/AboutDialog';
import PageSetupDialog from './components/Dialogs/PageSetupDialog';
import SymbolPickerDialog from './components/Dialogs/SymbolPickerDialog';
import LinkDialog from './components/Dialogs/LinkDialog';
import WatermarkDialog from './components/Dialogs/WatermarkDialog';
import HeaderFooterDialog from './components/Dialogs/HeaderFooterDialog';
import WordCountDialog from './components/Dialogs/WordCountDialog';
import KeyboardShortcutsDialog from './components/Dialogs/KeyboardShortcutsDialog';
import FontDialog from './components/Dialogs/FontDialog';
import DateTimeDialog from './components/Dialogs/DateTimeDialog';
import { docxToHtml, htmlToDocx } from './services/docxService';
import { odtToHtml, htmlToOdt } from './services/odtService';
import { colors } from './theme/colors';

const editorPageStyles = `
  .app-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: ${colors.bg};
  }

  .app-container.focus-mode .menubar,
  .app-container.focus-mode .menubar-row2,
  .app-container.focus-mode .tabbar,
  .app-container.focus-mode .editor-ruler {
    opacity: 0.15;
    transition: opacity 0.3s;
  }

  .app-container.focus-mode .menubar:hover,
  .app-container.focus-mode .menubar-row2:hover,
  .app-container.focus-mode .tabbar:hover,
  .app-container.focus-mode .editor-ruler:hover {
    opacity: 1;
  }

  .app-body {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .editor-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .editor-scroll {
    flex: 1;
    overflow-y: auto;
    display: flex;
    justify-content: center;
    padding: 32px 48px;
    background: ${colors.bg};
    position: relative;
  }

  .editor-scroll.typewriter-mode {
    padding-top: 40vh;
    padding-bottom: 40vh;
  }

  .editor-scroll::before {
    content: '';
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background:
      radial-gradient(ellipse at 20% 50%, rgba(123, 47, 247, 0.04) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 20%, rgba(232, 93, 155, 0.03) 0%, transparent 50%),
      radial-gradient(ellipse at 50% 80%, rgba(0, 229, 255, 0.03) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }

  .editor-page {
    position: relative;
    z-index: 1;
    width: 816px;
    min-height: 1056px;
    background: #ffffff;
    border-radius: 4px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(123, 47, 247, 0.1);
    transition: box-shadow 0.3s ease;
    flex-shrink: 0;
  }

  .editor-page:hover {
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(232, 93, 155, 0.2), 0 0 40px rgba(123, 47, 247, 0.05);
  }

  .editor-page.dark-doc {
    background: #1a1a2e;
  }

  /* Header/Footer in editor */
  .editor-header-area {
    padding: 12px 72px 8px;
    border-bottom: 1px solid #e8e8e8;
    font-size: 9pt;
    color: #999;
    text-align: center;
    min-height: 32px;
  }

  .editor-footer-area {
    padding: 8px 72px 12px;
    border-top: 1px solid #e8e8e8;
    font-size: 9pt;
    color: #999;
    text-align: center;
    min-height: 32px;
  }

  .dark-doc .editor-header-area,
  .dark-doc .editor-footer-area {
    border-color: #3a3a5a;
    color: #666;
  }

  /* Watermark */
  .editor-watermark {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-45deg);
    font-size: 60px;
    font-weight: 700;
    color: rgba(0,0,0,0.06);
    white-space: nowrap;
    letter-spacing: 8px;
    text-transform: uppercase;
    pointer-events: none;
    z-index: 2;
    user-select: none;
  }

  .dark-doc .editor-watermark {
    color: rgba(255,255,255,0.04);
  }

  .editor-page .tiptap {
    padding: 72px;
    min-height: 1056px;
    outline: none;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a2e;
    caret-color: ${colors.primary};
  }

  .editor-page.dark-doc .tiptap {
    color: #d0d0e8;
  }

  /* Show invisibles */
  .show-invisibles .tiptap p::after {
    content: '¶';
    color: rgba(123, 47, 247, 0.2);
    font-size: 0.8em;
  }

  .show-invisibles .tiptap br::after {
    content: '↵';
    color: rgba(123, 47, 247, 0.2);
  }

  /* Multi-column layout */
  .editor-page.columns-2 .tiptap {
    column-count: 2;
    column-gap: 32px;
    column-rule: 1px solid #e0e0e0;
  }

  .editor-page.columns-3 .tiptap {
    column-count: 3;
    column-gap: 24px;
    column-rule: 1px solid #e0e0e0;
  }

  /* Headings */
  .tiptap h1 { font-size: 26pt; font-weight: 700; margin: 24px 0 12px; line-height: 1.2; }
  .tiptap h2 { font-size: 20pt; font-weight: 600; margin: 20px 0 10px; line-height: 1.3; }
  .tiptap h3 { font-size: 16pt; font-weight: 600; margin: 16px 0 8px; line-height: 1.3; }
  .tiptap h4 { font-size: 13pt; font-weight: 600; margin: 14px 0 6px; }
  .tiptap h5 { font-size: 11pt; font-weight: 600; margin: 12px 0 4px; }
  .tiptap h6 { font-size: 10pt; font-weight: 600; margin: 10px 0 4px; color: #666; }
  .tiptap p { margin: 0 0 8px; }
  .tiptap ul, .tiptap ol { padding-left: 24px; margin: 8px 0; }
  .tiptap li { margin: 2px 0; }
  .tiptap li p { margin: 0; }

  /* Task lists */
  .tiptap ul[data-type="taskList"] { list-style: none; padding-left: 4px; }
  .tiptap ul[data-type="taskList"] li { display: flex; align-items: flex-start; gap: 8px; }
  .tiptap ul[data-type="taskList"] li label { flex-shrink: 0; margin-top: 3px; }
  .tiptap ul[data-type="taskList"] li input[type="checkbox"] {
    accent-color: ${colors.primary}; width: 16px; height: 16px; cursor: pointer;
  }

  /* Blockquote */
  .tiptap blockquote {
    border-left: 3px solid ${colors.primary};
    padding-left: 16px;
    margin: 12px 0;
    color: #555;
    font-style: italic;
  }
  .editor-page.dark-doc .tiptap blockquote { color: #aaa; }

  /* Code */
  .tiptap pre {
    background: #1e1e2e;
    color: #cdd6f4;
    border-radius: 8px;
    padding: 16px;
    margin: 12px 0;
    font-family: 'JetBrains Mono', monospace;
    font-size: 9pt;
    overflow-x: auto;
    border: 1px solid rgba(123, 47, 247, 0.2);
  }
  .tiptap code {
    background: rgba(123, 47, 247, 0.1);
    border-radius: 4px;
    padding: 2px 6px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.9em;
    color: ${colors.primary};
  }
  .tiptap pre code { background: none; padding: 0; color: inherit; }

  /* Links */
  .tiptap .editor-link { color: ${colors.secondary}; text-decoration: underline; cursor: pointer; }
  .tiptap .editor-link:hover { color: ${colors.primary}; }

  /* Images */
  .tiptap .editor-image {
    max-width: 100%; height: auto; border-radius: 4px; margin: 8px 0;
    cursor: pointer; transition: box-shadow 0.2s;
  }
  .tiptap .editor-image:hover { box-shadow: 0 0 0 2px ${colors.primary}; }
  .tiptap .editor-image.ProseMirror-selectednode {
    box-shadow: 0 0 0 2px ${colors.secondary}, 0 0 12px ${colors.secondaryGlow};
  }

  /* Tables */
  .tiptap .editor-table { border-collapse: collapse; width: 100%; margin: 12px 0; overflow: hidden; border-radius: 4px; }
  .tiptap .editor-table td, .tiptap .editor-table th {
    border: 1px solid #d0d0d0; padding: 8px 12px; vertical-align: top; min-width: 80px; position: relative;
  }
  .editor-page.dark-doc .tiptap .editor-table td,
  .editor-page.dark-doc .tiptap .editor-table th { border-color: #3a3a5a; }
  .tiptap .editor-table th { background: rgba(123, 47, 247, 0.08); font-weight: 600; }
  .tiptap .editor-table td.selectedCell,
  .tiptap .editor-table th.selectedCell {
    background: rgba(232, 93, 155, 0.1);
    border-color: ${colors.primary};
  }

  .tiptap hr { border: none; border-top: 2px solid #e0e0e0; margin: 20px 0; }
  .editor-page.dark-doc .tiptap hr { border-top-color: #3a3a5a; }
  .tiptap mark { border-radius: 2px; padding: 1px 2px; }

  /* Page break */
  .tiptap .page-break {
    page-break-after: always;
    border-top: 2px dashed #ccc;
    margin: 24px 0;
    text-align: center;
    color: #999;
    font-size: 10px;
    padding: 4px 0;
    user-select: none;
  }
  .editor-page.dark-doc .tiptap .page-break { border-top-color: #3a3a5a; color: #666; }

  /* Callout blocks */
  .tiptap .callout-block {
    margin: 12px 0;
    border-radius: 0 8px 8px 0;
  }

  /* Details/collapsible */
  .tiptap .editor-details {
    margin: 12px 0;
    border-radius: 8px;
    border: 1px solid #ddd;
  }
  .editor-page.dark-doc .tiptap .editor-details { border-color: #3a3a5a; }

  /* Placeholder */
  .tiptap p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left; color: #aaa; pointer-events: none; height: 0; font-style: italic;
  }

  /* Column resize handle for tables */
  .column-resize-handle {
    position: absolute;
    right: -2px;
    top: 0;
    bottom: 0;
    width: 4px;
    background: ${colors.primary};
    cursor: col-resize;
    z-index: 20;
  }

  .tableWrapper {
    overflow-x: auto;
  }

  .resize-cursor {
    cursor: col-resize;
  }

  /* Focus mode: dim non-current paragraph */
  .app-container.focus-mode .editor-page .tiptap > *:not(.ProseMirror-focused):not(:focus-within) {
    opacity: 0.4;
    transition: opacity 0.3s;
  }

  .app-container.focus-mode .editor-page .tiptap > *:hover {
    opacity: 0.8;
  }
`;

export default function App() {
  const store = useDocumentStore();
  const {
    tabs, activeTabId, updateTab, zoom, darkDocument,
    setShowFindReplace, setShowPrintPreview, setShowAbout,
    setShowTableDialog, setShowImageDialog, setZoom,
    toggleSidebar, toggleDarkDocument, addTab,
    setShowPageSetup, setShowSymbolPicker, setShowLinkDialog,
    setShowWatermark, setShowHeaderFooter, setShowWordCountDetails,
    setShowKeyboardShortcuts, setShowFontDialog, setShowDateTimePicker,
    focusMode, toggleFocusMode, typewriterMode, toggleTypewriterMode,
    toggleRuler, toggleFormatBar, toggleStatusBar,
    toggleAutoSave, toggleSpellCheck, toggleInvisibles,
    showInvisibles,
    watermarkText, watermarkEnabled,
    headerText, footerText, showHeaderFooterInEditor,
    pageMargins, pageColumns,
    autoSaveEnabled, autoSaveInterval,
    addRecentFile,
    spellCheckEnabled,
  } = store;

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const autoSaveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const editor = useEditor({
    extensions: editorExtensions,
    content: activeTab?.content || '',
    onUpdate: ({ editor }) => {
      if (activeTabId) {
        updateTab(activeTabId, {
          content: editor.getHTML(),
          isDirty: true,
        });
      }
    },
    editorProps: {
      attributes: {
        spellcheck: spellCheckEnabled ? 'true' : 'false',
      },
    },
  });

  // Sync content when tab changes
  useEffect(() => {
    if (editor && activeTab) {
      const current = editor.getHTML();
      if (current !== activeTab.content) {
        editor.commands.setContent(activeTab.content || '', { emitUpdate: false });
      }
    }
  }, [activeTabId]);

  // Expose editor globally
  useEffect(() => {
    (window as any).__editor = editor;
    return () => { delete (window as any).__editor; };
  }, [editor]);

  // Auto-save
  useEffect(() => {
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    if (autoSaveEnabled) {
      autoSaveRef.current = setInterval(() => {
        if (activeTab?.isDirty && activeTab?.filePath) {
          handleSave(false);
        }
      }, autoSaveInterval);
    }
    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [autoSaveEnabled, autoSaveInterval, activeTabId]);

  // File operations
  const handleNew = useCallback(() => {
    addTab();
  }, [addTab]);

  const handleOpen = useCallback(async () => {
    const api = window.electronAPI;
    if (!api) return;
    const result = await api.openFile();
    if (!result) return;

    let html = '';
    const { filePath, content, buffer, type } = result;

    if (type === 'txt') {
      html = `<p>${(content || '').replace(/\n/g, '</p><p>')}</p>`;
    } else if (type === 'html' || type === 'htm') {
      html = content || '';
    } else if (type === 'docx' && buffer) {
      html = await docxToHtml(buffer);
    } else if (type === 'odt' && buffer) {
      html = await odtToHtml(buffer);
    }

    const name = filePath.split(/[/\\]/).pop() || 'Document';
    addTab({
      title: name,
      filePath,
      content: html,
      format: type as any,
      isDirty: false,
    });

    addRecentFile({
      path: filePath,
      name,
      timestamp: Date.now(),
      format: type,
    });
  }, [addTab, addRecentFile]);

  const handleSave = useCallback(async (saveAs = false) => {
    const api = window.electronAPI;
    if (!api || !activeTab || !editor) return;

    let filePath = activeTab.filePath;
    if (!filePath || saveAs) {
      filePath = await api.saveFileDialog(activeTab.format || 'docx');
      if (!filePath) return;
    }

    const ext = filePath.split('.').pop()?.toLowerCase();
    const html = editor.getHTML();
    let data: string;
    let encoding: string | undefined;

    if (ext === 'docx') {
      const buffer = await htmlToDocx(html);
      data = btoa(String.fromCharCode(...buffer));
      encoding = 'base64';
    } else if (ext === 'odt') {
      const buffer = await htmlToOdt(html);
      data = btoa(String.fromCharCode(...buffer));
      encoding = 'base64';
    } else if (ext === 'html' || ext === 'htm') {
      data = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:'Inter',sans-serif;font-size:11pt;line-height:1.6;max-width:800px;margin:0 auto;padding:48px;}</style></head><body>${html}</body></html>`;
    } else if (ext === 'txt') {
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      data = tmp.textContent || '';
    } else {
      data = html;
    }

    const result = await api.saveFile({ filePath, data, encoding });
    if (result.success) {
      const name = filePath.split(/[/\\]/).pop() || 'Document';
      updateTab(activeTabId, {
        filePath,
        title: name,
        isDirty: false,
        lastSaved: Date.now(),
        format: ext as any,
      });

      addRecentFile({
        path: filePath,
        name,
        timestamp: Date.now(),
        format: ext || '',
      });
    }
  }, [activeTab, activeTabId, editor, updateTab, addRecentFile]);

  // Text transform helpers
  const applyTextTransform = useCallback((transform: string) => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const text = editor.state.doc.textBetween(from, to);
    let transformed: string;
    switch (transform) {
      case 'uppercase': transformed = text.toUpperCase(); break;
      case 'lowercase': transformed = text.toLowerCase(); break;
      case 'capitalize': transformed = text.replace(/\b\w/g, (c) => c.toUpperCase()); break;
      default: return;
    }
    editor.chain().focus().insertContentAt({ from, to }, transformed).run();
  }, [editor]);

  // Menu action handler
  const handleMenuAction = useCallback((action: string) => {
    switch (action) {
      case 'new': handleNew(); break;
      case 'open': handleOpen(); break;
      case 'save': handleSave(false); break;
      case 'save-as': handleSave(true); break;
      case 'export-pdf':
      case 'export-html':
        handleSave(true); break;
      case 'print':
      case 'print-preview':
        setShowPrintPreview(true); break;
      case 'find-replace': setShowFindReplace(true); break;
      case 'insert-table': setShowTableDialog(true); break;
      case 'insert-image': setShowImageDialog(true); break;
      case 'insert-link': setShowLinkDialog(true); break;
      case 'insert-hr': editor?.chain().focus().setHorizontalRule().run(); break;
      case 'insert-code': editor?.chain().focus().toggleCodeBlock().run(); break;
      case 'insert-page-break': (editor?.commands as any)?.insertPageBreak?.(); break;
      case 'insert-symbol': setShowSymbolPicker(true); break;
      case 'insert-datetime': setShowDateTimePicker(true); break;
      case 'insert-callout-info': (editor?.commands as any)?.insertCallout?.('info'); break;
      case 'insert-callout-warning': (editor?.commands as any)?.insertCallout?.('warning'); break;
      case 'insert-details': (editor?.commands as any)?.insertDetails?.(); break;
      case 'bold': editor?.chain().focus().toggleBold().run(); break;
      case 'italic': editor?.chain().focus().toggleItalic().run(); break;
      case 'underline': editor?.chain().focus().toggleUnderline().run(); break;
      case 'strike': editor?.chain().focus().toggleStrike().run(); break;
      case 'superscript': editor?.chain().focus().toggleSuperscript().run(); break;
      case 'subscript': editor?.chain().focus().toggleSubscript().run(); break;
      case 'clear-format': editor?.chain().focus().clearNodes().unsetAllMarks().run(); break;
      case 'text-uppercase': applyTextTransform('uppercase'); break;
      case 'text-lowercase': applyTextTransform('lowercase'); break;
      case 'text-capitalize': applyTextTransform('capitalize'); break;
      case 'undo': editor?.chain().focus().undo().run(); break;
      case 'redo': editor?.chain().focus().redo().run(); break;
      case 'zoom-in': setZoom(zoom + 10); break;
      case 'zoom-out': setZoom(zoom - 10); break;
      case 'zoom-reset': setZoom(100); break;
      case 'toggle-sidebar': toggleSidebar(); break;
      case 'toggle-dark-doc': toggleDarkDocument(); break;
      case 'toggle-ruler': toggleRuler(); break;
      case 'toggle-format-bar': toggleFormatBar(); break;
      case 'toggle-status-bar': toggleStatusBar(); break;
      case 'toggle-focus': toggleFocusMode(); break;
      case 'toggle-typewriter': toggleTypewriterMode(); break;
      case 'toggle-autosave': toggleAutoSave(); break;
      case 'toggle-spellcheck': toggleSpellCheck(); break;
      case 'toggle-invisibles': toggleInvisibles(); break;
      case 'page-setup': setShowPageSetup(true); break;
      case 'header-footer': setShowHeaderFooter(true); break;
      case 'watermark': setShowWatermark(true); break;
      case 'word-count': setShowWordCountDetails(true); break;
      case 'font-dialog': setShowFontDialog(true); break;
      case 'shortcuts': setShowKeyboardShortcuts(true); break;
      case 'about': setShowAbout(true); break;
    }
  }, [editor, handleNew, handleOpen, handleSave, zoom, toggleSidebar, toggleDarkDocument, applyTextTransform]);

  // Menu actions from Electron native menu
  useEffect(() => {
    const api = window.electronAPI;
    if (!api) return;
    api.onMenuAction(handleMenuAction);
  }, [handleMenuAction]);

  // Menu actions from custom TitleBar dropdown menus
  useEffect(() => {
    const handler = (e: Event) => {
      const action = (e as CustomEvent).detail;
      if (action) handleMenuAction(action);
    };
    window.addEventListener('menu-action', handler);
    return () => window.removeEventListener('menu-action', handler);
  }, [handleMenuAction]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === 'n') { e.preventDefault(); handleNew(); }
      if (mod && e.key === 'o') { e.preventDefault(); handleOpen(); }
      if (mod && e.key === 's' && !e.shiftKey) { e.preventDefault(); handleSave(false); }
      if (mod && e.shiftKey && e.key === 'S') { e.preventDefault(); handleSave(true); }
      if (mod && e.key === 'h') { e.preventDefault(); setShowFindReplace(true); }
      if (mod && e.key === 'f') { e.preventDefault(); setShowFindReplace(true); }
      if (mod && e.key === 'k') { e.preventDefault(); setShowLinkDialog(true); }
      if (mod && e.key === '\\') { e.preventDefault(); toggleSidebar(); }
      if (mod && e.shiftKey && e.key === 'F') { e.preventDefault(); toggleFocusMode(); }
      if (e.key === 'F11') { e.preventDefault(); /* full screen */ }
      if (e.key === 'Escape') {
        setShowFindReplace(false);
        setShowPrintPreview(false);
        setShowPageSetup(false);
        setShowSymbolPicker(false);
        setShowLinkDialog(false);
        setShowWatermark(false);
        setShowHeaderFooter(false);
        setShowWordCountDetails(false);
        setShowKeyboardShortcuts(false);
        setShowFontDialog(false);
        setShowDateTimePicker(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleNew, handleOpen, handleSave, toggleSidebar, toggleFocusMode]);

  // Build page classes
  const pageClasses = [
    'editor-page',
    darkDocument ? 'dark-doc' : '',
    pageColumns === 2 ? 'columns-2' : '',
    pageColumns === 3 ? 'columns-3' : '',
    showInvisibles ? 'show-invisibles' : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      <style>{editorPageStyles}</style>
      <div className={`app-container ${focusMode ? 'focus-mode' : ''}`}>
        <TitleBar />
        <TabBar />
        <MenuBar editor={editor} />
        <div className="app-body">
          <div className="editor-main">
            <div className={`editor-scroll ${typewriterMode ? 'typewriter-mode' : ''}`}>
              <div
                className={pageClasses}
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top center',
                }}
              >
                {/* Watermark */}
                {watermarkEnabled && watermarkText && (
                  <div className="editor-watermark">{watermarkText}</div>
                )}

                {/* Header */}
                {showHeaderFooterInEditor && headerText && (
                  <div className="editor-header-area">{headerText}</div>
                )}

                {/* Editor content */}
                <div style={{
                  padding: `${pageMargins.top}px ${pageMargins.right}px ${pageMargins.bottom}px ${pageMargins.left}px`,
                }}>
                  {editor && <EditorContent editor={editor} />}
                </div>

                {/* Footer */}
                {showHeaderFooterInEditor && footerText && (
                  <div className="editor-footer-area">{footerText}</div>
                )}
              </div>
            </div>
            <StatusBar editor={editor} />
          </div>
          <Sidebar />
        </div>

        {/* All Dialogs */}
        <FindReplace />
        <TableDialog />
        <ImageDialog />
        <PrintPreview />
        <AboutDialog />
        <PageSetupDialog />
        <SymbolPickerDialog />
        <LinkDialog />
        <WatermarkDialog />
        <HeaderFooterDialog />
        <WordCountDialog />
        <KeyboardShortcutsDialog />
        <FontDialog />
        <DateTimeDialog />
      </div>
    </>
  );
}
