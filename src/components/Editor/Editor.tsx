import React, { useEffect, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { editorExtensions } from './extensions';
import { useDocumentStore } from '../../stores/documentStore';
import { colors } from '../../theme/colors';

const editorStyles = `
  .editor-wrapper {
    flex: 1;
    overflow-y: auto;
    display: flex;
    justify-content: center;
    padding: 32px 48px;
    background: var(--bg);
    position: relative;
  }

  .editor-wrapper::before {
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
  }

  .editor-page:hover {
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(232, 93, 155, 0.2), 0 0 40px rgba(123, 47, 247, 0.05);
  }

  .editor-page.dark {
    background: #1a1a2e;
  }

  .editor-page .tiptap {
    padding: 72px 72px 96px 72px;
    min-height: 1056px;
    outline: none;
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a2e;
    caret-color: ${colors.primary};
  }

  .editor-page.dark .tiptap {
    color: #d0d0e8;
  }

  /* Headings */
  .tiptap h1 { font-size: 26pt; font-weight: 700; margin: 24px 0 12px 0; line-height: 1.2; }
  .tiptap h2 { font-size: 20pt; font-weight: 600; margin: 20px 0 10px 0; line-height: 1.3; }
  .tiptap h3 { font-size: 16pt; font-weight: 600; margin: 16px 0 8px 0; line-height: 1.3; }
  .tiptap h4 { font-size: 13pt; font-weight: 600; margin: 14px 0 6px 0; }
  .tiptap h5 { font-size: 11pt; font-weight: 600; margin: 12px 0 4px 0; }
  .tiptap h6 { font-size: 10pt; font-weight: 600; margin: 10px 0 4px 0; color: #666; }

  /* Paragraphs */
  .tiptap p { margin: 0 0 8px 0; }

  /* Lists */
  .tiptap ul, .tiptap ol { padding-left: 24px; margin: 8px 0; }
  .tiptap li { margin: 2px 0; }
  .tiptap li p { margin: 0; }

  /* Task lists */
  .tiptap ul[data-type="taskList"] { list-style: none; padding-left: 4px; }
  .tiptap ul[data-type="taskList"] li { display: flex; align-items: flex-start; gap: 8px; }
  .tiptap ul[data-type="taskList"] li label { flex-shrink: 0; margin-top: 3px; }
  .tiptap ul[data-type="taskList"] li input[type="checkbox"] {
    accent-color: ${colors.primary};
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  /* Blockquote */
  .tiptap blockquote {
    border-left: 3px solid ${colors.primary};
    padding-left: 16px;
    margin: 12px 0;
    color: #555;
    font-style: italic;
  }
  .editor-page.dark .tiptap blockquote { color: #aaa; }

  /* Code blocks */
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
  .tiptap .editor-link {
    color: ${colors.secondary};
    text-decoration: underline;
    cursor: pointer;
    transition: color 0.2s;
  }
  .tiptap .editor-link:hover { color: ${colors.primary}; }

  /* Images */
  .tiptap .editor-image {
    max-width: 100%;
    height: auto;
    border-radius: 4px;
    margin: 8px 0;
    cursor: pointer;
    transition: box-shadow 0.2s;
  }
  .tiptap .editor-image:hover {
    box-shadow: 0 0 0 2px ${colors.primary};
  }
  .tiptap .editor-image.ProseMirror-selectednode {
    box-shadow: 0 0 0 2px ${colors.secondary}, 0 0 12px ${colors.secondaryGlow};
  }

  /* Tables */
  .tiptap .editor-table {
    border-collapse: collapse;
    width: 100%;
    margin: 12px 0;
    overflow: hidden;
    border-radius: 4px;
  }
  .tiptap .editor-table td, .tiptap .editor-table th {
    border: 1px solid #d0d0d0;
    padding: 8px 12px;
    vertical-align: top;
    min-width: 80px;
    position: relative;
  }
  .editor-page.dark .tiptap .editor-table td,
  .editor-page.dark .tiptap .editor-table th { border-color: #3a3a5a; }
  .tiptap .editor-table th {
    background: rgba(123, 47, 247, 0.08);
    font-weight: 600;
  }
  .tiptap .editor-table td.selectedCell,
  .tiptap .editor-table th.selectedCell {
    background: rgba(232, 93, 155, 0.1);
    border-color: ${colors.primary};
  }

  /* Horizontal rule */
  .tiptap hr {
    border: none;
    border-top: 2px solid #e0e0e0;
    margin: 20px 0;
  }
  .editor-page.dark .tiptap hr { border-top-color: #3a3a5a; }

  /* Highlight */
  .tiptap mark { border-radius: 2px; padding: 1px 2px; }

  /* Placeholder */
  .tiptap p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #aaa;
    pointer-events: none;
    height: 0;
    font-style: italic;
  }
`;

export default function Editor() {
  const { tabs, activeTabId, updateTab, zoom, darkDocument } = useDocumentStore();
  const activeTab = tabs.find((t) => t.id === activeTabId);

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
        spellcheck: 'true',
      },
    },
  });

  // Sync editor content when tab changes
  useEffect(() => {
    if (editor && activeTab) {
      const currentContent = editor.getHTML();
      if (currentContent !== activeTab.content && activeTab.content !== undefined) {
        editor.commands.setContent(activeTab.content || '', { emitUpdate: false });
      }
    }
  }, [activeTabId]);

  // Expose editor to window for menu actions
  useEffect(() => {
    (window as any).__editor = editor;
    return () => { delete (window as any).__editor; };
  }, [editor]);

  if (!editor) return null;

  return (
    <>
      <style>{editorStyles}</style>
      <div className="editor-wrapper">
        <div
          className={`editor-page ${darkDocument ? 'dark' : ''}`}
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
    </>
  );
}

export function useActiveEditor() {
  return (window as any).__editor || null;
}
