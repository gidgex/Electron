import React, { useState } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Calendar } from 'lucide-react';
import { colors } from '../../theme/colors';

const dateFormats = [
  { format: 'full', example: '' },
  { format: 'long', example: '' },
  { format: 'medium', example: '' },
  { format: 'short', example: '' },
];

function getDateFormats(): { label: string; value: string }[] {
  const now = new Date();
  return [
    { label: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), value: 'full-date' },
    { label: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), value: 'long-date' },
    { label: now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }), value: 'medium-date' },
    { label: now.toLocaleDateString('en-US'), value: 'short-date' },
    { label: now.toISOString().split('T')[0], value: 'iso-date' },
    { label: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), value: 'time' },
    { label: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), value: 'time-short' },
    { label: now.toLocaleString('en-US'), value: 'datetime' },
    { label: now.toISOString(), value: 'iso-full' },
    { label: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, value: 'custom' },
  ];
}

export default function DateTimeDialog() {
  const { showDateTimePicker, setShowDateTimePicker } = useDocumentStore();
  const editor = useActiveEditor();
  const [selectedFormat, setSelectedFormat] = useState('long-date');
  const formats = getDateFormats();

  if (!showDateTimePicker) return null;

  const insert = () => {
    if (!editor) return;
    const chosen = formats.find((f) => f.value === selectedFormat);
    if (chosen) {
      editor.chain().focus().insertContent(chosen.label).run();
    }
    setShowDateTimePicker(false);
  };

  return (
    <div className="dialog-overlay" onClick={() => setShowDateTimePicker(false)}>
      <div className="dialog" style={{ width: 400 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-title">
            <Calendar size={18} color={colors.secondary} />
            Insert Date & Time
          </span>
          <button className="dialog-close" onClick={() => setShowDateTimePicker(false)}>
            <X size={16} />
          </button>
        </div>
        <div className="dialog-body">
          <div className="dialog-field">
            <label className="dialog-label">Select Format</label>
            <div style={{
              maxHeight: 280,
              overflowY: 'auto',
              border: `1px solid ${colors.surfaceBorder}`,
              borderRadius: 8,
              background: colors.surfaceLight,
            }}>
              {formats.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setSelectedFormat(f.value)}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '8px 14px',
                    border: 'none',
                    background: selectedFormat === f.value ? 'rgba(232,93,155,0.12)' : 'transparent',
                    color: selectedFormat === f.value ? colors.primary : colors.textSecondary,
                    textAlign: 'left',
                    fontSize: 13,
                    fontFamily: "'Inter', sans-serif",
                    cursor: 'pointer',
                    transition: 'all 0.1s',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="dialog-footer">
          <button className="dialog-btn" onClick={() => setShowDateTimePicker(false)}>Cancel</button>
          <button className="dialog-btn primary" onClick={insert}>Insert</button>
        </div>
      </div>
    </div>
  );
}
