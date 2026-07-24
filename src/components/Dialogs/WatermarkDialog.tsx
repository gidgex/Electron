import React, { useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Droplet } from 'lucide-react';
import { colors } from '../../theme/colors';

export default function WatermarkDialog() {
  const {
    showWatermark, setShowWatermark,
    watermarkText, setWatermarkText,
    watermarkEnabled, setWatermarkEnabled,
  } = useDocumentStore();

  const [localText, setLocalText] = useState(watermarkText);

  if (!showWatermark) return null;

  const apply = () => {
    setWatermarkText(localText);
    setWatermarkEnabled(!!localText.trim());
    setShowWatermark(false);
  };

  const remove = () => {
    setWatermarkText('');
    setWatermarkEnabled(false);
    setShowWatermark(false);
  };

  const presets = ['DRAFT', 'CONFIDENTIAL', 'DO NOT COPY', 'SAMPLE', 'FINAL', 'INTERNAL USE ONLY'];

  return (
    <div className="dialog-overlay" onClick={() => setShowWatermark(false)}>
      <div className="dialog" style={{ width: 400 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-title">
            <Droplet size={18} color={colors.accent} />
            Watermark
          </span>
          <button className="dialog-close" onClick={() => setShowWatermark(false)}>
            <X size={16} />
          </button>
        </div>
        <div className="dialog-body">
          <div className="dialog-field">
            <label className="dialog-label">Watermark Text</label>
            <input
              className="dialog-input"
              placeholder="e.g., DRAFT, CONFIDENTIAL"
              value={localText}
              onChange={(e) => setLocalText(e.target.value)}
              autoFocus
            />
          </div>

          <div className="dialog-field">
            <label className="dialog-label">Presets</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {presets.map((p) => (
                <button
                  key={p}
                  className="dialog-btn"
                  onClick={() => setLocalText(p)}
                  style={{ fontSize: 10, padding: '3px 10px' }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div style={{
            background: '#ffffff',
            borderRadius: 8,
            padding: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 120,
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{ fontSize: 11, color: '#ccc', textAlign: 'center', zIndex: 1 }}>
              Preview area<br />with sample text
            </div>
            {localText && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) rotate(-45deg)',
                fontSize: 28,
                fontWeight: 700,
                color: 'rgba(0,0,0,0.08)',
                whiteSpace: 'nowrap',
                letterSpacing: 4,
                textTransform: 'uppercase',
                pointerEvents: 'none',
              }}>
                {localText}
              </div>
            )}
          </div>
        </div>
        <div className="dialog-footer">
          {watermarkEnabled && (
            <button className="dialog-btn" onClick={remove} style={{ marginRight: 'auto', color: colors.error }}>
              Remove
            </button>
          )}
          <button className="dialog-btn" onClick={() => setShowWatermark(false)}>Cancel</button>
          <button className="dialog-btn primary" onClick={apply}>Apply</button>
        </div>
      </div>
    </div>
  );
}
