import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Dialog } from '@/components/ui/dialog';
import {
  Search,
  Folder,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  canvasId: string;
}

export const SearchModal: React.FC = () => {
  const navigate = useNavigate();
  const { activeModal, closeModal, openModal, openTab, setActiveTab } = useUIStore();
  const isOpen = activeModal === 'search';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Global Ctrl+K / Cmd+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          closeModal();
        } else {
          openModal('search');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeModal, openModal]);

  // Live queries across canvases
  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];

  // Filtered results
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return canvases.slice(0, 6).map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.description || 'Canvas',
        canvasId: c.id,
      }));
    }

    return canvases
      .filter((c) => c.title.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q))
      .map((c) => ({
        id: c.id,
        title: c.title,
        subtitle: c.description || 'Canvas',
        canvasId: c.id,
      }));
  }, [canvases, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  if (!isOpen) return null;

  const handleSelect = (item: SearchResultItem) => {
    openTab({ id: item.canvasId, title: item.title });
    setActiveTab(item.canvasId);
    navigate(`/canvas/${item.canvasId}`);
    closeModal();
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={closeModal} maxWidth="lg" className="p-0 overflow-hidden">
      <div className="flex items-center px-4 py-3 border-b border-line-subtle gap-3">
        <Search className="h-4 w-4 text-content-muted shrink-0" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search canvases..."
          className="w-full bg-transparent text-sm text-content-primary placeholder:text-content-muted focus:outline-none"
        />
        <kbd className="font-mono text-[10px] text-content-muted px-1.5 py-0.5 rounded border border-line-subtle">
          ESC
        </kbd>
      </div>

      <div className="max-h-80 overflow-y-auto p-2">
        {results.length === 0 ? (
          <div className="py-8 text-center text-xs text-content-muted">
            No canvases matching &ldquo;{query}&rdquo;
          </div>
        ) : (
          <div className="space-y-1">
            {results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={cn(
                    'flex items-center justify-between p-2.5 rounded-md cursor-pointer text-xs transition-colors',
                    isSelected
                      ? 'bg-surface text-content-primary'
                      : 'text-content-secondary hover:bg-surface-hover'
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Folder className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-medium text-content-primary truncate">{item.title}</span>
                      {item.subtitle && (
                        <span className="text-[11px] text-content-muted truncate">{item.subtitle}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <ArrowRight className="h-3.5 w-3.5 text-content-muted" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Dialog>
  );
};
