import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUIStore } from '@/stores/uiStore';
import { X, Plus, Folder, LayoutGrid } from 'lucide-react';
import { cn } from '@/utils/cn';

export const TabBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openTabs, activeTabId, closeTab, setActiveTab, openModal } = useUIStore();

  const isDashboard = location.pathname === '/';
  const activeKey = isDashboard ? '__dashboard__' : activeTabId || '';

  const stripRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const updateIndicator = () => {
    const activeEl = itemRefs.current[activeKey];
    if (activeEl) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        visible: true,
      });
    } else {
      setIndicator((prev) => ({ ...prev, visible: false }));
    }
  };

  useLayoutEffect(() => {
    updateIndicator();
  }, [activeKey, openTabs]);

  useEffect(() => {
    const activeEl = itemRefs.current[activeKey];
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [activeKey]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(strip);
    return () => ro.disconnect();
  }, [activeKey, openTabs]);

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId.startsWith('board-')) {
      navigate(`/board/${tabId}`);
    } else {
      navigate(`/canvas/${tabId}`);
    }
  };

  const handleClose = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    const nextTabId = closeTab(tabId);
    if (activeTabId === tabId) {
      if (nextTabId) {
        if (nextTabId.startsWith('board-')) {
          navigate(`/board/${nextTabId}`);
        } else {
          navigate(`/canvas/${nextTabId}`);
        }
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div
      ref={stripRef}
      className="relative flex items-center h-9 border-b border-line-subtle bg-panel px-2 gap-1 overflow-x-auto select-none no-scrollbar shrink-0"
    >
      {/* Smooth sliding active tab pill */}
      {indicator.visible && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            width: `${indicator.width}px`,
          }}
          className="rhea-tab-pill pointer-events-none absolute top-1 left-0 h-7 rounded bg-base border border-line-subtle shadow-subtle"
        />
      )}

      {/* Dashboard quick tab / home */}
      <button
        ref={(el) => {
          itemRefs.current['__dashboard__'] = el;
        }}
        onClick={() => {
          setActiveTab('');
          navigate('/');
        }}
        title="Dashboard"
        className={cn(
          'relative z-10 flex items-center gap-1.5 px-3 h-7 rounded text-xs font-medium transition-colors duration-150 shrink-0',
          isDashboard
            ? 'text-content-primary'
            : 'text-content-secondary hover:text-content-primary hover:bg-surface/60'
        )}
      >
        <LayoutGrid className="h-3 w-3 text-content-muted" />
        <span>Dashboard</span>
      </button>

      {openTabs.length > 0 && <div className="h-4 w-px bg-line-subtle mx-1 shrink-0" />}

      {/* Dynamic Workspace Tabs */}
      {openTabs.map((tab) => {
        const isActive = activeTabId === tab.id && !isDashboard;
        const isBoard = tab.id.startsWith('board-');

        return (
          <div
            key={tab.id}
            ref={(el) => {
              itemRefs.current[tab.id] = el;
            }}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              'relative z-10 group flex items-center gap-1.5 px-2.5 h-7 rounded text-xs transition-colors duration-150 cursor-pointer shrink-0 max-w-[190px]',
              isActive
                ? 'text-content-primary font-medium'
                : 'text-content-secondary hover:text-content-primary hover:bg-surface/60'
            )}
            title={tab.title}
          >
            {isBoard ? (
              <LayoutGrid className={cn('h-3.5 w-3.5 shrink-0 text-accent/80', isActive && 'text-accent')} />
            ) : (
              <Folder className={cn('h-3.5 w-3.5 shrink-0 text-amber-500/80', isActive && 'text-amber-500')} />
            )}
            <span className="truncate">{tab.title}</span>
            <button
              onClick={(e) => handleClose(e, tab.id)}
              className="p-0.5 rounded text-content-muted hover:text-content-primary hover:bg-surface-active opacity-60 group-hover:opacity-100 transition-opacity ml-1"
              title="Close tab"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}

      {/* New Canvas Button */}
      <button
        onClick={() => openModal('quick-create', { type: 'canvas' })}
        title="New Canvas"
        className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface transition-colors ml-0.5 shrink-0"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
