import React, { useState, useEffect } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Type } from 'lucide-react';
import { colors } from '../../theme/colors';

const fontFamilies = [
  'Inter', 'Arial', 'Times New Roman', 'Georgia', 'Courier New',
  'Verdana', 'Trebuchet MS', 'Palatino', 'Garamond', 'Comic Sans MS',
  'Helvetica', 'Tahoma', 'Impact', 'Lucida Console', 'Cambria',
  'Calibri', 'Book Antiqua', 'Century Gothic', 'Franklin Gothic Medium',
  'Segoe UI',
];

const fontSizes = [
  '6pt', '7pt', '8pt', '9pt', '10pt', '10.5pt', '11pt', '12pt', '14pt',
  '16pt', '18pt', '20pt', '22pt', '24pt', '26pt', '28pt', '32pt', '36pt',
  '40pt', '44pt', '48pt', '54pt', '60pt', '66pt', '72pt', '80pt', '88pt', '96pt',
];

const styles = `
  .font-list {
    max-height: 160px;
    overflow-y: auto;
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 6px;
    background: ${colors.surfaceLight};
  }

  .font-list-item {
    padding: 5px 12px;
    font-size: 12px;
    color: ${colors.textSecondary};
    cursor: pointer;
    transition: all 0.1s;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
  }

  .font-list-item:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .font-list-item.selected {
    background: rgba(232, 93, 155, 0.12);
    color: ${colors.primary};
  }

  .font-preview-box {
    padding: 16px;
    background: #ffffff;
    border-radius: 8px;
    border: 1px solid ${colors.surfaceBorder};
    text-align: center;
    color: #1a1a2e;
    min-height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .font-effects-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .font-effect-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    font-size: 11px;
    color: ${colors.textSecondary};
    cursor: pointer;
  }

  .font-effect-item input {
    accent-color: ${colors.primary};
  }
`;

