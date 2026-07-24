import React from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Zap } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .about-content {
    text-align: center;
    padding: 8px 0;
  }

  .about-logo {
    width: 64px;
    height: 64px;
    background: ${colors.gradientPrimary};
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    box-shadow: 0 8px 24px ${colors.primaryGlow};
    animation: glow 3s ease infinite;
  }

  .about-name {
    font-family: 'Orbitron', sans-serif;
    font-size: 24px;
    font-weight: 700;
    background: ${colors.gradientPrimary};
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 4px;
  }

  .about-sub {
    font-size: 12px;
    color: ${colors.textMuted};
    margin-bottom: 16px;
  }

  .about-version {
    display: inline-block;
    padding: 4px 16px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 20px;
    font-size: 11px;
    color: ${colors.secondary};
    font-family: 'JetBrains Mono', monospace;
    margin-bottom: 16px;
  }

  .about-desc {
    font-size: 13px;
    color: ${colors.textSecondary};
    line-height: 1.6;
    max-width: 320px;
    margin: 0 auto 16px;
  }

  .about-features {
    display: flex;
    gap: 6px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .about-tag {
    padding: 3px 10px;
    background: rgba(123, 47, 247, 0.1);
    border: 1px solid rgba(123, 47, 247, 0.2);
    border-radius: 12px;
    font-size: 9px;
    color: ${colors.accent};
  }

  .about-section {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid ${colors.surfaceBorder};
  }

  .about-section-title {
    font-size: 10px;
    color: ${colors.textMuted};
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 8px;
  }

  .about-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .about-stat {
    text-align: center;
    padding: 8px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
  }

  .about-stat-value {
    font-size: 18px;
    font-weight: 600;
    color: ${colors.text};
    font-family: 'Orbitron', sans-serif;
  }

  .about-stat-label {
    font-size: 9px;
    color: ${colors.textMuted};
    text-transform: uppercase;
    margin-top: 2px;
  }
`;

export default function AboutDialog() {
  const { showAbout, setShowAbout } = useDocumentStore();

  if (!showAbout) return null;

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowAbout(false)}>
        <div className="dialog" style={{ width: 420 }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">About</span>
            <button className="dialog-close" onClick={() => setShowAbout(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body">
            <div className="about-content">
              <div className="about-logo">
                <Zap size={32} color="white" />
              </div>
              <div className="about-name">WPROC</div>
              <div className="about-sub">Quantum Word Processor</div>
              <div className="about-version">v2.0.0</div>
              <div className="about-desc">
                A next-generation professional word processor with quantum-inspired aesthetics.
                Full document format support, advanced formatting, focus mode, and blazing performance.
              </div>

              <div className="about-section">
                <div className="about-section-title">Capabilities</div>
                <div className="about-stats">
                  <div className="about-stat">
                    <div className="about-stat-value">5</div>
                    <div className="about-stat-label">File Formats</div>
                  </div>
                  <div className="about-stat">
                    <div className="about-stat-value">60+</div>
                    <div className="about-stat-label">Features</div>
                  </div>
                  <div className="about-stat">
                    <div className="about-stat-value">14</div>
                    <div className="about-stat-label">Dialogs</div>
                  </div>
                </div>
              </div>

              <div className="about-features" style={{ marginTop: 16 }}>
                <span className="about-tag">DOCX</span>
                <span className="about-tag">ODT</span>
                <span className="about-tag">PDF Export</span>
                <span className="about-tag">Tables</span>
                <span className="about-tag">Images</span>
                <span className="about-tag">Code Blocks</span>
                <span className="about-tag">Dark Mode</span>
                <span className="about-tag">Focus Mode</span>
                <span className="about-tag">Typewriter</span>
                <span className="about-tag">Watermark</span>
                <span className="about-tag">Symbols</span>
                <span className="about-tag">Auto-Save</span>
                <span className="about-tag">Page Setup</span>
                <span className="about-tag">Bookmarks</span>
                <span className="about-tag">Callouts</span>
                <span className="about-tag">Word Goals</span>
                <span className="about-tag">Ruler</span>
                <span className="about-tag">Statistics</span>
              </div>
            </div>
          </div>
          <div className="dialog-footer">
            <button className="dialog-btn primary" onClick={() => setShowAbout(false)}>Close</button>
          </div>
        </div>
      </div>
    </>
  );
}
