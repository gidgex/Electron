import React, { useState } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Table } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .dialog-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    animation: fadeIn 0.15s ease;
    backdrop-filter: blur(4px);
  }

  .dialog {
    background: ${colors.surface};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 16px;
    box-shadow: 0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px ${colors.accentGlow};
    width: 360px;
    animation: slideUp 0.25s ease;
  }

  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid ${colors.surfaceBorder};
  }

  .dialog-title {
    font-family: 'Orbitron', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: ${colors.text};
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .dialog-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    border-radius: 6px;
    transition: all 0.15s;
  }

  .dialog-close:hover { background: ${colors.surfaceHover}; color: ${colors.error}; }

  .dialog-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .dialog-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .dialog-label {
    font-size: 12px;
    color: ${colors.textSecondary};
    font-weight: 500;
  }

  .dialog-input {
    padding: 8px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 8px;
    color: ${colors.text};
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: all 0.15s;
  }

  .dialog-input:focus {
    border-color: ${colors.accent};
    box-shadow: 0 0 8px ${colors.accentGlow};
  }

  .dialog-grid-preview {
    display: grid;
    gap: 2px;
    padding: 8px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
  }

  .dialog-grid-cell {
    width: 24px;
    height: 24px;
    background: ${colors.surfaceBorder};
    border-radius: 3px;
    cursor: pointer;
    transition: all 0.1s;
  }

  .dialog-grid-cell.selected {
    background: ${colors.accent};
    box-shadow: 0 0 6px ${colors.accentGlow};
  }

  .dialog-grid-cell:hover {
    background: ${colors.primary};
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 16px 20px;
    border-top: 1px solid ${colors.surfaceBorder};
  }

  .dialog-btn {
    padding: 8px 20px;
    border-radius: 8px;
    border: 1px solid ${colors.surfaceBorder};
    background: ${colors.surfaceLight};
    color: ${colors.text};
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.15s;
  }

  .dialog-btn:hover { background: ${colors.surfaceHover}; }

  .dialog-btn.primary {
    background: ${colors.accent};
    border-color: ${colors.accent};
    color: white;
  }

  .dialog-btn.primary:hover {
    box-shadow: 0 0 16px ${colors.accentGlow};
  }
`;

export default function TableDialog() {
  const { showTableDialog, setShowTableDialog } = useDocumentStore();
  const editor = useActiveEditor();
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [hoverRows, setHoverRows] = useState(0);
  const [hoverCols, setHoverCols] = useState(0);

  if (!showTableDialog) return null;

  const insert = () => {
    if (!editor) return;
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
    setShowTableDialog(false);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowTableDialog(false)}>
        <div className="dialog" onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <Table size={18} color={colors.accent} />
              Insert Table
            </span>
            <button className="dialog-close" onClick={() => setShowTableDialog(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body">
            <div
              className="dialog-grid-preview"
              style={{
                gridTemplateColumns: `repeat(8, 24px)`,
                justifyContent: 'center',
              }}
            >
              {Array.from({ length: 8 * 8 }).map((_, i) => {
                const r = Math.floor(i / 8) + 1;
                const c = (i % 8) + 1;
                const isHover = r <= (hoverRows || rows) && c <= (hoverCols || cols);
                return (
                  <div
                    key={i}
                    className={`dialog-grid-cell ${isHover ? 'selected' : ''}`}
                    onMouseEnter={() => { setHoverRows(r); setHoverCols(c); }}
                    onMouseLeave={() => { setHoverRows(0); setHoverCols(0); }}
                    onClick={() => { setRows(r); setCols(c); }}
                  />
                );
              })}
            </div>
            <div style={{ textAlign: 'center', color: colors.textSecondary, fontSize: 12 }}>
              {hoverRows || rows} x {hoverCols || cols}
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="dialog-field" style={{ flex: 1 }}>
                <label className="dialog-label">Rows</label>
                <input
                  className="dialog-input"
                  type="number"
                  min={1}
                  max={50}
                  value={rows}
                  onChange={(e) => setRows(parseInt(e.target.value) || 1)}
                />
              </div>
              <div className="dialog-field" style={{ flex: 1 }}>
                <label className="dialog-label">Columns</label>
                <input
                  className="dialog-input"
                  type="number"
                  min={1}
                  max={20}
                  value={cols}
                  onChange={(e) => setCols(parseInt(e.target.value) || 1)}
                />
              </div>
            </div>
          </div>
          <div className="dialog-footer">
            <button className="dialog-btn" onClick={() => setShowTableDialog(false)}>Cancel</button>
            <button className="dialog-btn primary" onClick={insert}>Insert</button>
          </div>
        </div>
      </div>
    </>
  );
}
