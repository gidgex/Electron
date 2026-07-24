import React from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, BarChart3, FileText, Type, Hash, Clock, Target } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .wc-stat {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
    border: 1px solid ${colors.surfaceBorder};
  }

  .wc-stat-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .wc-stat-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    flex-shrink: 0;
  }

  .wc-stat-label {
    font-size: 11px;
    color: ${colors.textMuted};
    margin-bottom: 2px;
  }

  .wc-stat-value {
    font-size: 18px;
    font-weight: 600;
    color: ${colors.text};
    font-variant-numeric: tabular-nums;
  }

  .wc-progress {
    margin-top: 4px;
  }

  .wc-progress-bar {
    height: 4px;
    background: ${colors.surfaceBorder};
    border-radius: 2px;
    overflow: hidden;
  }

  .wc-progress-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.3s ease;
  }

  .wc-selection {
    margin-top: 8px;
    padding: 10px 16px;
    background: rgba(123, 47, 247, 0.08);
    border: 1px solid rgba(123, 47, 247, 0.2);
    border-radius: 8px;
  }

  .wc-selection-title {
    font-size: 11px;
    font-weight: 600;
    color: ${colors.accent};
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .wc-selection-stats {
    display: flex;
    gap: 16px;
    font-size: 12px;
    color: ${colors.textSecondary};
  }
`;

export default function WordCountDialog() {
  const { showWordCountDetails, setShowWordCountDetails, tabs, activeTabId } = useDocumentStore();
  const editor = useActiveEditor();
  const activeTab = tabs.find((t) => t.id === activeTabId);

  if (!showWordCountDetails || !editor) return null;

  const chars = editor.storage.characterCount?.characters() || 0;
  const charsNoSpaces = (editor.state.doc.textContent || '').replace(/\s/g, '').length;
  const words = editor.storage.characterCount?.words() || 0;
  const text = editor.state.doc.textContent || '';
  const sentences = text.split(/[.!?]+/).filter((s: string) => s.trim().length > 0).length;
  const paragraphs = (() => {
    let count = 0;
    editor.state.doc.descendants((node: any) => {
      if (node.type.name === 'paragraph' && node.textContent.trim()) count++;
    });
    return count;
  })();
  const pages = Math.max(1, Math.ceil(chars / 3000));
  const readingTime = Math.max(1, Math.ceil(words / 238));
  const speakingTime = Math.max(1, Math.ceil(words / 150));

  // Selection stats
  const { from, to } = editor.state.selection;
  const hasSelection = from !== to;
  const selectedText = hasSelection ? editor.state.doc.textBetween(from, to, ' ') : '';
  const selectedWords = hasSelection ? selectedText.split(/\s+/).filter(Boolean).length : 0;
  const selectedChars = selectedText.length;

  // Word count goal
  const goal = activeTab?.wordCountGoal;
  const goalProgress = goal ? Math.min(100, Math.round((words / goal) * 100)) : null;

  const stats = [
    { icon: <Type size={16} />, label: 'Words', value: words.toLocaleString(), color: colors.primary },
    { icon: <Hash size={16} />, label: 'Characters', value: chars.toLocaleString(), color: colors.secondary },
    { icon: <Hash size={16} />, label: 'Characters (no spaces)', value: charsNoSpaces.toLocaleString(), color: colors.accent },
    { icon: <FileText size={16} />, label: 'Sentences', value: sentences.toLocaleString(), color: colors.success },
    { icon: <FileText size={16} />, label: 'Paragraphs', value: paragraphs.toLocaleString(), color: colors.warning },
    { icon: <FileText size={16} />, label: 'Pages (estimated)', value: `~${pages}`, color: '#ff6b6b' },
    { icon: <Clock size={16} />, label: 'Reading Time', value: `~${readingTime} min`, color: '#4ecdc4' },
    { icon: <Clock size={16} />, label: 'Speaking Time', value: `~${speakingTime} min`, color: '#45b7d1' },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowWordCountDetails(false)}>
        <div className="dialog" style={{ width: 420 }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <BarChart3 size={18} color={colors.secondary} />
              Document Statistics
            </span>
            <button className="dialog-close" onClick={() => setShowWordCountDetails(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body" style={{ gap: 6, maxHeight: '60vh', overflowY: 'auto' }}>
            {stats.map((s) => (
              <div key={s.label} className="wc-stat">
                <div className="wc-stat-left">
                  <div className="wc-stat-icon" style={{ background: `${s.color}18`, color: s.color }}>
                    {s.icon}
                  </div>
                  <div>
                    <div className="wc-stat-label">{s.label}</div>
                  </div>
                </div>
                <span className="wc-stat-value">{s.value}</span>
              </div>
            ))}

            {/* Word count goal */}
            {goal && goalProgress !== null && (
              <div className="wc-stat" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div className="wc-stat-left">
                    <div className="wc-stat-icon" style={{ background: `${colors.primary}18`, color: colors.primary }}>
                      <Target size={16} />
                    </div>
                    <div className="wc-stat-label">Word Count Goal</div>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: goalProgress >= 100 ? colors.success : colors.text }}>
                    {words.toLocaleString()} / {goal.toLocaleString()} ({goalProgress}%)
                  </span>
                </div>
                <div className="wc-progress-bar">
                  <div
                    className="wc-progress-fill"
                    style={{
                      width: `${goalProgress}%`,
                      background: goalProgress >= 100 ? colors.success : colors.gradientPrimary,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Selection */}
            {hasSelection && (
              <div className="wc-selection">
                <div className="wc-selection-title">Selection</div>
                <div className="wc-selection-stats">
                  <span>{selectedWords} words</span>
                  <span>{selectedChars} characters</span>
                </div>
              </div>
            )}
          </div>
          <div className="dialog-footer">
            <button className="dialog-btn primary" onClick={() => setShowWordCountDetails(false)}>Close</button>
          </div>
        </div>
      </div>
    </>
  );
}
