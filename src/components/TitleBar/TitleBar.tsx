import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Minus, Square, X, Copy } from 'lucide-react';
import { useDocumentStore } from '../../stores/documentStore';
import { colors } from '../../theme/colors';

interface MenuItem {
  label?: string;
  shortcut?: string;
  action?: string;
  separator?: boolean;
  checked?: boolean;
}

interface MenuDef {
  label: string;
  items: MenuItem[];
}

function buildMenus(store: any): MenuDef[] {
  return [
    {
      label: 'File',
      items: [
        { label: 'New', shortcut: 'Ctrl+N', action: 'new' },
        { label: 'Open...', shortcut: 'Ctrl+O', action: 'open' },
        { separator: true },
        { label: 'Save', shortcut: 'Ctrl+S', action: 'save' },
        { label: 'Save As...', shortcut: 'Ctrl+Shift+S', action: 'save-as' },
        { separator: true },
        { label: 'Page Setup...', action: 'page-setup' },
        { label: 'Headers & Footers...', action: 'header-footer' },
        { separator: true },
        { label: 'Export as PDF', action: 'export-pdf' },
        { label: 'Export as HTML', action: 'export-html' },
        { separator: true },
        { label: 'Print Preview', action: 'print-preview' },
        { label: 'Print...', shortcut: 'Ctrl+P', action: 'print' },
        { separator: true },
        { label: 'Quit', action: 'quit' },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', action: 'undo' },
        { label: 'Redo', shortcut: 'Ctrl+Y', action: 'redo' },
        { separator: true },
        { label: 'Cut', shortcut: 'Ctrl+X', action: 'cut' },
        { label: 'Copy', shortcut: 'Ctrl+C', action: 'copy' },
        { label: 'Paste', shortcut: 'Ctrl+V', action: 'paste' },
        { label: 'Select All', shortcut: 'Ctrl+A', action: 'select-all' },
        { separator: true },
        { label: 'Find & Replace', shortcut: 'Ctrl+H', action: 'find-replace' },
        { separator: true },
        { label: 'Spell Check', action: 'toggle-spellcheck', checked: store.spellCheckEnabled },
      ],
    },
    {
      label: 'Insert',
      items: [
        { label: 'Image...', action: 'insert-image' },
        { label: 'Table...', action: 'insert-table' },
        { label: 'Link...', shortcut: 'Ctrl+K', action: 'insert-link' },
        { separator: true },
        { label: 'Horizontal Rule', action: 'insert-hr' },
        { label: 'Page Break', shortcut: 'Ctrl+Enter', action: 'insert-page-break' },
        { label: 'Code Block', action: 'insert-code' },
        { separator: true },
        { label: 'Special Character...', action: 'insert-symbol' },
        { label: 'Date & Time...', action: 'insert-datetime' },
        { separator: true },
        { label: 'Info Callout', action: 'insert-callout-info' },
        { label: 'Warning Callout', action: 'insert-callout-warning' },
        { label: 'Collapsible Section', action: 'insert-details' },
        { separator: true },
        { label: 'Watermark...', action: 'watermark' },
      ],
    },
    {
      label: 'Format',
      items: [
        { label: 'Font...', action: 'font-dialog' },
        { separator: true },
        { label: 'Bold', shortcut: 'Ctrl+B', action: 'bold' },
        { label: 'Italic', shortcut: 'Ctrl+I', action: 'italic' },
        { label: 'Underline', shortcut: 'Ctrl+U', action: 'underline' },
        { label: 'Strikethrough', action: 'strike' },
        { separator: true },
        { label: 'Superscript', action: 'superscript' },
        { label: 'Subscript', action: 'subscript' },
        { separator: true },
        { label: 'UPPERCASE', action: 'text-uppercase' },
        { label: 'lowercase', action: 'text-lowercase' },
        { label: 'Capitalize', action: 'text-capitalize' },
        { separator: true },
        { label: 'Clear Formatting', action: 'clear-format' },
      ],
    },
    {
      label: 'View',
      items: [
        { label: 'Zoom In', shortcut: 'Ctrl+=', action: 'zoom-in' },
        { label: 'Zoom Out', shortcut: 'Ctrl+-', action: 'zoom-out' },
        { label: 'Reset Zoom', shortcut: 'Ctrl+0', action: 'zoom-reset' },
        { separator: true },
        { label: 'Toggle Sidebar', shortcut: 'Ctrl+\\', action: 'toggle-sidebar' },
        { label: 'Toggle Ruler', action: 'toggle-ruler' },
        { label: 'Toggle Format Bar', action: 'toggle-format-bar' },
        { label: 'Toggle Status Bar', action: 'toggle-status-bar' },
        { separator: true },
        { label: 'Focus Mode', action: 'toggle-focus', checked: store.focusMode },
        { label: 'Typewriter Mode', action: 'toggle-typewriter', checked: store.typewriterMode },
        { label: 'Dark Document', action: 'toggle-dark-doc', checked: store.darkDocument },
        { separator: true },
        { label: 'Show Invisibles', action: 'toggle-invisibles', checked: store.showInvisibles },
        { separator: true },
        { label: 'Print Preview', action: 'print-preview' },
      ],
    },
    {
      label: 'Tools',
      items: [
        { label: 'Word Count...', action: 'word-count' },
        { label: 'Document Statistics', action: 'word-count' },
        { separator: true },
        { label: 'Auto-Save', action: 'toggle-autosave', checked: store.autoSaveEnabled },
        { separator: true },
        { label: 'Spell Check', action: 'toggle-spellcheck', checked: store.spellCheckEnabled },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'Keyboard Shortcuts', action: 'shortcuts' },
        { separator: true },
        { label: 'About WProc', action: 'about' },
      ],
    },
  ];
}

