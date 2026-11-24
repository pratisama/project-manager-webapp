import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { useUIStore } from '@/stores/uiStore';
import { Dialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { EntityType } from '@/types/entities';
import {
  Search,
  Folder,
  FolderGit2,
  CheckSquare,
  Lightbulb,
  FileText,
  Link2,
  ArrowRight,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  type: EntityType;
  title: string;
  subtitle?: string;
  canvasId?: string;
}

export const SearchModal: React.FC = () => {
  const navigate = useNavigate();
  const { activeModal, closeModal, openModal } = useUIStore();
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

  // Live queries across entities
  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) || [];
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) || [];
  const ideas = useLiveQuery(() => db.ideas.toArray(), []) || [];
  const notes = useLiveQuery(() => db.notes.toArray(), []) || [];
  const resources = useLiveQuery(() => db.resources.toArray(), []) || [];

  // Filtered results
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show recent items when no query
      return [
        ...canvases.slice(0, 3).map((c) => ({
          id: c.id,
          type: 'canvas' as EntityType,
          title: c.title,
          subtitle: c.description || 'Canvas',
          canvasId: c.id,
        })),
        ...projects.slice(0, 3).map((p) => ({
          id: p.id,
          type: 'project' as EntityType,
          title: p.title,
          subtitle: p.technologies?.join(', ') || 'Project',
          canvasId: p.canvasId,
        })),
      ];
    }

    const items: SearchResultItem[] = [];

    canvases.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q)) {
        items.push({
          id: c.id,
          type: 'canvas',
          title: c.title,
          subtitle: c.description,
          canvasId: c.id,
        });
      }
    });

    projects.forEach((p) => {
      if (
        p.title.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.technologies?.some((t) => t.toLowerCase().includes(q))
      ) {
        items.push({
          id: p.id,
          type: 'project',
          title: p.title,
          subtitle: `${p.status} • ${p.technologies.slice(0, 3).join(', ')}`,
          canvasId: p.canvasId,
        });
      }
    });

    tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)) {
        items.push({
          id: t.id,
          type: 'task',
          title: t.title,
          subtitle: `${t.status} • ${t.priority} priority`,
          canvasId: t.canvasId,
        });
      }
    });

    ideas.forEach((i) => {
      if (i.title.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)) {
        items.push({
          id: i.id,
          type: 'idea',
          title: i.title,
          subtitle: i.tags?.join(', ') || 'Idea',
          canvasId: i.canvasId,
        });
      }
    });

    resources.forEach((r) => {
      if (r.title.toLowerCase().includes(q) || r.description?.toLowerCase().includes(q)) {
        items.push({
          id: r.id,
          type: 'resource',
          title: r.title,
          subtitle: r.url || r.type,
          canvasId: r.canvasId,
        });
      }
    });

    notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)) {
        items.push({
          id: n.id,
          type: 'note',
          title: n.title,
          subtitle: n.content.slice(0, 40),
          canvasId: n.canvasId,
        });
      }
    });

    return items.slice(0, 20);
  }, [query, canvases, projects, tasks, ideas, notes, resources]);

  const handleSelect = (item: SearchResultItem) => {
    closeModal();
    if (item.type === 'canvas') {
      navigate(`/canvas/${item.id}`);
    } else if (item.canvasId) {
      navigate(`/canvas/${item.canvasId}`);
    } else {
      navigate('/');
    }
  };

  const getItemIcon = (type: EntityType) => {
    switch (type) {
      case 'canvas':
        return <Folder className="h-4 w-4 text-rhea-400" />;
      case 'project':
        return <FolderGit2 className="h-4 w-4 text-stellar-400" />;
      case 'task':
        return <CheckSquare className="h-4 w-4 text-aurora-400" />;
      case 'idea':
        return <Lightbulb className="h-4 w-4 text-nebula-400" />;
      case 'note':
        return <FileText className="h-4 w-4 text-slate-300" />;
      case 'resource':
        return <Link2 className="h-4 w-4 text-flare-400" />;
    }
  };

  const getBadgeVariant = (type: EntityType) => {
    switch (type) {
      case 'canvas':
        return 'primary';
      case 'project':
        return 'info';
      case 'task':
        return 'success';
      case 'idea':
        return 'warning';
      case 'resource':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={closeModal} maxWidth="lg" className="p-0 overflow-hidden">
      {/* Search Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-space-800 bg-space-950/60">
        <Search className="h-5 w-5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          placeholder="Search canvases, projects, tasks, ideas across your universe... (Ctrl+K)"
          autoFocus
          className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <Badge variant="outline" size="sm" className="hidden sm:inline-flex font-mono text-[10px]">
          ESC to exit
        </Badge>
      </div>

      {/* Results List */}
      <div className="max-h-[380px] overflow-y-auto p-2 divide-y divide-space-800/40">
        {results.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No entities matching <span className="text-slate-200 font-mono">"{query}"</span>
          </div>
        ) : (
          results.map((item, idx) => (
            <div
              key={`${item.type}-${item.id}`}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors duration-150 ${
                selectedIndex === idx ? 'bg-space-800/90 text-slate-100' : 'text-slate-300 hover:bg-space-850'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="p-1.5 rounded-md bg-space-800/70 shrink-0 border border-space-700/50">
                  {getItemIcon(item.type)}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-slate-200 truncate">{item.title}</span>
                  {item.subtitle && (
                    <span className="text-[11px] text-slate-400 truncate">{item.subtitle}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={getBadgeVariant(item.type)} size="sm">
                  {item.type}
                </Badge>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
              </div>
            </div>
          ))
        )}
      </div>
    </Dialog>
  );
};
