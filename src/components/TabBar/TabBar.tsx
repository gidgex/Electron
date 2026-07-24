import React from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { X, Plus, FileText } from 'lucide-react';
import { colors } from '../../theme/colors';

const styles = `
  .tabbar {
    display: flex;
    align-items: center;
    background: ${colors.bg};
    border-bottom: 1px solid ${colors.surfaceBorder};
    min-height: 36px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tabbar::-webkit-scrollbar { display: none; }

  .tab-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    font-size: 12px;
    color: ${colors.textMuted};
    cursor: pointer;
    border-right: 1px solid ${colors.surfaceBorder};
    white-space: nowrap;
    transition: all 0.15s ease;
    position: relative;
    min-width: 0;
    max-width: 200px;
    user-select: none;
  }

  .tab-item:hover {
    background: ${colors.surfaceLight};
    color: ${colors.text};
  }

  .tab-item.active {
    background: ${colors.surface};
    color: ${colors.text};
  }

  .tab-item.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: ${colors.gradientPrimary};
    border-radius: 2px 2px 0 0;
  }

  .tab-title {
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }

  .tab-dirty {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${colors.warning};
    flex-shrink: 0;
  }

  .tab-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    flex-shrink: 0;
    opacity: 0;
    transition: all 0.15s ease;
  }

  .tab-item:hover .tab-close { opacity: 1; }
  .tab-close:hover {
    background: ${colors.error};
    color: white;
  }

  .tab-icon {
    flex-shrink: 0;
    color: ${colors.accent};
  }

  .tab-add {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: none;
    background: transparent;
    color: ${colors.textMuted};
    cursor: pointer;
    border-radius: 6px;
    margin: 0 4px;
    transition: all 0.15s ease;
  }

  .tab-add:hover {
    background: ${colors.surfaceHover};
    color: ${colors.primary};
  }
`;

export default function TabBar() {
  const { tabs, activeTabId, setActiveTab, addTab, removeTab } = useDocumentStore();

  return (
    <>
      <style>{styles}</style>
      <div className="tabbar">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`tab-item ${tab.id === activeTabId ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <FileText size={14} className="tab-icon" />
            <span className="tab-title">{tab.title}</span>
            {tab.isDirty && <div className="tab-dirty" />}
            {tabs.length > 1 && (
              <button
                className="tab-close"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTab(tab.id);
                }}
              >
                <X size={12} />
              </button>
            )}
          </div>
        ))}
        <button className="tab-add" onClick={() => addTab()} title="New tab">
          <Plus size={16} />
        </button>
      </div>
    </>
  );
}
