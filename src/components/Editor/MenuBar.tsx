import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Editor } from '@tiptap/react';
import { useDocumentStore } from '../../stores/documentStore';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Superscript, Subscript,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, CheckSquare,
  Indent, Outdent,
  Undo2, Redo2,
  Image as ImageIcon, Table as TableIcon, Code, Minus, Link as LinkIcon,
  Type, Highlighter, Palette, Search, Printer,
  FileText, ChevronDown, Pilcrow, Quote, RemoveFormatting,
  ZoomIn, ZoomOut, PanelLeft, Moon, Sun,
  Columns2, Bookmark, Star, Calendar, ChevronUp,
  Focus, AlignVerticalSpaceAround, Droplet, BookOpen,
  Paintbrush, CircleDot, SquareCode, Rows3,
  Scissors, Clipboard, ClipboardPaste, Copy,
  TextCursorInput, CaseSensitive, CaseUpper, CaseLower,
  Eye, EyeOff, WrapText, PanelTop,
  AlertCircle, ChevronRight, MessageSquare,
  LayoutList, Braces
} from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .menubar {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px 12px;
    background: ${colors.surface};
    border-bottom: 1px solid ${colors.surfaceBorder};
    flex-wrap: wrap;
    user-select: none;
    position: relative;
    z-index: 10;
  }

  .menubar::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, ${colors.primaryGlow}, ${colors.accentGlow}, transparent);
  }

  .menubar-row2 {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 3px 12px;
    background: ${colors.surface};
    border-bottom: 1px solid ${colors.surfaceBorder};
    flex-wrap: wrap;
    user-select: none;
  }

  .menu-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    color: ${colors.textSecondary};
    border-radius: 5px;
    cursor: pointer;
    transition: all 0.15s ease;
    position: relative;
    flex-shrink: 0;
  }

  .menu-btn:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .menu-btn.active {
    background: rgba(232, 93, 155, 0.15);
    color: ${colors.primary};
    box-shadow: 0 0 8px ${colors.primaryGlow};
  }

  .menu-btn:active {
    transform: scale(0.92);
  }

  .menu-btn svg {
    width: 15px;
    height: 15px;
  }

  .menu-btn.disabled {
    opacity: 0.35;
    pointer-events: none;
  }

  .menu-separator {
    width: 1px;
    height: 22px;
    background: ${colors.surfaceBorder};
    margin: 0 3px;
    flex-shrink: 0;
  }

  .menu-select {
    height: 28px;
    padding: 0 8px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 5px;
    color: ${colors.text};
    font-size: 11px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    outline: none;
    transition: all 0.15s ease;
    appearance: none;
    -webkit-appearance: none;
    padding-right: 22px;
    background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%23a0a0c0' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 6px center;
  }

  .menu-select:hover {
    border-color: ${colors.primary};
    box-shadow: 0 0 8px ${colors.primaryGlow};
  }

  .menu-select:focus {
    border-color: ${colors.primary};
  }

  .menu-select option {
    background: ${colors.surface};
    color: ${colors.text};
  }

  .color-input-wrapper {
    position: relative;
    width: 28px;
    height: 28px;
    border-radius: 5px;
    overflow: hidden;
    cursor: pointer;
    transition: background 0.15s;
  }

  .color-input-wrapper:hover {
    background: ${colors.surfaceHover};
  }

  .color-input-wrapper input[type="color"] {
    position: absolute;
    top: -4px;
    left: -4px;
    width: 36px;
    height: 36px;
    border: none;
    cursor: pointer;
    opacity: 0;
  }

  .color-input-icon {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    pointer-events: none;
    gap: 1px;
  }

  .color-input-bar {
    width: 14px;
    height: 3px;
    border-radius: 1px;
  }

  .menu-group {
    display: flex;
    align-items: center;
    gap: 1px;
  }

  .zoom-display {
    font-size: 10px;
    color: ${colors.textSecondary};
    min-width: 34px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* Ruler */
  .editor-ruler {
    height: 22px;
    background: ${colors.surfaceLight};
    border-bottom: 1px solid ${colors.surfaceBorder};
    display: flex;
    align-items: flex-end;
    padding: 0 72px;
    position: relative;
    user-select: none;
    overflow: hidden;
  }

  .ruler-ticks {
    display: flex;
    width: 816px;
    margin: 0 auto;
    position: relative;
    height: 100%;
    align-items: flex-end;
  }

  .ruler-tick {
    position: absolute;
    bottom: 0;
    width: 1px;
    background: ${colors.textMuted};
  }

  .ruler-label {
    position: absolute;
    bottom: 6px;
    font-size: 8px;
    color: ${colors.textMuted};
    transform: translateX(-50%);
    font-family: 'Inter', sans-serif;
  }

  .ruler-margin-indicator {
    position: absolute;
    bottom: 0;
    height: 100%;
    background: rgba(232, 93, 155, 0.08);
    pointer-events: none;
  }

  /* Line spacing dropdown */
  .ls-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    min-width: 160px;
    background: ${colors.surface};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 8px;
    padding: 4px 0;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    z-index: 100;
    animation: menuFadeIn 0.12s ease;
  }

  @keyframes menuFadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .ls-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 5px 14px;
    border: none;
    background: transparent;
    color: ${colors.textSecondary};
    font-size: 11px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    text-align: left;
    transition: all 0.08s;
  }

  .ls-item:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .ls-item.active {
    color: ${colors.primary};
  }

  .menu-label {
    font-size: 10px;
    color: ${colors.textMuted};
    padding: 0 4px;
    white-space: nowrap;
  }
