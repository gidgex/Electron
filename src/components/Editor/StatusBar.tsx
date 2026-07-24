import React from 'react';
import { Editor } from '@tiptap/react';
import { useDocumentStore } from '../../stores/documentStore';
import { colors } from '../../theme/colors';

const styles = `
  .statusbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 3px 16px;
    background: ${colors.surface};
    border-top: 1px solid ${colors.surfaceBorder};
    font-size: 10.5px;
    color: ${colors.textMuted};
    user-select: none;
    position: relative;
    z-index: 10;
    flex-shrink: 0;
    gap: 8px;
  }

  .statusbar::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, ${colors.accentGlow}, ${colors.secondaryGlow}, transparent);
  }

  .statusbar-section {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .status-item {
    display: flex;
    align-items: center;
    gap: 4px;
    cursor: default;
  }

  .status-item.clickable {
    cursor: pointer;
    border-radius: 3px;
    padding: 1px 4px;
    margin: -1px -4px;
    transition: background 0.15s;
  }

  .status-item.clickable:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${colors.success};
    box-shadow: 0 0 6px ${colors.successGlow};
  }

  .status-dot.dirty {
    background: ${colors.warning};
    box-shadow: 0 0 6px ${colors.warningGlow};
  }

  .status-label {
    color: ${colors.textSecondary};
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 0 6px;
    height: 16px;
    border-radius: 8px;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  .status-goal-bar {
    width: 60px;
    height: 4px;
    background: ${colors.surfaceBorder};
    border-radius: 2px;
    overflow: hidden;
  }

  .status-goal-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.3s;
  }
`;

interface StatusBarProps {
  editor: Editor | null;
}

export default function StatusBar({ editor }: StatusBarProps) {
  const {
    tabs, activeTabId, zoom,
    focusMode, typewriterMode, autoSaveEnabled, spellCheckEnabled,
    setShowWordCountDetails, showStatusBar,
    pageSize, pageOrientation,
  } = useDocumentStore();

  if (!showStatusBar) return null;

  const activeTab = tabs.find((t) => t.id === activeTabId);

  const charCount = editor?.storage.characterCount?.characters() || 0;
  const wordCount = editor?.storage.characterCount?.words() || 0;
  const pageCount = Math.max(1, Math.ceil(charCount / 3000));
  const readingTime = Math.max(1, Math.ceil(wordCount / 238));

  // Cursor position
  const { from, to } = editor?.state?.selection || { from: 0, to: 0 };
  const hasSelection = from !== to;
  const selectedText = hasSelection && editor ? editor.state.doc.textBetween(from, to, ' ') : '';
  const selectedWords = hasSelection ? selectedText.split(/\s+/).filter(Boolean).length : 0;
  const selectedChars = selectedText.length;

  const resolvedPos = editor?.state?.doc?.resolve(from);
  const lineInfo = (() => {
    if (!editor || !resolvedPos) return { line: 1, col: 1 };
    let line = 1;
    let col = 1;
    const doc = editor.state.doc;
    doc.nodesBetween(0, from, (node, pos) => {
      if (node.isBlock && pos < from) line++;
    });
    col = from - (resolvedPos.before(resolvedPos.depth) || 0);
    return { line: Math.max(1, line - 1), col: Math.max(1, col) };
  })();

  // Word count goal
  const goal = activeTab?.wordCountGoal;
  const goalProgress = goal ? Math.min(100, Math.round((wordCount / goal) * 100)) : null;

  return (
    <>
      <style>{styles}</style>
      <div className="statusbar">
        {/* Left section */}
        <div className="statusbar-section">
          <div className="status-item">
            <div className={`status-dot ${activeTab?.isDirty ? 'dirty' : ''}`} />
            <span>{activeTab?.isDirty ? 'Modified' : 'Saved'}</span>
          </div>

          <div className="status-item">
            <span className="status-label">Format:</span>
            <span>{activeTab?.format?.toUpperCase() || 'NEW'}</span>
          </div>

          {autoSaveEnabled && (
            <div className="status-item">
              <span className="status-badge" style={{ background: 'rgba(0,255,163,0.12)', color: colors.success }}>
                Auto-Save
              </span>
            </div>
          )}

          {focusMode && (
            <div className="status-item">
              <span className="status-badge" style={{ background: 'rgba(232,93,155,0.12)', color: colors.primary }}>
                Focus
              </span>
            </div>
          )}

          {typewriterMode && (
            <div className="status-item">
              <span className="status-badge" style={{ background: 'rgba(123,47,247,0.12)', color: colors.accent }}>
                Typewriter
              </span>
            </div>
          )}
        </div>

        {/* Center section */}
        <div className="statusbar-section">
          {hasSelection && (
            <div className="status-item" style={{ color: colors.secondary }}>
              <span>{selectedWords} words, {selectedChars} chars selected</span>
            </div>
          )}
        </div>

        {/* Right section */}
        <div className="statusbar-section">
          {/* Word count goal mini progress */}
          {goal && goalProgress !== null && (
            <div className="status-item" title={`Word goal: ${wordCount}/${goal} (${goalProgress}%)`}>
              <span className="status-label">Goal:</span>
              <div className="status-goal-bar">
                <div
                  className="status-goal-fill"
                  style={{
                    width: `${goalProgress}%`,
                    background: goalProgress >= 100 ? colors.success : colors.primary,
                  }}
                />
              </div>
              <span style={{ color: goalProgress >= 100 ? colors.success : undefined }}>{goalProgress}%</span>
            </div>
          )}

          <div className="status-item clickable" onClick={() => setShowWordCountDetails(true)} title="Click for detailed statistics">
            <span className="status-label">Words:</span>
            <span>{wordCount.toLocaleString()}</span>
          </div>

          <div className="status-item">
            <span className="status-label">Chars:</span>
            <span>{charCount.toLocaleString()}</span>
          </div>

          <div className="status-item">
            <span className="status-label">Pages:</span>
            <span>~{pageCount}</span>
          </div>

          <div className="status-item">
            <span className="status-label">~{readingTime} min read</span>
          </div>

          <div className="status-item">
            <span className="status-label">Ln {lineInfo.line}, Col {lineInfo.col}</span>
          </div>

          <div className="status-item">
            <span className="status-label">{pageSize.toUpperCase()}</span>
          </div>

          <div className="status-item">
            <span className="status-label">Zoom:</span>
            <span>{zoom}%</span>
          </div>

          <div className="status-item">
            <span className="status-label">{spellCheckEnabled ? 'Spell ✓' : 'Spell ✗'}</span>
          </div>
        </div>
      </div>
    </>
  );
}
