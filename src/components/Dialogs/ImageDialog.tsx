import React, { useState, useRef } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Image, Upload, Link } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .img-dialog-tabs {
    display: flex;
    gap: 2px;
    padding: 12px 20px 0;
  }

  .img-tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    border-radius: 8px 8px 0 0;
    transition: all 0.15s;
  }

  .img-tab.active {
    background: ${colors.surfaceLight};
    color: ${colors.text};
  }

  .img-tab:hover {
    color: ${colors.text};
  }

  .img-dropzone {
    border: 2px dashed ${colors.surfaceBorder};
    border-radius: 12px;
    padding: 32px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
  }

  .img-dropzone:hover {
    border-color: ${colors.primary};
    background: rgba(232, 93, 155, 0.05);
  }

  .img-dropzone.dragover {
    border-color: ${colors.secondary};
    background: rgba(0, 229, 255, 0.05);
    box-shadow: 0 0 20px ${colors.secondaryGlow};
  }

  .img-dropzone-icon {
    color: ${colors.primary};
    margin-bottom: 12px;
  }

  .img-dropzone-text {
    font-size: 13px;
    color: ${colors.textSecondary};
    margin-bottom: 4px;
  }

  .img-dropzone-hint {
    font-size: 11px;
    color: ${colors.textMuted};
  }

  .img-preview {
    max-width: 100%;
    max-height: 200px;
    border-radius: 8px;
    margin-top: 12px;
    border: 1px solid ${colors.surfaceBorder};
  }
`;

export default function ImageDialog() {
  const { showImageDialog, setShowImageDialog } = useDocumentStore();
  const editor = useActiveEditor();
  const [tab, setTab] = useState<'upload' | 'url'>('upload');
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!showImageDialog) return null;

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const insertImage = () => {
    if (!editor) return;
    const src = tab === 'url' ? url : preview;
    if (src) {
      editor.chain().focus().setImage({ src }).run();
    }
    setShowImageDialog(false);
    setPreview(null);
    setUrl('');
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowImageDialog(false)}>
        <div className="dialog" style={{ width: 420 }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <Image size={18} color={colors.primary} />
              Insert Image
            </span>
            <button className="dialog-close" onClick={() => setShowImageDialog(false)}>
              <X size={16} />
            </button>
          </div>

          <div className="img-dialog-tabs">
            <button className={`img-tab ${tab === 'upload' ? 'active' : ''}`} onClick={() => setTab('upload')}>
              <Upload size={14} /> Upload
            </button>
            <button className={`img-tab ${tab === 'url' ? 'active' : ''}`} onClick={() => setTab('url')}>
              <Link size={14} /> URL
            </button>
          </div>

          <div className="dialog-body">
            {tab === 'upload' ? (
              <>
                <div
                  className={`img-dropzone ${dragOver ? 'dragover' : ''}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file && file.type.startsWith('image/')) handleFile(file);
                  }}
                >
                  <Upload size={32} className="img-dropzone-icon" />
                  <div className="img-dropzone-text">Click or drag to upload</div>
                  <div className="img-dropzone-hint">PNG, JPG, GIF, SVG, WebP</div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFile(file);
                    }}
                  />
                </div>
                {preview && <img src={preview} alt="Preview" className="img-preview" />}
              </>
            ) : (
              <div className="dialog-field">
                <label className="dialog-label">Image URL</label>
                <input
                  className="dialog-input"
                  placeholder="https://example.com/image.png"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                {url && <img src={url} alt="Preview" className="img-preview" onError={() => {}} />}
              </div>
            )}
          </div>

          <div className="dialog-footer">
            <button className="dialog-btn" onClick={() => setShowImageDialog(false)}>Cancel</button>
            <button
              className="dialog-btn primary"
              onClick={insertImage}
              disabled={tab === 'upload' ? !preview : !url}
            >
              Insert
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
