import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Superscript from '@tiptap/extension-superscript';
import Subscript from '@tiptap/extension-subscript';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Link from '@tiptap/extension-link';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { Extension, Node } from '@tiptap/core';

const lowlight = createLowlight(common);

// Custom FontSize extension
const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return { types: ['textStyle'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        fontSize: {
          default: null,
          parseHTML: (element) => element.style.fontSize?.replace(/['"]+/g, ''),
          renderHTML: (attributes) => {
            if (!attributes.fontSize) return {};
            return { style: `font-size: ${attributes.fontSize}` };
          },
        },
      },
    }];
  },
});

// Custom LineHeight extension
const LineHeight = Extension.create({
  name: 'lineHeight',
  addOptions() {
    return { types: ['paragraph', 'heading'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        lineHeight: {
          default: null,
          parseHTML: (element) => element.style.lineHeight || null,
          renderHTML: (attributes) => {
            if (!attributes.lineHeight) return {};
            return { style: `line-height: ${attributes.lineHeight}` };
          },
        },
      },
    }];
  },
});

// Paragraph spacing (space before/after)
const ParagraphSpacing = Extension.create({
  name: 'paragraphSpacing',
  addOptions() {
    return { types: ['paragraph', 'heading'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        spaceBefore: {
          default: null,
          parseHTML: (element) => element.style.marginTop ? parseInt(element.style.marginTop) : null,
          renderHTML: (attributes) => {
            if (!attributes.spaceBefore) return {};
            return { style: `margin-top: ${attributes.spaceBefore}px` };
          },
        },
        spaceAfter: {
          default: null,
          parseHTML: (element) => element.style.marginBottom ? parseInt(element.style.marginBottom) : null,
          renderHTML: (attributes) => {
            if (!attributes.spaceAfter) return {};
            return { style: `margin-bottom: ${attributes.spaceAfter}px` };
          },
        },
      },
    }];
  },
});

// Custom Indent extension
const Indent = Extension.create({
  name: 'indent',
  addOptions() {
    return { types: ['paragraph', 'heading', 'listItem'], minLevel: 0, maxLevel: 8 };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        indent: {
          default: 0,
          parseHTML: (element) => {
            const ml = element.style.marginLeft;
            if (ml) return parseInt(ml) / 40;
            return 0;
          },
          renderHTML: (attributes) => {
            if (!attributes.indent || attributes.indent === 0) return {};
            return { style: `margin-left: ${attributes.indent * 40}px` };
          },
        },
      },
    }];
  },
  addCommands(): any {
    return {
      indent: () => ({ tr, state, dispatch }: any) => {
        const { selection } = state;
        const { from, to } = selection;
        state.doc.nodesBetween(from, to, (node: any, pos: number) => {
          if (this.options.types.includes(node.type.name)) {
            const currentIndent = node.attrs.indent || 0;
            if (currentIndent < this.options.maxLevel) {
              if (dispatch) {
                tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: currentIndent + 1 });
              }
            }
          }
        });
        return true;
      },
      outdent: () => ({ tr, state, dispatch }: any) => {
        const { selection } = state;
        const { from, to } = selection;
        state.doc.nodesBetween(from, to, (node: any, pos: number) => {
          if (this.options.types.includes(node.type.name)) {
            const currentIndent = node.attrs.indent || 0;
            if (currentIndent > this.options.minLevel) {
              if (dispatch) {
                tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: currentIndent - 1 });
              }
            }
          }
        });
        return true;
      },
    };
  },
});

// Text transform extension (uppercase, lowercase, capitalize)
const TextTransform = Extension.create({
  name: 'textTransform',
  addOptions() {
    return { types: ['textStyle'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        textTransform: {
          default: null,
          parseHTML: (element) => element.style.textTransform || null,
          renderHTML: (attributes) => {
            if (!attributes.textTransform) return {};
            return { style: `text-transform: ${attributes.textTransform}` };
          },
        },
      },
    }];
  },
});

// Letter spacing extension
const LetterSpacing = Extension.create({
  name: 'letterSpacing',
  addOptions() {
    return { types: ['textStyle'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        letterSpacing: {
          default: null,
          parseHTML: (element) => element.style.letterSpacing || null,
          renderHTML: (attributes) => {
            if (!attributes.letterSpacing) return {};
            return { style: `letter-spacing: ${attributes.letterSpacing}` };
          },
        },
      },
    }];
  },
});

// Page break node
const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,
  parseHTML() {
    return [{ tag: 'div[data-page-break]' }];
  },
  renderHTML() {
    return ['div', { 'data-page-break': '', class: 'page-break', style: 'page-break-after: always; border-top: 2px dashed #ccc; margin: 24px 0; text-align: center; color: #999; font-size: 10px; padding: 4px 0;' }, 'Page Break'];
  },
  addCommands(): any {
    return {
      insertPageBreak: () => ({ commands }: any) => {
        return commands.insertContent({ type: this.name });
      },
    };
  },
});

