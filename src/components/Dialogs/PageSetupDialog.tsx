import React, { useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, FileText, RotateCw } from 'lucide-react';
import { colors } from '../../theme/colors';

const pageSizes: Record<string, { w: number; h: number; label: string }> = {
  letter: { w: 816, h: 1056, label: 'Letter (8.5" x 11")' },
  a4: { w: 794, h: 1123, label: 'A4 (210mm x 297mm)' },
  legal: { w: 816, h: 1344, label: 'Legal (8.5" x 14")' },
  a3: { w: 1123, h: 1587, label: 'A3 (297mm x 420mm)' },
  a5: { w: 559, h: 794, label: 'A5 (148mm x 210mm)' },
  b5: { w: 665, h: 944, label: 'B5 (176mm x 250mm)' },
};

export default function PageSetupDialog() {
  const {
    showPageSetup, setShowPageSetup,
    pageSize, setPageSize,
    pageOrientation, setPageOrientation,
    pageMargins, setPageMargins,
    pageColumns, setPageColumns,
  } = useDocumentStore();

  const [localMargins, setLocalMargins] = useState(pageMargins);

  if (!showPageSetup) return null;

  const apply = () => {
    setPageMargins(localMargins);
    setShowPageSetup(false);
  };

  return (
    <div className="dialog-overlay" onClick={() => setShowPageSetup(false)}>
      <div className="dialog" style={{ width: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-title">
            <FileText size={18} color={colors.secondary} />
            Page Setup
          </span>
          <button className="dialog-close" onClick={() => setShowPageSetup(false)}>
            <X size={16} />
          </button>
        </div>
        <div className="dialog-body">
          {/* Page Size */}
          <div className="dialog-field">
            <label className="dialog-label">Page Size</label>
            <select
              className="dialog-input"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as any)}
            >
              {Object.entries(pageSizes).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>

          {/* Orientation */}
          <div className="dialog-field">
            <label className="dialog-label">Orientation</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={`dialog-btn ${pageOrientation === 'portrait' ? 'primary' : ''}`}
                onClick={() => setPageOrientation('portrait')}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <div style={{ width: 16, height: 22, border: `2px solid ${pageOrientation === 'portrait' ? 'white' : colors.textMuted}`, borderRadius: 2 }} />
                Portrait
              </button>
              <button
                className={`dialog-btn ${pageOrientation === 'landscape' ? 'primary' : ''}`}
                onClick={() => setPageOrientation('landscape')}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <div style={{ width: 22, height: 16, border: `2px solid ${pageOrientation === 'landscape' ? 'white' : colors.textMuted}`, borderRadius: 2 }} />
                Landscape
              </button>
            </div>
          </div>

          {/* Margins */}
          <div className="dialog-field">
            <label className="dialog-label">Margins (px)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                <div key={side} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: colors.textMuted, width: 44, textTransform: 'capitalize' }}>{side}</span>
                  <input
                    className="dialog-input"
                    type="number"
                    min={0}
                    max={200}
                    value={localMargins[side]}
                    onChange={(e) => setLocalMargins({ ...localMargins, [side]: parseInt(e.target.value) || 0 })}
                    style={{ flex: 1 }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Columns */}
          <div className="dialog-field">
            <label className="dialog-label">Columns</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  className={`dialog-btn ${pageColumns === n ? 'primary' : ''}`}
                  onClick={() => setPageColumns(n)}
                  style={{ flex: 1 }}
                >
                  {n === 1 ? 'One' : n === 2 ? 'Two' : 'Three'}
                </button>
              ))}
            </div>
          </div>

          {/* Margin Presets */}
          <div className="dialog-field">
            <label className="dialog-label">Margin Presets</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { label: 'Normal', m: { top: 72, bottom: 72, left: 72, right: 72 } },
                { label: 'Narrow', m: { top: 36, bottom: 36, left: 36, right: 36 } },
                { label: 'Wide', m: { top: 72, bottom: 72, left: 120, right: 120 } },
                { label: 'Moderate', m: { top: 72, bottom: 72, left: 96, right: 58 } },
              ].map((p) => (
                <button
                  key={p.label}
                  className="dialog-btn"
                  onClick={() => setLocalMargins(p.m)}
                  style={{ fontSize: 11, padding: '4px 12px' }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="dialog-footer">
          <button className="dialog-btn" onClick={() => setShowPageSetup(false)}>Cancel</button>
          <button className="dialog-btn primary" onClick={apply}>Apply</button>
        </div>
      </div>
    </div>
  );
}
