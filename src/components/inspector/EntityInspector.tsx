import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { projectRepository } from '@/database/repositories/projectRepository';
import { taskRepository } from '@/database/repositories/taskRepository';
import { ideaRepository } from '@/database/repositories/ideaRepository';
import { noteRepository } from '@/database/repositories/noteRepository';
import { resourceRepository } from '@/database/repositories/resourceRepository';
import { useUIStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { X, Trash2 } from 'lucide-react';
import type { PriorityLevel, ProjectStatus, TaskStatus } from '@/types/entities';

export const EntityInspector: React.FC = () => {
  const { selectedEntity, inspectorOpen, selectEntity, setInspectorOpen } = useUIStore();

  const entity = useLiveQuery(async () => {
    if (!selectedEntity) return undefined;
    switch (selectedEntity.type) {
      case 'project':
        return db.projects.get(selectedEntity.id);
      case 'task':
        return db.tasks.get(selectedEntity.id);
      case 'idea':
        return db.ideas.get(selectedEntity.id);
      case 'note':
        return db.notes.get(selectedEntity.id);
      case 'resource':
        return db.resources.get(selectedEntity.id);
      default:
        return undefined;
    }
  }, [selectedEntity?.type, selectedEntity?.id]);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [url, setUrl] = useState('');
  const [resourceType, setResourceType] = useState('link');
  const [tagsText, setTagsText] = useState('');

  useEffect(() => {
    if (!entity || !selectedEntity) return;
    setTitle(entity.title || '');
    if ('content' in entity && typeof entity.content === 'string') {
      setBody(entity.content);
    } else if ('description' in entity && typeof entity.description === 'string') {
      setBody(entity.description);
    } else {
      setBody('');
    }
    if ('status' in entity) setStatus(entity.status);
    if ('priority' in entity) setPriority(entity.priority);
    if ('url' in entity) setUrl(entity.url || '');
    if ('type' in entity) setResourceType(entity.type || 'link');
    if ('tags' in entity && Array.isArray(entity.tags)) {
      setTagsText(entity.tags.join(', '));
    } else {
      setTagsText('');
    }
  }, [entity, selectedEntity]);

  if (!inspectorOpen || !selectedEntity || !entity) return null;

  const parseTags = () =>
    tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

  const handleSave = async () => {
    const trimmedTitle = title.trim() || 'Untitled';
    const trimmedBody = body.trim();
    const tags = parseTags();

    switch (selectedEntity.type) {
      case 'project':
        await projectRepository.update(selectedEntity.id, {
          title: trimmedTitle,
          description: trimmedBody || undefined,
          status: (status as ProjectStatus) || 'planning',
          priority,
        });
        break;
      case 'task':
        await taskRepository.update(selectedEntity.id, {
          title: trimmedTitle,
          description: trimmedBody || undefined,
          status: (status as TaskStatus) || 'todo',
          priority,
          tags,
        });
        break;
      case 'idea':
        await ideaRepository.update(selectedEntity.id, {
          title: trimmedTitle,
          description: trimmedBody || undefined,
          tags,
        });
        break;
      case 'note':
        await noteRepository.update(selectedEntity.id, {
          title: trimmedTitle,
          content: trimmedBody,
          tags,
        });
        break;
      case 'resource':
        await resourceRepository.update(selectedEntity.id, {
          title: trimmedTitle,
          description: trimmedBody || undefined,
          url: url.trim() || undefined,
          type: resourceType.trim() || 'link',
          tags,
        });
        break;
    }
  };

  const handleDelete = async () => {
    switch (selectedEntity.type) {
      case 'project':
        await projectRepository.delete(selectedEntity.id);
        break;
      case 'task':
        await taskRepository.delete(selectedEntity.id);
        break;
      case 'idea':
        await ideaRepository.delete(selectedEntity.id);
        break;
      case 'note':
        await noteRepository.delete(selectedEntity.id);
        break;
      case 'resource':
        await resourceRepository.delete(selectedEntity.id);
        break;
    }
    selectEntity(null);
  };

  return (
    <aside className="w-72 border-l border-line-subtle bg-panel flex flex-col h-full shrink-0 z-20 select-none animate-fade-in">
      <div className="flex items-center justify-between h-11 px-3.5 border-b border-line-subtle">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-content-muted">
          {selectedEntity.type} Inspector
        </span>
        <button
          onClick={() => setInspectorOpen(false)}
          title="Close inspector"
          className="p-1 rounded text-content-muted hover:text-content-primary hover:bg-surface"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        <div>
          <label className="block text-[11px] font-medium text-content-secondary mb-1">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={handleSave} />
        </div>

        {(selectedEntity.type === 'project' || selectedEntity.type === 'task') && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-medium text-content-secondary mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                }}
                onBlur={handleSave}
                className="flex h-8 w-full rounded-md border border-line-subtle bg-surface px-2 py-1 text-xs text-content-primary focus:outline-none"
              >
                {selectedEntity.type === 'project' ? (
                  <>
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </>
                ) : (
                  <>
                    <option value="backlog">Backlog</option>
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-content-secondary mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                onBlur={handleSave}
                className="flex h-8 w-full rounded-md border border-line-subtle bg-surface px-2 py-1 text-xs text-content-primary focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        )}

        {selectedEntity.type === 'resource' && (
          <>
            <div>
              <label className="block text-[11px] font-medium text-content-secondary mb-1">Type</label>
              <Input
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value)}
                onBlur={handleSave}
                placeholder="link, paper, repo..."
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-content-secondary mb-1">URL</label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onBlur={handleSave}
                placeholder="https://..."
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-[11px] font-medium text-content-secondary mb-1">
            {selectedEntity.type === 'note' ? 'Content' : 'Description'}
          </label>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onBlur={handleSave}
            rows={4}
          />
        </div>

        {selectedEntity.type !== 'project' && (
          <div>
            <label className="block text-[11px] font-medium text-content-secondary mb-1">
              Tags (comma-separated)
            </label>
            <Input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              onBlur={handleSave}
              placeholder="research, v1"
            />
          </div>
        )}
      </div>

      <div className="p-3 border-t border-line-subtle flex items-center justify-between gap-2">
        <Button variant="danger" size="sm" leftIcon={<Trash2 className="h-3 w-3" />} onClick={handleDelete}>
          Delete
        </Button>
        <Button variant="primary" size="sm" onClick={handleSave}>
          Save
        </Button>
      </div>
    </aside>
  );
};
