import React, { useEffect, useState } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { colors } from '../../theme/colors';

interface HeadingItem {
  level: number;
  text: string;
  pos: number;
}

const styles = `
  .nav-panel h3 {
    font-family: 'Orbitron', sans-serif;
    font-size: 11px;
    font-weight: 600;
    color: ${colors.primary};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    padding: 6px 8px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    color: ${colors.textSecondary};
    transition: all 0.15s ease;
    margin-bottom: 2px;
  }

  .nav-item:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .nav-item .dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: ${colors.accent};
    margin-right: 8px;
    flex-shrink: 0;
  }

  .nav-empty {
    color: ${colors.textMuted};
    font-size: 12px;
    font-style: italic;
    text-align: center;
    padding: 24px 0;
  }
`;

export default function NavigationPanel() {
  const editor = useActiveEditor();
  const [headings, setHeadings] = useState<HeadingItem[]>([]);

  useEffect(() => {
    if (!editor) return;

    const updateHeadings = () => {
      const items: HeadingItem[] = [];
      editor.state.doc.descendants((node: any, pos: number) => {
        if (node.type.name === 'heading') {
          items.push({
            level: node.attrs.level,
            text: node.textContent,
            pos,
          });
        }
      });
      setHeadings(items);
    };

    updateHeadings();
    editor.on('update', updateHeadings);
    return () => editor.off('update', updateHeadings);
  }, [editor]);

  const scrollToHeading = (pos: number) => {
    if (!editor) return;
    editor.chain().focus().setTextSelection(pos).run();
    // Scroll into view
    const domNode = editor.view.domAtPos(pos);
    if (domNode?.node) {
      (domNode.node as HTMLElement).scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="nav-panel">
        <h3>Document Outline</h3>
        {headings.length === 0 ? (
          <div className="nav-empty">No headings found. Add headings to see an outline.</div>
        ) : (
          headings.map((h, i) => (
            <div
              key={i}
              className="nav-item"
              style={{ paddingLeft: `${(h.level - 1) * 16 + 8}px` }}
              onClick={() => scrollToHeading(h.pos)}
            >
              <span className="dot" />
              <span>{h.text || 'Untitled'}</span>
            </div>
          ))
        )}
      </div>
    </>
  );
}