const styles = `
  .titlebar {
    display: flex;
    align-items: center;
    height: 36px;
    background: ${colors.bg};
    border-bottom: 1px solid ${colors.surfaceBorder};
    user-select: none;
    -webkit-app-region: drag;
    position: relative;
    z-index: 1000;
  }

  .titlebar::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, ${colors.primaryGlow}, transparent 30%, transparent 70%, ${colors.secondaryGlow});
  }

  .titlebar-icon {
    padding: 0 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    -webkit-app-region: no-drag;
  }

  .titlebar-logo {
    width: 18px;
    height: 18px;
    background: ${colors.gradientPrimary};
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Orbitron', sans-serif;
    font-size: 10px;
    font-weight: 700;
    color: white;
  }

  .titlebar-menus {
    display: flex;
    align-items: center;
    -webkit-app-region: no-drag;
    height: 100%;
  }

  .titlebar-menu-trigger {
    height: 100%;
    padding: 0 10px;
    border: none;
    background: transparent;
    color: ${colors.textSecondary};
    font-family: 'Inter', sans-serif;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.1s ease;
    display: flex;
    align-items: center;
  }

  .titlebar-menu-trigger:hover,
  .titlebar-menu-trigger.open {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .titlebar-dropdown {
    position: absolute;
    top: 36px;
    left: 0;
    min-width: 240px;
    background: ${colors.surface};
    border: 1px solid ${colors.surfaceBorder};
    border-radius: 8px;
    padding: 4px 0;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 1px ${colors.primaryGlow};
    z-index: 2000;
    animation: menuFadeIn 0.12s ease;
  }

  @keyframes menuFadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .titlebar-dropdown-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 16px;
    border: none;
    background: transparent;
    color: ${colors.textSecondary};
    font-family: 'Inter', sans-serif;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.08s ease;
    text-align: left;
    gap: 8px;
  }

  .titlebar-dropdown-item:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .titlebar-dropdown-item:hover .dropdown-shortcut {
    color: ${colors.textSecondary};
  }

  .dropdown-shortcut {
    font-size: 11px;
    color: ${colors.textMuted};
    margin-left: 24px;
    white-space: nowrap;
  }

  .dropdown-check {
    width: 14px;
    font-size: 12px;
    color: ${colors.primary};
    flex-shrink: 0;
  }

  .titlebar-dropdown-separator {
    height: 1px;
    background: ${colors.surfaceBorder};
    margin: 4px 8px;
  }

  .titlebar-title {
    flex: 1;
    text-align: center;
    font-size: 12px;
    color: ${colors.textSecondary};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 12px;
  }

  .titlebar-controls {
    display: flex;
    -webkit-app-region: no-drag;
  }

  .titlebar-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 36px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    transition: all 0.1s;
  }

  .titlebar-btn:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .titlebar-btn.close:hover {
    background: ${colors.error};
    color: white;
  }
`;

