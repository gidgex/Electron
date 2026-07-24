import React from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { Map, Paintbrush, MessageSquare, X, Info, Bookmark } from 'lucide-react';
import NavigationPanel from './NavigationPanel';
import StylesPanel from './StylesPanel';
import CommentsPanel from './CommentsPanel';
import PropertiesPanel from './PropertiesPanel';
import BookmarksPanel from './BookmarksPanel';
import { colors } from '../../theme/colors';

const styles = `
  .sidebar {
    width: 280px;
    background: ${colors.surface};
    border-left: 1px solid ${colors.surfaceBorder};
    display: flex;
    flex-direction: column;
    position: relative;
    animation: slideInRight 0.25s ease;
    flex-shrink: 0;
    overflow: hidden;
  }

  @keyframes slideInRight {
    from { width: 0; opacity: 0; }
    to { width: 280px; opacity: 1; }
  }

  .sidebar::before {
    content: '';
    position: absolute;
    top: 0;
    left: -1px;
    width: 1px;
    height: 100%;
    background: linear-gradient(180deg, ${colors.primaryGlow}, ${colors.accentGlow}, transparent);
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    padding: 8px 8px;
    border-bottom: 1px solid ${colors.surfaceBorder};
    gap: 1px;
    flex-wrap: wrap;
  }

  .sidebar-tab {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 5px 8px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    font-size: 10px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    border-radius: 5px;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .sidebar-tab:hover {
    background: ${colors.surfaceHover};
    color: ${colors.text};
  }

  .sidebar-tab.active {
    background: rgba(232, 93, 155, 0.12);
    color: ${colors.primary};
  }

  .sidebar-close {
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.15s ease;
  }

  .sidebar-close:hover {
    background: ${colors.surfaceHover};
    color: ${colors.error};
  }

  .sidebar-content {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
  }
`;

export default function Sidebar() {
  const { sidebarOpen, sidebarPanel, setSidebarPanel, toggleSidebar } = useDocumentStore();

  if (!sidebarOpen) return null;

  const tabs = [
    { key: 'navigation' as const, icon: <Map size={13} />, label: 'Outline' },
    { key: 'styles' as const, icon: <Paintbrush size={13} />, label: 'Styles' },
    { key: 'comments' as const, icon: <MessageSquare size={13} />, label: 'Comments' },
    { key: 'properties' as const, icon: <Info size={13} />, label: 'Info' },
    { key: 'bookmarks' as const, icon: <Bookmark size={13} />, label: 'Bookmarks' },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="sidebar">
        <div className="sidebar-header">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`sidebar-tab ${sidebarPanel === tab.key ? 'active' : ''}`}
              onClick={() => setSidebarPanel(tab.key)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
          <button className="sidebar-close" onClick={toggleSidebar}>
            <X size={14} />
          </button>
        </div>
        <div className="sidebar-content">
          {sidebarPanel === 'navigation' && <NavigationPanel />}
          {sidebarPanel === 'styles' && <StylesPanel />}
          {sidebarPanel === 'comments' && <CommentsPanel />}
          {sidebarPanel === 'properties' && <PropertiesPanel />}
          {sidebarPanel === 'bookmarks' && <BookmarksPanel />}
        </div>
      </div>
    </>
  );
}
