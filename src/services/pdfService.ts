// PDF export using browser's print-to-PDF capability
export async function exportToPdf(html: string, filePath: string): Promise<boolean> {
  try {
    // In Electron, we can use webContents.printToPDF
    // In browser mode, we use a print window approach
    const printWindow = window.open('', '_blank');
    if (!printWindow) return false;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Export PDF</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <style>
          @page { size: letter; margin: 1in; }
          body {
            font-family: 'Inter', 'Segoe UI', sans-serif;
            font-size: 11pt;
            line-height: 1.6;
            color: #1a1a2e;
          }
          h1 { font-size: 26pt; font-weight: 700; margin: 24px 0 12px; }
          h2 { font-size: 20pt; font-weight: 600; margin: 20px 0 10px; }
          h3 { font-size: 16pt; font-weight: 600; margin: 16px 0 8px; }
          table { border-collapse: collapse; width: 100%; }
          td, th { border: 1px solid #ccc; padding: 8px; }
          th { background: #f5f5f5; font-weight: 600; }
          img { max-width: 100%; }
          pre { background: #f5f5f5; padding: 12px; border-radius: 4px; font-family: 'Courier New', monospace; font-size: 9pt; }
          blockquote { border-left: 3px solid #ccc; padding-left: 16px; margin: 12px 0; color: #555; font-style: italic; }
          code { background: #f0f0f0; padding: 2px 4px; border-radius: 3px; font-family: 'Courier New', monospace; font-size: 0.9em; }
        </style>
      </head>
      <body>${html}</body>
      </html>
    `);
    printWindow.document.close();

    // Give time for fonts to load
    await new Promise((r) => setTimeout(r, 500));
    printWindow.print();
    // Close after a delay
    setTimeout(() => printWindow.close(), 1000);
    return true;
  } catch (err) {
    console.error('PDF export error:', err);
    return false;
  }
}
