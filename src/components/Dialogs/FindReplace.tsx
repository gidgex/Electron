import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, ChevronDown, ChevronUp, Replace, Search, Regex } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .find-replace {
    position: fixed;
    top: 120px;
    right: 24px;
    width: 380px;
    background: ${colors.surface};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px ${colors.accentGlow};
    z-index: 100;
    animation: slideDown 0.2s ease;
    backdrop-filter: blur(20px);
  }

  .fr-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid ${colors.surfaceBorder};
  }

  .fr-title {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.secondary};
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .fr-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.15s;
  }

  .fr-close:hover {
    background: ${colors.surfaceHover};
    color: ${colors.error};
  }

  .fr-body {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .fr-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .fr-input {
    flex: 1;
    padding: 8px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 6px;
    color: ${colors.text};
    font-size: 13px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: all 0.15s;
  }

  .fr-input:focus {
    border-color: ${colors.secondary};
    box-shadow: 0 0 8px ${colors.secondaryGlow};
  }

  .fr-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 34px;
    padding: 0 12px;
    gap: 6px;
    border: 1px solid ${colors.surfaceBorder};
    background: ${colors.surfaceLight};
    color: ${colors.text};
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    transition: all 0.15s;
    white-space: nowrap;
  }

  .fr-btn:hover {
    background: ${colors.surfaceHover};
    border-color: ${colors.secondary};
  }

  .fr-btn.primary {
    background: ${colors.accent};
    border-color: ${colors.accent};
    color: white;
  }

  .fr-btn.primary:hover {
    box-shadow: 0 0 12px ${colors.accentGlow};
  }

  .fr-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border: 1px solid ${colors.surfaceBorder};
    background: transparent;
    color: ${colors.textMuted};
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .fr-toggle.active {
    background: rgba(0, 229, 255, 0.12);
    border-color: ${colors.secondary};
    color: ${colors.secondary};
  }

  .fr-toggle:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .fr-count {
    font-size: 11px;
    color: ${colors.textMuted};
    min-width: 60px;
    text-align: center;
  }

  .fr-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    padding-top: 6px;
    border-top: 1px solid ${colors.surfaceBorder};
  }
`;

export default function FindReplace() {
  const { showFindReplace, setShowFindReplace } = useDocumentStore();
  const editor = useActiveEditor();
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [currentMatch, setCurrentMatch] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showFindReplace && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showFindReplace]);

  const findMatches = useCallback(() => {
    if (!editor || !findText) { setMatchCount(0); return []; }
    const content = editor.state.doc.textContent;
    const matches: number[] = [];
    try {
      const flags = matchCase ? 'g' : 'gi';
      const pattern = useRegex ? new RegExp(findText, flags) : new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
      let match;
      while ((match = pattern.exec(content)) !== null) {
        matches.push(match.index);
      }
    } catch (e) { /* invalid regex */ }
    setMatchCount(matches.length);
    return matches;
  }, [editor, findText, useRegex, matchCase]);

  useEffect(() => { findMatches(); }, [findText, useRegex, matchCase]);

  const findNext = () => {
    if (!editor || !findText) return;
    // Use the editor's built-in search
    const { doc } = editor.state;
    const text = doc.textContent;
    const flags = matchCase ? 'g' : 'gi';
    const pattern = useRegex ? findText : findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(pattern, flags);

    const currentPos = editor.state.selection.to;
    // Search from current position
    const after = text.slice(currentPos);
    const match = regex.exec(after);
    if (match) {
      const start = currentPos + match.index;
      editor.chain().focus().setTextSelection({ from: start + 1, to: start + match[0].length + 1 }).run();
      setCurrentMatch((prev) => Math.min(prev + 1, matchCount));
    } else {
      // Wrap around
      const match2 = new RegExp(pattern, flags).exec(text);
      if (match2) {
        editor.chain().focus().setTextSelection({ from: match2.index + 1, to: match2.index + match2[0].length + 1 }).run();
        setCurrentMatch(1);
      }
    }
  };

  const replaceOne = () => {
    if (!editor || !findText) return;
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to);
    const pattern = useRegex ? new RegExp(findText, matchCase ? '' : 'i') : new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? '' : 'i');
    if (pattern.test(selectedText)) {
      editor.chain().focus().insertContentAt({ from, to }, replaceText).run();
    }
    findNext();
  };

  const replaceAll = () => {
    if (!editor || !findText) return;
    const content = editor.getHTML();
    const flags = matchCase ? 'g' : 'gi';
    const pattern = useRegex ? new RegExp(findText, flags) : new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
    const newContent = content.replace(pattern, replaceText);
    editor.commands.setContent(newContent);
    setMatchCount(0);
    setCurrentMatch(0);
  };

  if (!showFindReplace) return null;

  return (
    <>
      <style>{styles}</style>
      <div className="find-replace">
        <div className="fr-header">
          <span className="fr-title">Find & Replace</span>
          <button className="fr-close" onClick={() => setShowFindReplace(false)}>
            <X size={14} />
          </button>
        </div>
        <div className="fr-body">
          <div className="fr-row">
            <input
              ref={inputRef}
              className="fr-input"
              placeholder="Find..."
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && findNext()}
            />
            <button
              className={`fr-toggle ${useRegex ? 'active' : ''}`}
              onClick={() => setUseRegex(!useRegex)}
              title="Use regex"
            >
              <Regex size={14} />
            </button>
            <button
              className={`fr-toggle ${matchCase ? 'active' : ''}`}
              onClick={() => setMatchCase(!matchCase)}
              title="Match case"
              style={{ fontSize: 11, fontWeight: 600 }}
            >
              Aa
            </button>
          </div>
          <div className="fr-row">
            <input
              className="fr-input"
              placeholder="Replace with..."
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && replaceOne()}
            />
            <span className="fr-count">
              {matchCount > 0 ? `${currentMatch}/${matchCount}` : 'No matches'}
            </span>
          </div>
          <div className="fr-actions">
            <button className="fr-btn" onClick={findNext}>
              <Search size={12} />
              Find Next
            </button>
            <button className="fr-btn" onClick={replaceOne}>
              Replace
            </button>
            <button className="fr-btn primary" onClick={replaceAll}>
              Replace All
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
