import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, Table as DocxTable, TableRow as DocxTableRow,
  TableCell as DocxTableCell, WidthType, ImageRun, BorderStyle,
  ExternalHyperlink, UnderlineType
} from 'docx';

// Convert HTML to DOCX
export async function htmlToDocx(html: string): Promise<Uint8Array> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const children: any[] = [];

  const processNode = (node: Node): any[] => {
    const items: any[] = [];

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (text.trim()) {
        items.push(new TextRun({ text }));
      }
      return items;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return items;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Headings
    if (/^h[1-6]$/.test(tag)) {
      const level = parseInt(tag[1]);
      const headingMap: Record<number, typeof HeadingLevel[keyof typeof HeadingLevel]> = {
        1: HeadingLevel.HEADING_1,
        2: HeadingLevel.HEADING_2,
        3: HeadingLevel.HEADING_3,
        4: HeadingLevel.HEADING_4,
        5: HeadingLevel.HEADING_5,
        6: HeadingLevel.HEADING_6,
      };
      const runs = getTextRuns(el);
      items.push(new Paragraph({ heading: headingMap[level], children: runs }));
      return items;
    }

    // Paragraph
    if (tag === 'p') {
      const align = el.style.textAlign as string;
      const alignMap: Record<string, typeof AlignmentType[keyof typeof AlignmentType]> = {
        left: AlignmentType.LEFT,
        center: AlignmentType.CENTER,
        right: AlignmentType.RIGHT,
        justify: AlignmentType.JUSTIFIED,
      };
      const runs = getTextRuns(el);
      items.push(new Paragraph({
        children: runs,
        alignment: alignMap[align] || undefined,
      }));
      return items;
    }

    // Lists
    if (tag === 'ul' || tag === 'ol') {
      el.querySelectorAll(':scope > li').forEach((li) => {
        const runs = getTextRuns(li as HTMLElement);
        items.push(new Paragraph({
          children: runs,
          bullet: tag === 'ul' ? { level: 0 } : undefined,
          numbering: tag === 'ol' ? { reference: 'default-numbering', level: 0 } : undefined,
        }));
      });
      return items;
    }

    // Blockquote
    if (tag === 'blockquote') {
      const runs = getTextRuns(el);
      items.push(new Paragraph({
        children: runs,
        indent: { left: 720 },
      }));
      return items;
    }

    // Table
    if (tag === 'table') {
      const rows: DocxTableRow[] = [];
      el.querySelectorAll('tr').forEach((tr) => {
        const cells: DocxTableCell[] = [];
        tr.querySelectorAll('td, th').forEach((td) => {
          const runs = getTextRuns(td as HTMLElement);
          cells.push(new DocxTableCell({
            children: [new Paragraph({ children: runs })],
            width: { size: 100 / tr.children.length, type: WidthType.PERCENTAGE },
          }));
        });
        if (cells.length > 0) {
          rows.push(new DocxTableRow({ children: cells }));
        }
      });
      if (rows.length > 0) {
        items.push(new DocxTable({ rows }));
      }
      return items;
    }

    // Horizontal rule
    if (tag === 'hr') {
      items.push(new Paragraph({
        children: [],
        border: { bottom: { color: '999999', style: BorderStyle.SINGLE, size: 6, space: 1 } },
      }));
      return items;
    }

    // Code block
    if (tag === 'pre') {
      const code = el.textContent || '';
      code.split('\n').forEach((line) => {
        items.push(new Paragraph({
          children: [new TextRun({ text: line, font: 'Courier New', size: 18 })],
        }));
      });
      return items;
    }

    // Recurse for divs and other containers
    Array.from(el.childNodes).forEach((child) => {
      items.push(...processNode(child));
    });

    return items;
  };

  function getTextRuns(el: HTMLElement): TextRun[] {
    const runs: TextRun[] = [];
    const walk = (node: Node, inherited: any = {}) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || '';
        if (text) {
          runs.push(new TextRun({
            text,
            bold: inherited.bold,
            italics: inherited.italics,
            underline: inherited.underline ? { type: UnderlineType.SINGLE } : undefined,
            strike: inherited.strike,
            superScript: inherited.sup,
            subScript: inherited.sub,
            font: inherited.font,
            size: inherited.size,
            color: inherited.color?.replace('#', ''),
          }));
        }
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const child = node as HTMLElement;
      const tag = child.tagName.toLowerCase();
      const style = child.style;
      const newInherited = { ...inherited };

      if (tag === 'strong' || tag === 'b') newInherited.bold = true;
      if (tag === 'em' || tag === 'i') newInherited.italics = true;
      if (tag === 'u') newInherited.underline = true;
      if (tag === 's' || tag === 'del') newInherited.strike = true;
      if (tag === 'sup') newInherited.sup = true;
      if (tag === 'sub') newInherited.sub = true;
      if (tag === 'code') newInherited.font = 'Courier New';
      if (style.fontFamily) newInherited.font = style.fontFamily.replace(/['"]/g, '');
      if (style.fontSize) {
        const pt = parseFloat(style.fontSize);
        if (pt) newInherited.size = pt * 2; // half-points
      }
      if (style.color) newInherited.color = style.color;

      Array.from(child.childNodes).forEach((c) => walk(c, newInherited));
    };
    walk(el);
    return runs;
  }

  Array.from(doc.body.childNodes).forEach((node) => {
    children.push(...processNode(node));
  });

  if (children.length === 0) {
    children.push(new Paragraph({ children: [new TextRun('')] }));
  }

  const docxDoc = new Document({
    sections: [{
      properties: {},
      children,
    }],
    numbering: {
      config: [{
        reference: 'default-numbering',
        levels: [{
          level: 0,
          format: 'decimal' as any,
          text: '%1.',
          alignment: AlignmentType.LEFT,
        }],
      }],
    },
  });

  const buffer = await Packer.toBuffer(docxDoc);
  return new Uint8Array(buffer);
}

// Read DOCX using mammoth
export async function docxToHtml(base64Data: string): Promise<string> {
  const mammoth = await import('mammoth');
  const arrayBuffer = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0)).buffer;
  const result = await mammoth.convertToHtml({ arrayBuffer });
  return result.value;
}
