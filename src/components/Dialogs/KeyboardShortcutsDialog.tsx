import React, { useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Keyboard } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .kbd-category {
    margin-bottom: 16px;
  }

  .kbd-category-title {
    font-family: 'Orbitron', sans-serif;
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: ${colors.primary};
    margin-bottom: 8px;
    padding-bottom: 4px;
    border-bottom: 1px solid ${colors.surfaceBorder};
  }

  .kbd-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 0;
    font-size: 12px;
  }

  .kbd-action {
    color: ${colors.textSecondary};
  }

  .kbd-keys {
    display: flex;
    gap: 4px;
  }

  .kbd-key {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 22px;
    padding: 0 6px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 4px;
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    color: ${colors.text};
    box-shadow: 0 1px 2px rgba(0,0,0,0.3);
  }

  .kbd-search {
    width: 100%;
    padding: 8px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 8px;
    color: ${colors.text};
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    outline: none;
    margin-bottom: 16px;
  }

  .kbd-search:focus {
    border-color: ${colors.primary};
    box-shadow: 0 0 8px ${colors.primaryGlow};
  }
`;

const shortcutCategories: Record<string, { action: string; keys: string[] }[]> = {
  'File': [
    { action: 'New Document', keys: ['Ctrl', 'N'] },
    { action: 'Open File', keys: ['Ctrl', 'O'] },
    { action: 'Save', keys: ['Ctrl', 'S'] },
    { action: 'Save As', keys: ['Ctrl', 'Shift', 'S'] },
    { action: 'Print', keys: ['Ctrl', 'P'] },
  ],
  'Editing': [
    { action: 'Undo', keys: ['Ctrl', 'Z'] },
    { action: 'Redo', keys: ['Ctrl', 'Y'] },
    { action: 'Cut', keys: ['Ctrl', 'X'] },
    { action: 'Copy', keys: ['Ctrl', 'C'] },
    { action: 'Paste', keys: ['Ctrl', 'V'] },
    { action: 'Select All', keys: ['Ctrl', 'A'] },
    { action: 'Find & Replace', keys: ['Ctrl', 'H'] },
    { action: 'Find', keys: ['Ctrl', 'F'] },
  ],
  'Formatting': [
    { action: 'Bold', keys: ['Ctrl', 'B'] },
    { action: 'Italic', keys: ['Ctrl', 'I'] },
    { action: 'Underline', keys: ['Ctrl', 'U'] },
    { action: 'Strikethrough', keys: ['Ctrl', 'Shift', 'X'] },
    { action: 'Superscript', keys: ['Ctrl', 'Shift', '='] },
    { action: 'Subscript', keys: ['Ctrl', '='] },
    { action: 'Clear Formatting', keys: ['Ctrl', '\\'] },
    { action: 'Increase Indent', keys: ['Tab'] },
    { action: 'Decrease Indent', keys: ['Shift', 'Tab'] },
  ],
  'Paragraphs': [
    { action: 'Align Left', keys: ['Ctrl', 'L'] },
    { action: 'Align Center', keys: ['Ctrl', 'E'] },
    { action: 'Align Right', keys: ['Ctrl', 'R'] },
    { action: 'Justify', keys: ['Ctrl', 'J'] },
    { action: 'Bullet List', keys: ['Ctrl', 'Shift', '8'] },
    { action: 'Numbered List', keys: ['Ctrl', 'Shift', '7'] },
  ],
  'Headings': [
    { action: 'Heading 1', keys: ['Ctrl', 'Alt', '1'] },
    { action: 'Heading 2', keys: ['Ctrl', 'Alt', '2'] },
    { action: 'Heading 3', keys: ['Ctrl', 'Alt', '3'] },
    { action: 'Heading 4', keys: ['Ctrl', 'Alt', '4'] },
    { action: 'Normal Text', keys: ['Ctrl', 'Alt', '0'] },
  ],
  'Insert': [
    { action: 'Insert Link', keys: ['Ctrl', 'K'] },
    { action: 'Insert Image', keys: ['Ctrl', 'Shift', 'I'] },
    { action: 'Insert Table', keys: ['Ctrl', 'Shift', 'T'] },
    { action: 'Insert Code Block', keys: ['Ctrl', 'Shift', 'C'] },
    { action: 'Insert Horizontal Rule', keys: ['Ctrl', 'Shift', 'H'] },
    { action: 'Insert Page Break', keys: ['Ctrl', 'Enter'] },
  ],
  'View': [
    { action: 'Zoom In', keys: ['Ctrl', '+'] },
    { action: 'Zoom Out', keys: ['Ctrl', '-'] },
    { action: 'Reset Zoom', keys: ['Ctrl', '0'] },
    { action: 'Toggle Sidebar', keys: ['Ctrl', '\\'] },
    { action: 'Toggle Focus Mode', keys: ['Ctrl', 'Shift', 'F'] },
    { action: 'Toggle Full Screen', keys: ['F11'] },
  ],
};

export default function KeyboardShortcutsDialog() {
  const { showKeyboardShortcuts, setShowKeyboardShortcuts } = useDocumentStore();
  const [search, setSearch] = useState('');

  if (!showKeyboardShortcuts) return null;

  const filteredCategories = search
    ? Object.fromEntries(
        Object.entries(shortcutCategories)
          .map(([cat, shortcuts]) => [
            cat,
            shortcuts.filter((s) => s.action.toLowerCase().includes(search.toLowerCase())),
          ])
          .filter(([, shortcuts]) => (shortcuts as any[]).length > 0)
      )
    : shortcutCategories;

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowKeyboardShortcuts(false)}>
        <div className="dialog" style={{ width: 500, maxHeight: '80vh' }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <Keyboard size={18} color={colors.accent} />
              Keyboard Shortcuts
            </span>
            <button className="dialog-close" onClick={() => setShowKeyboardShortcuts(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <input
              className="kbd-search"
              placeholder="Search shortcuts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            {Object.entries(filteredCategories).map(([cat, shortcuts]) => (
              <div key={cat} className="kbd-category">
                <div className="kbd-category-title">{cat}</div>
                {(shortcuts as any[]).map((s: any) => (
                  <div key={s.action} className="kbd-row">
                    <span className="kbd-action">{s.action}</span>
                    <div className="kbd-keys">
                      {s.keys.map((k: string, i: number) => (
                        <React.Fragment key={i}>
                          {i > 0 && <span style={{ color: colors.textMuted, fontSize: 10 }}>+</span>}
                          <span className="kbd-key">{k}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="dialog-footer">
            <button className="dialog-btn primary" onClick={() => setShowKeyboardShortcuts(false)}>Close</button>
          </div>
        </div>
      </div>
    </>
  );
}
