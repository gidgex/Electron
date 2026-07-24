import React from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Printer } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .print-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 300;
    animation: fadeIn 0.2s ease;
    backdrop-filter: blur(8px);
  }

  .print-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 12px 24px;
    background: ${colors.surface};
    border-bottom: 1px solid ${colors.surfaceBorder};
  }

  .print-title {
    font-family: 'Orbitron', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: ${colors.text};
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .print-actions {
    display: flex;
    gap: 8px;
  }

  .print-page-area {
    flex: 1;
    overflow-y: auto;
    padding: 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }

  .print-page {
    width: 816px;
    min-height: 1056px;
    background: white;
    box-shadow: 0 4px 24px rgba(0,0,0,0.4);
    border-radius: 4px;
    padding: 72px;
    font-family: 'Inter', 'Segoe UI', sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a2e;
  }

  .print-page img { max-width: 100%; }
  .print-page table { border-collapse: collapse; width: 100%; }
  .print-page td, .print-page th { border: 1px solid #ccc; padding: 8px; }
  .print-page th { background: #f5f5f5; font-weight: 600; }
  .print-page h1 { font-size: 26pt; font-weight: 700; margin: 24px 0 12px; }
  .print-page h2 { font-size: 20pt; font-weight: 600; margin: 20px 0 10px; }
  .print-page h3 { font-size: 16pt; font-weight: 600; margin: 16px 0 8px; }
  .print-page pre { background: #f5f5f5; padding: 12px; border-radius: 4px; font-size: 9pt; }
  .print-page blockquote { border-left: 3px solid #ccc; padding-left: 12px; color: #666; font-style: italic; }
`;

export default function PrintPreview() {
  const { showPrintPreview, setShowPrintPreview } = useDocumentStore();
  const editor = useActiveEditor();

  if (!showPrintPreview || !editor) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Print</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <style>
          body { font-family: 'Inter', sans-serif; font-size: 11pt; line-height: 1.6; padding: 48px; color: #1a1a2e; }
          h1 { font-size: 26pt; font-weight: 700; }
          h2 { font-size: 20pt; font-weight: 600; }
          h3 { font-size: 16pt; font-weight: 600; }
          table { border-collapse: collapse; width: 100%; }
          td, th { border: 1px solid #ccc; padding: 8px; }
          th { background: #f5f5f5; }
          img { max-width: 100%; }
          pre { background: #f5f5f5; padding: 12px; border-radius: 4px; }
          blockquote { border-left: 3px solid #ccc; padding-left: 12px; color: #666; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${editor.getHTML()}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <>
      <style>{styles}</style>
      <div className="print-overlay">
        <div className="print-header">
          <span className="print-title">
            <Printer size={18} color={colors.secondary} />
            Print Preview
          </span>
          <div className="print-actions">
            <button className="dialog-btn primary" onClick={handlePrint}>
              <Printer size={14} /> Print
            </button>
            <button className="dialog-close" style={{ width: 32, height: 32, borderRadius: 6 }} onClick={() => setShowPrintPreview(false)}>
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="print-page-area">
          <div className="print-page" dangerouslySetInnerHTML={{ __html: editor.getHTML() }} />
        </div>
      </div>
    </>
  );
}
