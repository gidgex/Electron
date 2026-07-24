import React, { useState } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { colors } from '../../theme/colors';
import { Bookmark, Plus, Trash2, ArrowRight } from 'lucide-react';

const styles = `
  .bookmarks-panel h3 {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.accent};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .bookmark-add {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .bookmark-input {
    flex: 1;
    padding: 6px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 6px;
    color: ${colors.text};
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.15s;
  }

  .bookmark-input:focus {
    border-color: ${colors.accent};
    box-shadow: 0 0 8px ${colors.accentGlow};
  }

  .bookmark-add-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: none;
    background: ${colors.accent};
    color: white;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .bookmark-add-btn:hover {
    box-shadow: 0 0 12px ${colors.accentGlow};
  }

  .bookmark-card {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    background: ${colors.surfaceLight};
    border-radius: 6px;
    margin-bottom: 4px;
    border: 1px solid ${colors.surfaceBorder};
    cursor: pointer;
    transition: all 0.15s;
  }

  .bookmark-card:hover {
    border-color: ${colors.accent};
    background: ${colors.surfaceHover};
  }

  .bookmark-icon {
    color: ${colors.accent};
    flex-shrink: 0;
  }

  .bookmark-name {
    flex: 1;
    font-size: 12px;
    color: ${colors.text};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .bookmark-time {
    font-size: 10px;
    color: ${colors.textMuted};
  }

  .bookmark-delete {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    border-radius: 4px;
    opacity: 0;
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .bookmark-card:hover .bookmark-delete {
    opacity: 1;
  }

  .bookmark-delete:hover {
    background: ${colors.error};
    color: white;
  }

  .bookmarks-empty {
    text-align: center;
    padding: 24px 0;
    color: ${colors.textMuted};
    font-size: 12px;
  }

  .bookmarks-empty svg {
    margin-bottom: 8px;
    opacity: 0.5;
  }
`;

export default function BookmarksPanel() {
  const editor = useActiveEditor();
  const { bookmarks, addBookmark, removeBookmark } = useDocumentStore();
  const [name, setName] = useState('');

  const addNew = () => {
    if (!name.trim() || !editor) return;
    const { from } = editor.state.selection;
    addBookmark({
      id: Date.now().toString(),
      name: name.trim(),
      pos: from,
      createdAt: Date.now(),
    });
    setName('');
  };

  const goToBookmark = (pos: number) => {
    if (!editor) return;
    editor.chain().focus().setTextSelection(pos).run();
    const domNode = editor.view.domAtPos(pos);
    if (domNode?.node) {
      (domNode.node as HTMLElement).scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="bookmarks-panel">
        <h3>Bookmarks</h3>
        <div className="bookmark-add">
          <input
            className="bookmark-input"
            placeholder="Bookmark name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNew()}
          />
          <button className="bookmark-add-btn" onClick={addNew} title="Add bookmark at cursor">
            <Plus size={14} />
          </button>
        </div>
        {bookmarks.length === 0 ? (
          <div className="bookmarks-empty">
            <Bookmark size={32} />
            <div>No bookmarks yet</div>
            <div style={{ fontSize: 10, marginTop: 4 }}>Place your cursor and add a bookmark</div>
          </div>
        ) : (
          bookmarks.map((b) => (
            <div key={b.id} className="bookmark-card" onClick={() => goToBookmark(b.pos)}>
              <Bookmark size={14} className="bookmark-icon" />
              <span className="bookmark-name">{b.name}</span>
              <span className="bookmark-time">
                {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <button
                className="bookmark-delete"
                onClick={(e) => { e.stopPropagation(); removeBookmark(b.id); }}
                title="Remove bookmark"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}
