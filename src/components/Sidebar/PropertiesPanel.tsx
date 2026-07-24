import React, { useState } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { colors } from '../../theme/colors';
import { FileText, Clock, Type, Hash, Target, BookOpen } from 'lucide-react';

const styles = `
  .props-panel h3 {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.secondary};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .prop-card {
    padding: 10px 12px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
    margin-bottom: 8px;
    border: 1px solid ${colors.surfaceBorder};
  }

  .prop-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 0;
  }

  .prop-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: ${colors.textMuted};
  }

  .prop-value {
    font-size: 12px;
    color: ${colors.text};
    font-variant-numeric: tabular-nums;
  }

  .prop-section-title {
    font-size: 10px;
    font-weight: 600;
    color: ${colors.textMuted};
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 12px 0 6px;
    padding-bottom: 4px;
    border-bottom: 1px solid ${colors.surfaceBorder};
  }

  .goal-input-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
  }

  .goal-input {
    width: 80px;
    padding: 4px 8px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 4px;
    color: ${colors.text};
    font-size: 11px;
    font-family: 'Inter', sans-serif;
    outline: none;
  }

  .goal-input:focus {
    border-color: ${colors.primary};
  }

  .goal-btn {
    padding: 4px 10px;
    border: 1px solid ${colors.surfaceBorder};
    background: transparent;
    color: ${colors.textSecondary};
    border-radius: 4px;
    font-size: 10px;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
    transition: all 0.15s;
  }

  .goal-btn:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .progress-bar {
    height: 6px;
    background: ${colors.surfaceBorder};
    border-radius: 3px;
    overflow: hidden;
    margin-top: 6px;
  }

  .progress-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.3s;
  }
`;

export default function PropertiesPanel() {
  const editor = useActiveEditor();
  const { tabs, activeTabId, updateTab } = useDocumentStore();
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const [goalInput, setGoalInput] = useState('');

  if (!editor || !activeTab) return null;

  const chars = editor.storage.characterCount?.characters() || 0;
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
  const headings = (() => {
    let count = 0;
    editor.state.doc.descendants((node: any) => {
      if (node.type.name === 'heading') count++;
    });
    return count;
  })();
  const images = (() => {
    let count = 0;
    editor.state.doc.descendants((node: any) => {
      if (node.type.name === 'image') count++;
    });
    return count;
  })();
  const tables = (() => {
    let count = 0;
    editor.state.doc.descendants((node: any) => {
      if (node.type.name === 'table') count++;
    });
    return count;
  })();
  const links = (() => {
    let count = 0;
    editor.state.doc.descendants((node: any) => {
      if (node.marks?.some((m: any) => m.type.name === 'link')) count++;
    });
    return count;
  })();

  const pages = Math.max(1, Math.ceil(chars / 3000));
  const readingTime = Math.max(1, Math.ceil(words / 238));

  const goal = activeTab.wordCountGoal;
  const goalProgress = goal ? Math.min(100, Math.round((words / goal) * 100)) : null;

  const setGoal = () => {
    const val = parseInt(goalInput);
    if (val > 0) {
      updateTab(activeTabId, { wordCountGoal: val });
    }
    setGoalInput('');
  };

  const clearGoal = () => {
    updateTab(activeTabId, { wordCountGoal: null });
  };

  const formatDate = (ts: number | null) => {
    if (!ts) return 'Never';
    return new Date(ts).toLocaleString();
  };

  return (
    <>
      <style>{styles}</style>
      <div className="props-panel">
        <h3>Document Info</h3>

        {/* File info */}
        <div className="prop-card">
          <div className="prop-row">
            <span className="prop-label"><FileText size={12} /> Title</span>
            <span className="prop-value">{activeTab.title}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label"><FileText size={12} /> Format</span>
            <span className="prop-value">{activeTab.format?.toUpperCase() || 'New'}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label"><Clock size={12} /> Last Saved</span>
            <span className="prop-value" style={{ fontSize: 10 }}>{formatDate(activeTab.lastSaved)}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label"><Clock size={12} /> Created</span>
            <span className="prop-value" style={{ fontSize: 10 }}>{formatDate(activeTab.createdAt)}</span>
          </div>
        </div>

        {/* Statistics */}
        <div className="prop-section-title">Statistics</div>
        <div className="prop-card">
          <div className="prop-row">
            <span className="prop-label"><Type size={12} /> Words</span>
            <span className="prop-value">{words.toLocaleString()}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label"><Hash size={12} /> Characters</span>
            <span className="prop-value">{chars.toLocaleString()}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Sentences</span>
            <span className="prop-value">{sentences}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Paragraphs</span>
            <span className="prop-value">{paragraphs}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Headings</span>
            <span className="prop-value">{headings}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Pages (~)</span>
            <span className="prop-value">{pages}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label"><BookOpen size={12} /> Reading Time</span>
            <span className="prop-value">~{readingTime} min</span>
          </div>
        </div>

        {/* Content */}
        <div className="prop-section-title">Content</div>
        <div className="prop-card">
          <div className="prop-row">
            <span className="prop-label">Images</span>
            <span className="prop-value">{images}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Tables</span>
            <span className="prop-value">{tables}</span>
          </div>
          <div className="prop-row">
            <span className="prop-label">Links</span>
            <span className="prop-value">{links}</span>
          </div>
        </div>

        {/* Word Count Goal */}
        <div className="prop-section-title">Word Count Goal</div>
        <div className="prop-card">
          {goal ? (
            <>
              <div className="prop-row">
                <span className="prop-label"><Target size={12} /> Goal</span>
                <span className="prop-value" style={{ color: goalProgress! >= 100 ? colors.success : colors.text }}>
                  {words.toLocaleString()} / {goal.toLocaleString()} ({goalProgress}%)
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${goalProgress}%`,
                    background: goalProgress! >= 100 ? colors.success : colors.gradientPrimary,
                  }}
                />
              </div>
              <div style={{ marginTop: 8 }}>
                <button className="goal-btn" onClick={clearGoal}>Remove Goal</button>
              </div>
            </>
          ) : (
            <div className="goal-input-row">
              <input
                className="goal-input"
                type="number"
                placeholder="Words"
                min={1}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setGoal()}
              />
              <button className="goal-btn" onClick={setGoal}>Set Goal</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