`;

const fontFamilies = [
  'Inter', 'Arial', 'Times New Roman', 'Georgia', 'Courier New',
  'Verdana', 'Trebuchet MS', 'Palatino', 'Garamond', 'Helvetica',
  'Tahoma', 'Calibri', 'Cambria', 'Segoe UI', 'Comic Sans MS',
  'Century Gothic', 'Book Antiqua', 'Lucida Console', 'Impact',
  'Franklin Gothic Medium',
];

const fontSizes = [
  '6pt', '7pt', '8pt', '9pt', '10pt', '10.5pt', '11pt', '12pt', '14pt', '16pt', '18pt',
  '20pt', '24pt', '28pt', '32pt', '36pt', '48pt', '60pt', '72pt', '96pt',
];

const headingOptions = [
  { label: 'Normal', value: 'paragraph' },
  { label: 'Heading 1', value: '1' },
  { label: 'Heading 2', value: '2' },
  { label: 'Heading 3', value: '3' },
  { label: 'Heading 4', value: '4' },
  { label: 'Heading 5', value: '5' },
  { label: 'Heading 6', value: '6' },
];

const lineHeightOptions = [
  { label: '1.0', value: '1' },
  { label: '1.15', value: '1.15' },
  { label: '1.5', value: '1.5' },
  { label: '1.6', value: '1.6' },
  { label: '2.0', value: '2' },
  { label: '2.5', value: '2.5' },
  { label: '3.0', value: '3' },
];

interface MenuBarProps {
  editor: Editor | null;
}

export default function MenuBar({ editor }: MenuBarProps) {
  const store = useDocumentStore();
  const {
    zoom, setZoom, toggleSidebar, toggleDarkDocument, darkDocument,
    setShowFindReplace, setShowTableDialog, setShowImageDialog, setShowPrintPreview,
    setShowSymbolPicker, setShowLinkDialog, setShowWatermark, setShowHeaderFooter,
    setShowWordCountDetails, setShowPageSetup, setShowDateTimePicker,
    setShowFontDialog,
    showRuler, toggleRuler, showFormatBar,
    focusMode, toggleFocusMode, toggleTypewriterMode, typewriterMode,
    showInvisibles, toggleInvisibles,
    pageMargins,
  } = store;

  const [textColor, setTextColor] = useState('#1a1a2e');
  const [highlightColor, setHighlightColor] = useState('#ffeb3b');
  const [showLineHeightDropdown, setShowLineHeightDropdown] = useState(false);
  const lhRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (lhRef.current && !lhRef.current.contains(e.target as Node)) {
        setShowLineHeightDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!editor) return null;

  const currentHeading = (() => {
    for (let i = 1; i <= 6; i++) {
      if (editor.isActive('heading', { level: i })) return String(i);
    }
    return 'paragraph';
  })();

  const currentFontFamily = editor.getAttributes('textStyle').fontFamily || 'Inter';
  const currentFontSize = editor.getAttributes('textStyle').fontSize || '11pt';
  const currentLineHeight = editor.getAttributes('paragraph')?.lineHeight || editor.getAttributes('heading')?.lineHeight || '1.6';

  const setHeading = (value: string) => {
    if (value === 'paragraph') {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level: parseInt(value) as any }).run();
    }
  };

  const setLineHeight = (value: string) => {
    editor.chain().focus().updateAttributes('paragraph', { lineHeight: value }).run();
    setShowLineHeightDropdown(false);
  };

  // Ruler component
  const renderRuler = () => {
    if (!showRuler) return null;
    const inchWidth = 96; // 96px = 1 inch at screen resolution
    const pageWidthInches = 8.5;
    const totalTicks = pageWidthInches * 8;

    return (
      <div className="editor-ruler">
        <div className="ruler-ticks">
          {/* Left margin indicator */}
          <div className="ruler-margin-indicator" style={{ left: 0, width: pageMargins.left }} />
          {/* Right margin indicator */}
          <div className="ruler-margin-indicator" style={{ right: 0, width: pageMargins.right }} />
          {Array.from({ length: Math.floor(pageWidthInches) + 1 }).map((_, i) => (
            <React.Fragment key={i}>
              {/* Major tick */}
              <div className="ruler-tick" style={{ left: i * inchWidth, height: 10 }} />
              <span className="ruler-label" style={{ left: i * inchWidth }}>{i}</span>
              {/* Minor ticks */}
              {i < pageWidthInches && (
                <>
                  <div className="ruler-tick" style={{ left: i * inchWidth + inchWidth * 0.25, height: 4 }} />
                  <div className="ruler-tick" style={{ left: i * inchWidth + inchWidth * 0.5, height: 7 }} />
                  <div className="ruler-tick" style={{ left: i * inchWidth + inchWidth * 0.75, height: 4 }} />
                </>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{styles}</style>

      {/* Row 1: Main formatting toolbar */}
      <div className="menubar">
        {/* Undo/Redo */}
        <div className="menu-group">
          <button className={`menu-btn ${!editor.can().undo() ? 'disabled' : ''}`} onClick={() => editor.chain().focus().undo().run()} title="Undo (Ctrl+Z)">
            <Undo2 />
          </button>
          <button className={`menu-btn ${!editor.can().redo() ? 'disabled' : ''}`} onClick={() => editor.chain().focus().redo().run()} title="Redo (Ctrl+Y)">
            <Redo2 />
          </button>
        </div>

        <div className="menu-separator" />

        {/* Clipboard */}
        <div className="menu-group">
          <button className="menu-btn" onClick={() => document.execCommand('cut')} title="Cut (Ctrl+X)">
            <Scissors />
          </button>
          <button className="menu-btn" onClick={() => document.execCommand('copy')} title="Copy (Ctrl+C)">
            <Copy />
          </button>
          <button className="menu-btn" onClick={() => document.execCommand('paste')} title="Paste (Ctrl+V)">
            <ClipboardPaste />
          </button>
          <button className="menu-btn" onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} title="Paste as plain text / Clear formatting">
            <RemoveFormatting />
          </button>
        </div>

        <div className="menu-separator" />

        {/* Paragraph Style */}
        <select
          className="menu-select"
          value={currentHeading}
          onChange={(e) => setHeading(e.target.value)}
          style={{ width: 100 }}
          title="Paragraph style"
        >
          {headingOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {/* Font Family */}
        <select
          className="menu-select"
          value={currentFontFamily}
          onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
          style={{ width: 110 }}
          title="Font family"
        >
          {fontFamilies.map((f) => (
            <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
          ))}
        </select>

        {/* Font Size */}
        <select
          className="menu-select"
          value={currentFontSize}
          onChange={(e) => editor.chain().focus().setMark('textStyle', { fontSize: e.target.value }).run()}
          style={{ width: 62 }}
          title="Font size"
        >
          {fontSizes.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {/* Font dialog button */}
        <button className="menu-btn" onClick={() => setShowFontDialog(true)} title="Font settings...">
          <TextCursorInput />
        </button>

        <div className="menu-separator" />

        {/* Text formatting */}
        <div className="menu-group">
          <button className={`menu-btn ${editor.isActive('bold') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold (Ctrl+B)">
            <Bold />
          </button>
          <button className={`menu-btn ${editor.isActive('italic') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic (Ctrl+I)">
            <Italic />
          </button>
          <button className={`menu-btn ${editor.isActive('underline') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline (Ctrl+U)">
            <UnderlineIcon />
          </button>
          <button className={`menu-btn ${editor.isActive('strike') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough">
            <Strikethrough />
          </button>
          <button className={`menu-btn ${editor.isActive('superscript') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleSuperscript().run()} title="Superscript">
            <Superscript />
          </button>
          <button className={`menu-btn ${editor.isActive('subscript') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleSubscript().run()} title="Subscript">
            <Subscript />
          </button>
        </div>

        <div className="menu-separator" />

        {/* Colors */}
        <div className="menu-group">
          <div className="color-input-wrapper" title="Text color">
            <div className="color-input-icon">
              <Type size={14} style={{ color: colors.text }} />
              <div className="color-input-bar" style={{ background: textColor }} />
            </div>
            <input
              type="color"
              value={textColor}
              onChange={(e) => {
                setTextColor(e.target.value);
                editor.chain().focus().setColor(e.target.value).run();
              }}
            />
          </div>
          <div className="color-input-wrapper" title="Highlight color">
            <div className="color-input-icon">
              <Highlighter size={14} style={{ color: colors.text }} />
              <div className="color-input-bar" style={{ background: highlightColor }} />
            </div>
            <input
              type="color"
              value={highlightColor}
              onChange={(e) => {
                setHighlightColor(e.target.value);
                editor.chain().focus().toggleHighlight({ color: e.target.value }).run();
              }}
            />
          </div>
        </div>

        <div className="menu-separator" />

        {/* Alignment */}
        <div className="menu-group">
          <button className={`menu-btn ${editor.isActive({ textAlign: 'left' }) ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('left').run()} title="Align left (Ctrl+L)">
            <AlignLeft />
          </button>
          <button className={`menu-btn ${editor.isActive({ textAlign: 'center' }) ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('center').run()} title="Align center (Ctrl+E)">
            <AlignCenter />
          </button>
          <button className={`menu-btn ${editor.isActive({ textAlign: 'right' }) ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('right').run()} title="Align right (Ctrl+R)">
            <AlignRight />
          </button>
          <button className={`menu-btn ${editor.isActive({ textAlign: 'justify' }) ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('justify').run()} title="Justify (Ctrl+J)">
            <AlignJustify />
          </button>
        </div>

        <div className="menu-separator" />

        {/* Line height dropdown */}
        <div style={{ position: 'relative' }} ref={lhRef}>
          <button
            className="menu-btn"
            onClick={() => setShowLineHeightDropdown(!showLineHeightDropdown)}
            title="Line spacing"
          >
            <Rows3 />
          </button>
          {showLineHeightDropdown && (
            <div className="ls-dropdown">
              {lineHeightOptions.map((opt) => (
                <button
                  key={opt.value}
                  className={`ls-item ${currentLineHeight === opt.value ? 'active' : ''}`}
                  onClick={() => setLineHeight(opt.value)}
                >
                  <span>{opt.label} spacing</span>
                  {currentLineHeight === opt.value && <span style={{ color: colors.primary }}>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="menu-separator" />

        {/* Lists & Indent */}
        <div className="menu-group">
          <button className={`menu-btn ${editor.isActive('bulletList') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet list">
            <List />
          </button>
          <button className={`menu-btn ${editor.isActive('orderedList') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Numbered list">
            <ListOrdered />
          </button>
          <button className={`menu-btn ${editor.isActive('taskList') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleTaskList().run()} title="Task list">
            <CheckSquare />
          </button>
          <button className="menu-btn" onClick={() => (editor.commands as any).indent()} title="Increase indent">
            <Indent />
          </button>
          <button className="menu-btn" onClick={() => (editor.commands as any).outdent()} title="Decrease indent">
            <Outdent />
          </button>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* View controls */}
        <div className="menu-group">
          <button className="menu-btn" onClick={() => setZoom(zoom - 10)} title="Zoom out">
            <ZoomOut />
          </button>
          <span className="zoom-display">{zoom}%</span>
          <button className="menu-btn" onClick={() => setZoom(zoom + 10)} title="Zoom in">
            <ZoomIn />
          </button>
          <div className="menu-separator" />
          <button className={`menu-btn ${darkDocument ? 'active' : ''}`} onClick={toggleDarkDocument} title="Toggle dark document">
            {darkDocument ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button className="menu-btn" onClick={toggleSidebar} title="Toggle sidebar (Ctrl+\\)">
            <PanelLeft />
          </button>
        </div>
      </div>

      {/* Row 2: Insert & Tools toolbar */}
      {showFormatBar && (
        <div className="menubar-row2">
          {/* Insert group */}
          <span className="menu-label">Insert:</span>
          <div className="menu-group">
            <button className="menu-btn" onClick={() => setShowImageDialog(true)} title="Insert image">
              <ImageIcon />
            </button>
            <button className="menu-btn" onClick={() => setShowTableDialog(true)} title="Insert table">
              <TableIcon />
            </button>
            <button className="menu-btn" onClick={() => setShowLinkDialog(true)} title="Insert link (Ctrl+K)">
              <LinkIcon />
            </button>
            <button className="menu-btn" onClick={() => editor.chain().focus().toggleCodeBlock().run()} title="Code block">
              <Code />
            </button>
            <button className="menu-btn" onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal rule">
              <Minus />
            </button>
            <button className={`menu-btn ${editor.isActive('blockquote') ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBlockquote().run()} title="Blockquote">
              <Quote />
            </button>
            <button className="menu-btn" onClick={() => (editor.commands as any).insertPageBreak()} title="Page break">
              <FileText />
            </button>
            <button className="menu-btn" onClick={() => setShowSymbolPicker(true)} title="Special characters">
              <Star />
            </button>
            <button className="menu-btn" onClick={() => setShowDateTimePicker(true)} title="Insert date/time">
              <Calendar />
            </button>
          </div>

          <div className="menu-separator" />

          {/* Callout/admonition */}
          <span className="menu-label">Blocks:</span>
          <div className="menu-group">
            <button className="menu-btn" onClick={() => (editor.commands as any).insertCallout('info')} title="Info callout">
              <AlertCircle />
            </button>
            <button className="menu-btn" onClick={() => (editor.commands as any).insertDetails()} title="Collapsible section">
              <ChevronRight />
            </button>
          </div>

          <div className="menu-separator" />

          {/* Tools group */}
          <span className="menu-label">Tools:</span>
          <div className="menu-group">
            <button className="menu-btn" onClick={() => setShowFindReplace(true)} title="Find & Replace (Ctrl+H)">
              <Search />
            </button>
            <button className="menu-btn" onClick={() => setShowPrintPreview(true)} title="Print preview">
              <Printer />
            </button>
            <button className="menu-btn" onClick={() => setShowWordCountDetails(true)} title="Word count & statistics">
              <LayoutList />
            </button>
            <button className="menu-btn" onClick={() => setShowPageSetup(true)} title="Page setup">
              <FileText />
            </button>
            <button className="menu-btn" onClick={() => setShowHeaderFooter(true)} title="Headers & Footers">
              <AlignVerticalSpaceAround />
            </button>
            <button className="menu-btn" onClick={() => setShowWatermark(true)} title="Watermark">
              <Droplet />
            </button>
          </div>

          <div className="menu-separator" />

          {/* View modes */}
          <span className="menu-label">View:</span>
          <div className="menu-group">
            <button className={`menu-btn ${focusMode ? 'active' : ''}`} onClick={toggleFocusMode} title="Focus mode">
              <Focus />
            </button>
            <button className={`menu-btn ${typewriterMode ? 'active' : ''}`} onClick={toggleTypewriterMode} title="Typewriter mode">
              <BookOpen />
            </button>
            <button className={`menu-btn ${showRuler ? 'active' : ''}`} onClick={toggleRuler} title="Toggle ruler">
              <PanelTop />
            </button>
            <button className={`menu-btn ${showInvisibles ? 'active' : ''}`} onClick={toggleInvisibles} title="Show invisibles">
              {showInvisibles ? <Eye /> : <EyeOff />}
            </button>
          </div>
        </div>
      )}

      {/* Ruler */}
      {renderRuler()}
    </>
  );
}