// Horizontal rule enhanced (already in StarterKit, but we keep configuration)

// Callout/admonition block
const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,
  addAttributes() {
    return {
      type: {
        default: 'info',
        parseHTML: (element) => element.getAttribute('data-callout-type') || 'info',
        renderHTML: (attributes) => ({ 'data-callout-type': attributes.type }),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'div[data-callout]' }];
  },
  renderHTML({ HTMLAttributes }) {
    const typeColors: Record<string, string> = {
      info: '#3b82f6',
      warning: '#f59e0b',
      error: '#ef4444',
      success: '#10b981',
      note: '#8b5cf6',
    };
    const color = typeColors[HTMLAttributes['data-callout-type']] || typeColors.info;
    return ['div', {
      'data-callout': '',
      'data-callout-type': HTMLAttributes['data-callout-type'],
      class: 'callout-block',
      style: `border-left: 4px solid ${color}; background: ${color}11; padding: 12px 16px; border-radius: 0 8px 8px 0; margin: 12px 0;`,
    }, 0];
  },
  addCommands(): any {
    return {
      insertCallout: (type: string = 'info') => ({ commands }: any) => {
        return commands.insertContent({
          type: this.name,
          attrs: { type },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: ' ' }] }],
        });
      },
    };
  },
});

// Details/Summary (collapsible) block
const Details = Node.create({
  name: 'details',
  group: 'block',
  content: 'detailsSummary block+',
  defining: true,
  parseHTML() {
    return [{ tag: 'details' }];
  },
  renderHTML() {
    return ['details', { class: 'editor-details', style: 'border: 1px solid #ddd; border-radius: 8px; padding: 0; margin: 12px 0;' }, 0];
  },
  addCommands(): any {
    return {
      insertDetails: () => ({ commands }: any) => {
        return commands.insertContent({
          type: this.name,
          content: [
            { type: 'detailsSummary', content: [{ type: 'text', text: 'Click to expand' }] },
            { type: 'paragraph', content: [{ type: 'text', text: 'Content here...' }] },
          ],
        });
      },
    };
  },
});

const DetailsSummary = Node.create({
  name: 'detailsSummary',
  content: 'inline*',
  defining: true,
  parseHTML() {
    return [{ tag: 'summary' }];
  },
  renderHTML() {
    return ['summary', { style: 'cursor: pointer; padding: 10px 16px; font-weight: 600; background: rgba(123,47,247,0.05); border-radius: 8px;' }, 0];
  },
});

// Emoji node
const EmojiNode = Node.create({
  name: 'emoji',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return {
      emoji: { default: '' },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-emoji]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', { 'data-emoji': '', style: 'font-size: 1.2em;' }, HTMLAttributes.emoji];
  },
});

// Small caps mark
const SmallCaps = Extension.create({
  name: 'smallCaps',
  addOptions() {
    return { types: ['textStyle'] };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        fontVariant: {
          default: null,
          parseHTML: (element) => element.style.fontVariant || null,
          renderHTML: (attributes) => {
            if (!attributes.fontVariant) return {};
            return { style: `font-variant: ${attributes.fontVariant}` };
          },
        },
      },
    }];
  },
});

export const editorExtensions = [
  StarterKit.configure({
    codeBlock: false,
    heading: { levels: [1, 2, 3, 4, 5, 6] },
  }),
  Underline,
  TextAlign.configure({
    types: ['heading', 'paragraph'],
    alignments: ['left', 'center', 'right', 'justify'],
  }),
  TextStyle,
  Color,
  FontFamily,
  FontSize,
  LineHeight,
  ParagraphSpacing,
  Indent,
  TextTransform,
  LetterSpacing,
  SmallCaps,
  Highlight.configure({ multicolor: true }),
  Image.configure({
    inline: true,
    allowBase64: true,
    HTMLAttributes: { class: 'editor-image' },
  }),
  Table.configure({
    resizable: true,
    HTMLAttributes: { class: 'editor-table' },
  }),
  TableRow,
  TableCell,
  TableHeader,
  TaskList,
  TaskItem.configure({ nested: true }),
  Superscript,
  Subscript,
  Placeholder.configure({
    placeholder: 'Start typing your document...',
  }),
  CharacterCount,
  Link.configure({
    openOnClick: false,
    HTMLAttributes: { class: 'editor-link' },
  }),
  CodeBlockLowlight.configure({ lowlight }),
  PageBreak,
  Callout,
  Details,
  DetailsSummary,
  EmojiNode,
];
