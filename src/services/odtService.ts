import JSZip from 'jszip';

// Convert HTML to ODT
export async function htmlToOdt(html: string): Promise<Uint8Array> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Build ODF XML content
  let bodyContent = '';

  const escapeXml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const processNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeXml(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Headings
    if (/^h([1-6])$/.test(tag)) {
      const level = tag[1];
      const text = Array.from(el.childNodes).map(processInline).join('');
      return `<text:h text:style-name="Heading_20_${level}" text:outline-level="${level}">${text}</text:h>\n`;
    }

    // Paragraph
    if (tag === 'p') {
      const text = Array.from(el.childNodes).map(processInline).join('');
      return `<text:p text:style-name="Text_20_body">${text}</text:p>\n`;
    }

    // Lists
    if (tag === 'ul' || tag === 'ol') {
      let items = '';
      el.querySelectorAll(':scope > li').forEach((li) => {
        const text = Array.from(li.childNodes).map(processInline).join('');
        items += `<text:list-item><text:p text:style-name="List_20_Contents">${text}</text:p></text:list-item>\n`;
      });
      return `<text:list text:style-name="List_20_1">${items}</text:list>\n`;
    }

    // Table
    if (tag === 'table') {
      const rows = el.querySelectorAll('tr');
      let cols = 0;
      rows.forEach((r) => { cols = Math.max(cols, r.children.length); });
      let tableXml = `<table:table table:name="Table1" table:style-name="Table1">\n`;
      for (let i = 0; i < cols; i++) {
        tableXml += `<table:table-column/>\n`;
      }
      rows.forEach((tr) => {
        tableXml += '<table:table-row>\n';
        Array.from(tr.children).forEach((td) => {
          const text = Array.from(td.childNodes).map(processInline).join('');
          tableXml += `<table:table-cell><text:p>${text}</text:p></table:table-cell>\n`;
        });
        tableXml += '</table:table-row>\n';
      });
      tableXml += '</table:table>\n';
      return tableXml;
    }

    // Blockquote
    if (tag === 'blockquote') {
      const text = Array.from(el.childNodes).map(processInline).join('');
      return `<text:p text:style-name="Quotations">${text}</text:p>\n`;
    }

    // Pre/Code
    if (tag === 'pre') {
      const lines = (el.textContent || '').split('\n');
      return lines.map((l) =>
        `<text:p text:style-name="Preformatted_20_Text">${escapeXml(l)}</text:p>`
      ).join('\n');
    }

    // HR
    if (tag === 'hr') {
      return `<text:p text:style-name="Horizontal_20_Line"/>\n`;
    }

    // Default: recurse
    return Array.from(el.childNodes).map(processNode).join('');
  };

  const processInline = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeXml(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(processInline).join('');

    if (tag === 'strong' || tag === 'b') return `<text:span text:style-name="Bold">${inner}</text:span>`;
    if (tag === 'em' || tag === 'i') return `<text:span text:style-name="Italic">${inner}</text:span>`;
    if (tag === 'u') return `<text:span text:style-name="Underline">${inner}</text:span>`;
    if (tag === 'code') return `<text:span text:style-name="Code">${inner}</text:span>`;
    if (tag === 'a') {
      const href = el.getAttribute('href') || '';
      return `<text:a xlink:href="${escapeXml(href)}">${inner}</text:a>`;
    }
    return inner;
  };

  Array.from(doc.body.childNodes).forEach((node) => {
    bodyContent += processNode(node);
  });

  if (!bodyContent.trim()) {
    bodyContent = '<text:p text:style-name="Text_20_body"/>';
  }

  // Build ODT zip
  const zip = new JSZip();

  zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });

  zip.file('META-INF/manifest.xml', `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
  <manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.text" manifest:full-path="/"/>
  <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>
  <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="styles.xml"/>
</manifest:manifest>`);

  zip.file('styles.xml', `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  office:version="1.2">
  <office:styles>
    <style:style style:name="Bold" style:family="text">
      <style:text-properties fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="Italic" style:family="text">
      <style:text-properties fo:font-style="italic"/>
    </style:style>
    <style:style style:name="Underline" style:family="text">
      <style:text-properties style:text-underline-style="solid" style:text-underline-width="auto"/>
    </style:style>
    <style:style style:name="Code" style:family="text">
      <style:text-properties style:font-name="Courier New" fo:font-size="9pt"/>
    </style:style>
  </office:styles>
</office:document-styles>`);

  zip.file('content.xml', `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content
  xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  office:version="1.2">
  <office:body>
    <office:text>
      ${bodyContent}
    </office:text>
  </office:body>
</office:document-content>`);

  const buffer = await zip.generateAsync({ type: 'uint8array' });
  return buffer;
}

// Read ODT to HTML
export async function odtToHtml(base64Data: string): Promise<string> {
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const zip = await JSZip.loadAsync(bytes);
  const contentXml = await zip.file('content.xml')?.async('string');
  if (!contentXml) return '<p>Error: Could not read ODT content</p>';

  const parser = new DOMParser();
  const doc = parser.parseFromString(contentXml, 'text/xml');

  let html = '';

  const processOdtNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as Element;
    const localName = el.localName;
    const inner = Array.from(el.childNodes).map(processOdtNode).join('');

    if (localName === 'h') {
      const level = el.getAttribute('text:outline-level') || '1';
      return `<h${level}>${inner}</h${level}>`;
    }
    if (localName === 'p') return `<p>${inner}</p>`;
    if (localName === 'span') {
      const styleName = el.getAttribute('text:style-name') || '';
      if (styleName.includes('Bold')) return `<strong>${inner}</strong>`;
      if (styleName.includes('Italic')) return `<em>${inner}</em>`;
      if (styleName.includes('Underline')) return `<u>${inner}</u>`;
      if (styleName.includes('Code')) return `<code>${inner}</code>`;
      return inner;
    }
    if (localName === 'a') {
      const href = el.getAttribute('xlink:href') || '';
      return `<a href="${href}">${inner}</a>`;
    }
    if (localName === 'list') return `<ul>${inner}</ul>`;
    if (localName === 'list-item') return `<li>${inner}</li>`;
    if (localName === 'table') return `<table>${inner}</table>`;
    if (localName === 'table-row') return `<tr>${inner}</tr>`;
    if (localName === 'table-cell') return `<td>${inner}</td>`;

    return inner;
  };

  const body = doc.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0', 'text')[0];
  if (body) {
    html = Array.from(body.childNodes).map(processOdtNode).join('');
  }

  return html || '<p></p>';
}