export default function FontDialog() {
  const { showFontDialog, setShowFontDialog } = useDocumentStore();
  const editor = useActiveEditor();

  const [family, setFamily] = useState('Inter');
  const [size, setSize] = useState('11pt');
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [strike, setStrike] = useState(false);
  const [superscript, setSuperscript] = useState(false);
  const [subscript, setSubscript] = useState(false);
  const [textColor, setTextColor] = useState('#1a1a2e');
  const [smallCaps, setSmallCaps] = useState(false);
  const [allCaps, setAllCaps] = useState(false);
  const [letterSpacing, setLetterSpacing] = useState('0');

  useEffect(() => {
    if (showFontDialog && editor) {
      const ts = editor.getAttributes('textStyle');
      setFamily(ts.fontFamily || 'Inter');
      setSize(ts.fontSize || '11pt');
      setTextColor(ts.color || '#1a1a2e');
      setBold(editor.isActive('bold'));
      setItalic(editor.isActive('italic'));
      setUnderline(editor.isActive('underline'));
      setStrike(editor.isActive('strike'));
      setSuperscript(editor.isActive('superscript'));
      setSubscript(editor.isActive('subscript'));
    }
  }, [showFontDialog, editor]);

  if (!showFontDialog) return null;

  const apply = () => {
    if (!editor) return;
    let chain = editor.chain().focus();
    chain = chain.setFontFamily(family);
    chain = chain.setMark('textStyle', { fontSize: size });
    chain = chain.setColor(textColor);

    if (letterSpacing !== '0') {
      chain = chain.setMark('textStyle', { letterSpacing: `${letterSpacing}px` });
    }
    if (smallCaps) {
      chain = chain.setMark('textStyle', { fontVariant: 'small-caps' });
    }
    if (allCaps) {
      chain = chain.setMark('textStyle', { textTransform: 'uppercase' });
    }

    chain.run();

    // Toggles
    if (bold !== editor.isActive('bold')) editor.chain().focus().toggleBold().run();
    if (italic !== editor.isActive('italic')) editor.chain().focus().toggleItalic().run();
    if (underline !== editor.isActive('underline')) editor.chain().focus().toggleUnderline().run();
    if (strike !== editor.isActive('strike')) editor.chain().focus().toggleStrike().run();
    if (superscript !== editor.isActive('superscript')) editor.chain().focus().toggleSuperscript().run();
    if (subscript !== editor.isActive('subscript')) editor.chain().focus().toggleSubscript().run();

    setShowFontDialog(false);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowFontDialog(false)}>
        <div className="dialog" style={{ width: 520 }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <Type size={18} color={colors.primary} />
              Font
            </span>
            <button className="dialog-close" onClick={() => setShowFontDialog(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body">
            <div style={{ display: 'flex', gap: 12 }}>
              {/* Font Family */}
              <div className="dialog-field" style={{ flex: 2 }}>
                <label className="dialog-label">Font Family</label>
                <input
                  className="dialog-input"
                  value={family}
                  onChange={(e) => setFamily(e.target.value)}
                  style={{ marginBottom: 4 }}
                />
                <div className="font-list">
                  {fontFamilies.map((f) => (
                    <button
                      key={f}
                      className={`font-list-item ${family === f ? 'selected' : ''}`}
                      onClick={() => setFamily(f)}
                      style={{ fontFamily: f }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div className="dialog-field" style={{ flex: 1 }}>
                <label className="dialog-label">Size</label>
                <input
                  className="dialog-input"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  style={{ marginBottom: 4 }}
                />
                <div className="font-list">
                  {fontSizes.map((s) => (
                    <button
                      key={s}
                      className={`font-list-item ${size === s ? 'selected' : ''}`}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Font Effects */}
            <div className="dialog-field">
              <label className="dialog-label">Style & Effects</label>
              <div className="font-effects-grid">
                <label className="font-effect-item">
                  <input type="checkbox" checked={bold} onChange={(e) => setBold(e.target.checked)} />
                  <strong>Bold</strong>
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={italic} onChange={(e) => setItalic(e.target.checked)} />
                  <em>Italic</em>
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={underline} onChange={(e) => setUnderline(e.target.checked)} />
                  <u>Underline</u>
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={strike} onChange={(e) => setStrike(e.target.checked)} />
                  <s>Strikethrough</s>
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={superscript} onChange={(e) => setSuperscript(e.target.checked)} />
                  Superscript
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={subscript} onChange={(e) => setSubscript(e.target.checked)} />
                  Subscript
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={smallCaps} onChange={(e) => setSmallCaps(e.target.checked)} />
                  Small Caps
                </label>
                <label className="font-effect-item">
                  <input type="checkbox" checked={allCaps} onChange={(e) => setAllCaps(e.target.checked)} />
                  ALL CAPS
                </label>
              </div>
            </div>

            {/* Color & Spacing */}
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="dialog-field" style={{ flex: 1 }}>
                <label className="dialog-label">Text Color</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    style={{ width: 32, height: 32, border: 'none', borderRadius: 4, cursor: 'pointer' }}
                  />
                  <input
                    className="dialog-input"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    style={{ flex: 1 }}
                  />
                </div>
              </div>
              <div className="dialog-field" style={{ flex: 1 }}>
                <label className="dialog-label">Letter Spacing (px)</label>
                <input
                  className="dialog-input"
                  type="number"
                  min={-5}
                  max={20}
                  step={0.5}
                  value={letterSpacing}
                  onChange={(e) => setLetterSpacing(e.target.value)}
                />
              </div>
            </div>

            {/* Preview */}
            <div className="dialog-field">
              <label className="dialog-label">Preview</label>
              <div
                className="font-preview-box"
                style={{
                  fontFamily: family,
                  fontSize: size,
                  fontWeight: bold ? 700 : 400,
                  fontStyle: italic ? 'italic' : 'normal',
                  textDecoration: [underline && 'underline', strike && 'line-through'].filter(Boolean).join(' ') || 'none',
                  color: textColor,
                  letterSpacing: `${letterSpacing}px`,
                  fontVariant: smallCaps ? 'small-caps' : 'normal',
                  textTransform: allCaps ? 'uppercase' as const : 'none' as const,
                }}
              >
                The quick brown fox jumps over the lazy dog
              </div>
            </div>
          </div>
          <div className="dialog-footer">
            <button className="dialog-btn" onClick={() => setShowFontDialog(false)}>Cancel</button>
            <button className="dialog-btn primary" onClick={apply}>Apply</button>
          </div>
        </div>
      </div>
    </>
  );
}
