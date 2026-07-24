import React, { useState } from 'react';
import { MessageSquare, Plus, Trash2, Clock } from 'lucide-react';
import { colors } from '../../theme/colors';

interface Comment {
  id: string;
  text: string;
  author: string;
  timestamp: number;
  resolved: boolean;
}

const styles = `
  .comments-panel h3 {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.accent};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .comment-add {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .comment-input {
    flex: 1;
    padding: 8px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 6px;
    color: ${colors.text};
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.15s;
  }

  .comment-input:focus {
    border-color: ${colors.accent};
    box-shadow: 0 0 8px ${colors.accentGlow};
  }

  .comment-add-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: none;
    background: ${colors.accent};
    color: white;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .comment-add-btn:hover {
    box-shadow: 0 0 12px ${colors.accentGlow};
  }

  .comment-card {
    padding: 10px 12px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
    margin-bottom: 8px;
    border: 1px solid ${colors.surfaceBorder};
    transition: all 0.15s;
  }

  .comment-card:hover {
    border-color: ${colors.accent};
  }

  .comment-card.resolved {
    opacity: 0.5;
  }

  .comment-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .comment-author {
    font-size: 11px;
    font-weight: 600;
    color: ${colors.accent};
  }

  .comment-time {
    font-size: 10px;
    color: ${colors.textMuted};
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .comment-text {
    font-size: 12px;
    color: ${colors.text};
    line-height: 1.5;
  }

  .comment-actions {
    display: flex;
    gap: 4px;
    margin-top: 8px;
  }

  .comment-action-btn {
    padding: 2px 8px;
    font-size: 10px;
    font-family: 'Inter', sans-serif;
    border: 1px solid ${colors.surfaceBorder};
    background: transparent;
    color: ${colors.textMuted};
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .comment-action-btn:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .comments-empty {
    text-align: center;
    padding: 24px 0;
    color: ${colors.textMuted};
    font-size: 12px;
  }

  .comments-empty svg {
    margin-bottom: 8px;
    opacity: 0.5;
  }
`;

export default function CommentsPanel() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  const addComment = () => {
    if (!newComment.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        text: newComment.trim(),
        author: 'You',
        timestamp: Date.now(),
        resolved: false,
      },
    ]);
    setNewComment('');
  };

  const toggleResolved = (id: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c))
    );
  };

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <style>{styles}</style>
      <div className="comments-panel">
        <h3>Comments</h3>
        <div className="comment-add">
          <input
            className="comment-input"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addComment()}
          />
          <button className="comment-add-btn" onClick={addComment}>
            <Plus size={14} />
          </button>
        </div>
        {comments.length === 0 ? (
          <div className="comments-empty">
            <MessageSquare size={32} />
            <div>No comments yet</div>
          </div>
        ) : (
          comments.map((c) => (
            <div key={c.id} className={`comment-card ${c.resolved ? 'resolved' : ''}`}>
              <div className="comment-meta">
                <span className="comment-author">{c.author}</span>
                <span className="comment-time">
                  <Clock size={10} />
                  {formatTime(c.timestamp)}
                </span>
              </div>
              <div className="comment-text">{c.text}</div>
              <div className="comment-actions">
                <button className="comment-action-btn" onClick={() => toggleResolved(c.id)}>
                  {c.resolved ? 'Reopen' : 'Resolve'}
                </button>
                <button className="comment-action-btn" onClick={() => deleteComment(c.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