export default function TitleBar() {
  const store = useDocumentStore();
  const { tabs, activeTabId } = store;
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const [isMaximized, setIsMaximized] = useState(false);
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [hoverMode, setHoverMode] = useState(false);
  const menuBarRef = useRef<HTMLDivElement>(null);

  const menus = buildMenus(store);
  const api = window.electronAPI;

  useEffect(() => {
    if (api) {
      api.isMaximized().then(setIsMaximized);
    }
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setHoverMode(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setHoverMode(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const handleMenuAction = useCallback((action: string) => {
    setOpenMenu(null);
    setHoverMode(false);
    if (action === 'quit') {
      api?.close();
      return;
    }
    if (api && (window as any).__menuActionHandler) {
      (window as any).__menuActionHandler(action);
    }
    window.dispatchEvent(new CustomEvent('menu-action', { detail: action }));
  }, [api]);

  const handleTriggerClick = (index: number) => {
    if (openMenu === index) {
      setOpenMenu(null);
      setHoverMode(false);
    } else {
      setOpenMenu(index);
      setHoverMode(true);
    }
  };

  const handleTriggerHover = (index: number) => {
    if (hoverMode) {
      setOpenMenu(index);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="titlebar">
        <div className="titlebar-icon">
          <div className="titlebar-logo">W</div>
        </div>

        <div className="titlebar-menus" ref={menuBarRef}>
          {menus.map((menu, menuIdx) => (
            <div key={menu.label} style={{ position: 'relative', height: '100%' }}>
              <button
                className={`titlebar-menu-trigger ${openMenu === menuIdx ? 'open' : ''}`}
                onClick={() => handleTriggerClick(menuIdx)}
                onMouseEnter={() => handleTriggerHover(menuIdx)}
              >
                {menu.label}
              </button>
              {openMenu === menuIdx && (
                <div className="titlebar-dropdown">
                  {menu.items.map((item, itemIdx) =>
                    item.separator ? (
                      <div key={`sep-${itemIdx}`} className="titlebar-dropdown-separator" />
                    ) : (
                      <button
                        key={item.action || itemIdx}
                        className="titlebar-dropdown-item"
                        onClick={() => item.action && handleMenuAction(item.action)}
                      >
                        <span className="dropdown-check">
                          {item.checked !== undefined ? (item.checked ? '✓' : '') : ''}
                        </span>
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {item.shortcut && <span className="dropdown-shortcut">{item.shortcut}</span>}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="titlebar-title">
          {activeTab?.title || 'Untitled Document'}
          {activeTab?.isDirty ? ' \u2022' : ''}
          {' \u2014 WProc'}
        </div>

        <div className="titlebar-controls">
          <button className="titlebar-btn" onClick={() => api?.minimize()}>
            <Minus size={14} />
          </button>
          <button
            className="titlebar-btn"
            onClick={async () => {
              await api?.maximize();
              const max = await api?.isMaximized();
              setIsMaximized(!!max);
            }}
          >
            {isMaximized ? <Copy size={12} /> : <Square size={12} />}
          </button>
          <button className="titlebar-btn close" onClick={() => api?.close()}>
            <X size={14} />
          </button>
        </div>
      </div>
    </>
  );
}
