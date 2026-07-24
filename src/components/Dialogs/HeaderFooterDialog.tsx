import React, { useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, AlignVerticalSpaceAround } from 'lucide-react';
import { colors } from '../../theme/colors';

export default function HeaderFooterDialog() {
  const {
    showHeaderFooter, setShowHeaderFooter,
    headerText, setHeaderText,
    footerText, setFooterText,
    showHeaderFooterInEditor, setShowHeaderFooterInEditor,
  } = useDocumentStore();

  const [localHeader, setLocalHeader] = useState(headerText);
  const [localFooter, setLocalFooter] = useState(footerText);
  const [localShow, setLocalShow] = useState(showHeaderFooterInEditor);

  if (!showHeaderFooter) return null;

  const apply = () => {
    setHeaderText(localHeader);
    setFooterText(localFooter);
    setShowHeaderFooterInEditor(localShow);
    setShowHeaderFooter(false);
  };

  const insertField = (field: string, target: 'header' | 'footer') => {
    const value = `{${field}}`;
    if (target === 'header') setLocalHeader((v) => v + value);
    else setLocalFooter((v) => v + value);
  };

  const fields = [
    { label: 'Page Number', value: 'page' },
    { label: 'Total Pages', value: 'pages' },
    { label: 'Date', value: 'date' },
    { label: 'Time', value: 'time' },
    { label: 'Document Title', value: 'title' },
    { label: 'Author', value: 'author' },
  ];

  return (
    <div className="dialog-overlay" onClick={() => setShowHeaderFooter(false)}>
      <div className="dialog" style={{ width: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-title">
            <AlignVerticalSpaceAround size={18} color={colors.secondary} />
            Headers & Footers
          </span>
          <button className="dialog-close" onClick={() => setShowHeaderFooter(false)}>
            <X size={16} />
          </button>
        </div>
        <div className="dialog-body">
          {/* Header */}
          <div className="dialog-field">
            <label className="dialog-label">Header</label>
            <input
              className="dialog-input"
              placeholder="Header text (leave empty for none)"
              value={localHeader}
              onChange={(e) => setLocalHeader(e.target.value)}
            />
          </div>

          {/* Footer */}
          <div className="dialog-field">
            <label className="dialog-label">Footer</label>
            <input
              className="dialog-input"
              placeholder="Footer text (leave empty for none)"
              value={localFooter}
              onChange={(e) => setLocalFooter(e.target.value)}
            />
          </div>

          {/* Insert Fields */}
          <div className="dialog-field">
            <label className="dialog-label">Insert Fields</label>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {fields.map((f) => (
                <div key={f.value} style={{ display: 'flex', gap: 2 }}>
                  <button
                    className="dialog-btn"
                    onClick={() => insertField(f.value, 'header')}
                    style={{ fontSize: 10, padding: '2px 8px' }}
                    title={`Insert into header`}
                  >
                    H: {f.label}
                  </button>
                  <button
                    className="dialog-btn"
                    onClick={() => insertField(f.value, 'footer')}
                    style={{ fontSize: 10, padding: '2px 8px' }}
                    title={`Insert into footer`}
                  >
                    F: {f.label}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Show toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: colors.textSecondary }}>
            <input
              type="checkbox"
              checked={localShow}
              onChange={(e) => setLocalShow(e.target.checked)}
              style={{ accentColor: colors.primary }}
            />
            Show headers and footers in editor
          </label>

          {/* Preview */}
          <div style={{
            background: '#ffffff',
            borderRadius: 8,
            overflow: 'hidden',
            border: `1px solid ${colors.surfaceBorder}`,
          }}>
            {(localHeader || localShow) && (
              <div style={{
                padding: '6px 16px',
                borderBottom: '1px solid #eee',
                fontSize: 10,
                color: '#999',
                textAlign: 'center',
              }}>
                {localHeader || 'Header area'}
              </div>
            )}
            <div style={{ padding: 16, minHeight: 60, fontSize: 11, color: '#ccc', textAlign: 'center' }}>
              Document content preview
            </div>
            {(localFooter || localShow) && (
              <div style={{
                padding: '6px 16px',
                borderTop: '1px solid #eee',
                fontSize: 10,
                color: '#999',
                textAlign: 'center',
              }}>
                {localFooter || 'Footer area'}
              </div>
            )}
          </div>
        </div>
        <div className="dialog-footer">
          <button className="dialog-btn" onClick={() => setShowHeaderFooter(false)}>Cancel</button>
          <button className="dialog-btn primary" onClick={apply}>Apply</button>
        </div>
      </div>
    </div>
  );
}
