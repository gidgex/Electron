import React from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { colors } from '../../theme/colors';

const styles = `
  .styles-panel h3 {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.secondary};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .style-item {
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    margin-bottom: 4px;
    border: 1px solid transparent;
    transition: all 0.15s ease;
  }

  .style-item:hover {
    background: ${colors.surfaceHover};
    border-color: ${colors.surfaceBorder};
  }

  .style-item.active {
    background: rgba(0, 229, 255, 0.08);
    border-color: ${colors.secondary};
  }

  .style-item .style-name {
    font-size: 11px;
    color: ${colors.textMuted};
    margin-bottom: 2px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .style-item .style-preview {
    color: ${colors.text};
  }
`;

const documentStyles = [
  { name: 'Normal', element: 'paragraph', preview: 'Body text paragraph', style: { fontSize: '13px' } },
  { name: 'Heading 1', element: 'heading', level: 1, preview: 'Large Title', style: { fontSize: '22px', fontWeight: 700 } },
  { name: 'Heading 2', element: 'heading', level: 2, preview: 'Section Header', style: { fontSize: '18px', fontWeight: 600 } },
  { name: 'Heading 3', element: 'heading', level: 3, preview: 'Subsection', style: { fontSize: '15px', fontWeight: 600 } },
  { name: 'Heading 4', element: 'heading', level: 4, preview: 'Minor Heading', style: { fontSize: '13px', fontWeight: 600 } },
  { name: 'Quote', element: 'blockquote', preview: 'Block quotation', style: { fontSize: '13px', fontStyle: 'italic', color: colors.textMuted } },
  { name: 'Code', element: 'codeBlock', preview: 'Code block', style: { fontSize: '12px', fontFamily: 'JetBrains Mono' } },
];

export default function StylesPanel() {
  const editor = useActiveEditor();

  const applyStyle = (s: typeof documentStyles[0]) => {
    if (!editor) return;
    if (s.element === 'paragraph') {
      editor.chain().focus().setParagraph().run();
    } else if (s.element === 'heading') {
      editor.chain().focus().toggleHeading({ level: s.level as any }).run();
    } else if (s.element === 'blockquote') {
      editor.chain().focus().toggleBlockquote().run();
    } else if (s.element === 'codeBlock') {
      editor.chain().focus().toggleCodeBlock().run();
    }
  };

  const isActive = (s: typeof documentStyles[0]) => {
    if (!editor) return false;
    if (s.element === 'paragraph') return !editor.isActive('heading') && !editor.isActive('blockquote') && !editor.isActive('codeBlock');
    if (s.element === 'heading') return editor.isActive('heading', { level: s.level });
    if (s.element === 'blockquote') return editor.isActive('blockquote');
    if (s.element === 'codeBlock') return editor.isActive('codeBlock');
    return false;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="styles-panel">
        <h3>Document Styles</h3>
        {documentStyles.map((s) => (
          <div
            key={s.name}
            className={`style-item ${isActive(s) ? 'active' : ''}`}
            onClick={() => applyStyle(s)}
          >
            <div className="style-name">{s.name}</div>
            <div className="style-preview" style={s.style}>{s.preview}</div>
          </div>
        ))}
      </div>
    </>
  );
}
