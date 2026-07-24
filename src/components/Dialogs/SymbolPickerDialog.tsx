import React, { useState, useMemo } from 'react';
import { useActiveEditor } from '../Editor/Editor';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Star } from 'lucide-react';
import { colors } from '../../theme/colors';

const symbolCategories: Record<string, string[]> = {
  'Common': ['—', '–', '…', '•', '·', '†', '‡', '§', '¶', '©', '®', '™', '°', '±', '×', '÷', '≈', '≠', '≤', '≥', '∞', '√', '∑', '∏', '∫', '∂', '∆', '∇', '∈', '∉', '⊂', '⊃', '∪', '∩', '∅', '∀', '∃', '¬', '∧', '∨'],
  'Arrows': ['←', '→', '↑', '↓', '↔', '↕', '⇐', '⇒', '⇑', '⇓', '⇔', '↗', '↘', '↙', '↖', '↩', '↪', '⟵', '⟶', '⟷'],
  'Currency': ['$', '€', '£', '¥', '¢', '₹', '₽', '₿', '₩', '₪', '₫', '₱', '₲', '₴', '₸', '₺', '₼', '₾', '﷼', '元'],
  'Greek': ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'ο', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω'],
  'Fractions': ['½', '⅓', '⅔', '¼', '¾', '⅕', '⅖', '⅗', '⅘', '⅙', '⅚', '⅛', '⅜', '⅝', '⅞'],
  'Diacritics': ['à', 'á', 'â', 'ã', 'ä', 'å', 'æ', 'ç', 'è', 'é', 'ê', 'ë', 'ì', 'í', 'î', 'ï', 'ñ', 'ò', 'ó', 'ô', 'õ', 'ö', 'ø', 'ù', 'ú', 'û', 'ü', 'ý', 'ÿ', 'ð', 'þ', 'ß'],
  'Shapes': ['■', '□', '▪', '▫', '▬', '▭', '▮', '▯', '▰', '▱', '▲', '△', '▴', '▵', '▶', '▷', '▸', '▹', '►', '▻', '▼', '▽', '▾', '▿', '◀', '◁', '◂', '◃', '◄', '◅', '◆', '◇', '◈', '◉', '◊', '○', '◌', '◍', '◎', '●', '◐', '◑', '★', '☆', '✦', '✧', '♠', '♣', '♥', '♦'],
  'Math': ['∝', '∟', '∠', '∡', '∢', '⊥', '∥', '≡', '≢', '≪', '≫', '⊕', '⊖', '⊗', '⊘', '⊙', '⊚', '⊛', '⊜', '⊝'],
  'Emoji': ['😀', '😂', '😍', '🤔', '👍', '👎', '❤️', '🔥', '⭐', '✅', '❌', '⚡', '🎉', '📌', '📎', '🔗', '💡', '📝', '🚀', '🎯'],
};

const styles = `
  .symbol-grid {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 2px;
    max-height: 280px;
    overflow-y: auto;
    padding: 4px;
  }

  .symbol-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: 1px solid transparent;
    border-radius: 6px;
    cursor: pointer;
    font-size: 18px;
    transition: all 0.1s;
    background: transparent;
    color: ${colors.text};
  }

  .symbol-cell:hover {
    background: ${colors.surfaceHover};
    border-color: ${colors.primary};
    transform: scale(1.15);
  }

  .symbol-cell:active {
    transform: scale(0.95);
  }

  .symbol-category-tabs {
    display: flex;
    gap: 2px;
    overflow-x: auto;
    padding-bottom: 8px;
    scrollbar-width: none;
  }

  .symbol-category-tabs::-webkit-scrollbar { display: none; }

  .symbol-cat-tab {
    padding: 4px 10px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    font-size: 11px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    border-radius: 4px;
    white-space: nowrap;
    transition: all 0.15s;
  }

  .symbol-cat-tab:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .symbol-cat-tab.active {
    background: rgba(232, 93, 155, 0.12);
    color: ${colors.primary};
  }

  .symbol-search {
    width: 100%;
    padding: 6px 12px;
    background: ${colors.surfaceLight};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 6px;
    color: ${colors.text};
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    outline: none;
    margin-bottom: 8px;
  }

  .symbol-search:focus {
    border-color: ${colors.primary};
  }

  .symbol-preview {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 8px;
    background: ${colors.surfaceLight};
    border-radius: 8px;
    margin-top: 8px;
  }

  .symbol-preview-char {
    font-size: 36px;
    min-width: 48px;
    text-align: center;
  }

  .symbol-preview-info {
    font-size: 11px;
    color: ${colors.textMuted};
  }
`;

export default function SymbolPickerDialog() {
  const { showSymbolPicker, setShowSymbolPicker } = useDocumentStore();
  const editor = useActiveEditor();
  const [category, setCategory] = useState('Common');
  const [search, setSearch] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const [recentSymbols, setRecentSymbols] = useState<string[]>([]);

  const filteredSymbols = useMemo(() => {
    if (search) {
      const all = Object.values(symbolCategories).flat();
      return all.filter((s) => s.includes(search));
    }
    return symbolCategories[category] || [];
  }, [category, search]);

  if (!showSymbolPicker) return null;

  const insertSymbol = (symbol: string) => {
    if (!editor) return;
    editor.chain().focus().insertContent(symbol).run();
    setRecentSymbols((prev) => [symbol, ...prev.filter((s) => s !== symbol)].slice(0, 20));
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dialog-overlay" onClick={() => setShowSymbolPicker(false)}>
        <div className="dialog" style={{ width: 460 }} onClick={(e) => e.stopPropagation()}>
          <div className="dialog-header">
            <span className="dialog-title">
              <Star size={18} color={colors.primary} />
              Special Characters
            </span>
            <button className="dialog-close" onClick={() => setShowSymbolPicker(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="dialog-body">
            <input
              className="symbol-search"
              placeholder="Search symbols..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {!search && (
              <div className="symbol-category-tabs">
                {recentSymbols.length > 0 && (
                  <button
                    className={`symbol-cat-tab ${category === 'Recent' ? 'active' : ''}`}
                    onClick={() => setCategory('Recent')}
                  >
                    Recent
                  </button>
                )}
                {Object.keys(symbolCategories).map((cat) => (
                  <button
                    key={cat}
                    className={`symbol-cat-tab ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="symbol-grid">
              {(category === 'Recent' && !search ? recentSymbols : filteredSymbols).map((sym, i) => (
                <button
                  key={`${sym}-${i}`}
                  className="symbol-cell"
                  onClick={() => insertSymbol(sym)}
                  onMouseEnter={() => setHovered(sym)}
                  onMouseLeave={() => setHovered(null)}
                  title={`U+${sym.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`}
                >
                  {sym}
                </button>
              ))}
            </div>

            {hovered && (
              <div className="symbol-preview">
                <span className="symbol-preview-char">{hovered}</span>
                <div className="symbol-preview-info">
                  <div>U+{hovered.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}</div>
                  <div>Click to insert</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
