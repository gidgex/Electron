import React, { useState, useEffect } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Link, ExternalLink, Trash2 } from 'lucide-react';
import { colors } from '../../theme/colors';

export default function LinkDialog() {
  const { showLinkDialog, setShowLinkDialog } = useDocumentStore();
  const editor = useActiveEditor();
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [openInNew, setOpenInNew] = useState(true);
  const isEditing = editor?.isActive('link');

  useEffect(() => {
    if (showLinkDialog && editor) {
      const attrs = editor.getAttributes('link');
      if (attrs.href) {
        setUrl(attrs.href);
        setOpenInNew(attrs.target === '_blank');
      }
      const { from, to } = editor.state.selection;
      const selectedText = editor.state.doc.textBetween(from, to);
      if (selectedText) setText(selectedText);
    }
  }, [showLinkDialog]);

  if (!showLinkDialog) return null;

  const apply = () => {
    if (!editor || !url) return;
    const attrs: any = { href: url };
    if (openInNew) attrs.target = '_blank';

    if (text && !editor.state.selection.empty) {
      editor.chain().focus()
        .extendMarkRange('link')
        .setLink(attrs)
        .run();
    } else if (text) {
      editor.chain().focus()
        .insertContent(`<a href="${url}"${openInNew ? ' target="_blank"' : ''}>${text}</a>`)
        .run();
    } else {
      editor.chain().focus().setLink(attrs).run();
    }
    close();
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().unsetLink().run();
    close();
  };

  const close = () => {
    setShowLinkDialog(false);
    setUrl('');
    setText('');
    setOpenInNew(true);
  };

  return (
    <div className="dialog-overlay" onClick={close}>
      <div className="dialog" style={{ width: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <span className="dialog-title">
            <Link size={18} color={colors.secondary} />
            {isEditing ? 'Edit Link' : 'Insert Link'}
          </span>
          <button className="dialog-close" onClick={close}>
            <X size={16} />
          </button>
        </div>
        <div className="dialog-body">
          <div className="dialog-field">
            <label className="dialog-label">URL</label>
            <input
              className="dialog-input"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
            />
          </div>
          <div className="dialog-field">
            <label className="dialog-label">Display Text (optional)</label>
            <input
              className="dialog-input"
              placeholder="Link text"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: colors.textSecondary }}>
            <input
              type="checkbox"
              checked={openInNew}
              onChange={(e) => setOpenInNew(e.target.checked)}
              style={{ accentColor: colors.primary }}
            />
            <ExternalLink size={14} />
            Open in new tab
          </label>
        </div>
        <div className="dialog-footer">
          {isEditing && (
            <button className="dialog-btn" onClick={removeLink} style={{ marginRight: 'auto', color: colors.error }}>
              <Trash2 size={14} style={{ marginRight: 4 }} />
              Remove Link
            </button>
          )}
          <button className="dialog-btn" onClick={close}>Cancel</button>
          <button className="dialog-btn primary" onClick={apply} disabled={!url}>
            {isEditing ? 'Update' : 'Insert'}
          </button>
        </div>
      </div>
    </div>
  );
}
