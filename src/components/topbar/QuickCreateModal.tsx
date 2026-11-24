import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { canvasRepository } from '@/database/repositories/canvasRepository';
import { projectRepository } from '@/database/repositories/projectRepository';
import { taskRepository } from '@/database/repositories/taskRepository';
import { ideaRepository } from '@/database/repositories/ideaRepository';
import { useUIStore } from '@/stores/uiStore';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import type { PriorityLevel, ProjectStatus, TaskStatus } from '@/types/entities';
import {
  Folder,
  FolderGit2,
  CheckSquare,
  Lightbulb,
} from 'lucide-react';

export const QuickCreateModal: React.FC = () => {
  const { activeModal, closeModal, quickCreateOptions } = useUIStore();
  const isOpen = activeModal === 'quick-create';

  const [entityType, setEntityType] = useState<'canvas' | 'project' | 'task' | 'idea'>(
    quickCreateOptions.type || 'canvas'
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCanvasId, setSelectedCanvasId] = useState<string>(
    quickCreateOptions.canvasId || ''
  );
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [tagsInput, setTagsInput] = useState('');
  const [techInput, setTechInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];

  // Reset form when modal opens with new options
  React.useEffect(() => {
    if (isOpen) {
      setEntityType(quickCreateOptions.type || 'canvas');
      setSelectedCanvasId(quickCreateOptions.canvasId || (canvases[0]?.id ?? ''));
      setTitle('');
      setDescription('');
      setTagsInput('');
      setTechInput('');
      setError('');
    }
  }, [isOpen, quickCreateOptions, canvases]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const technologies = techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      if (entityType === 'canvas') {
        await canvasRepository.create({
          title: title.trim(),
          description: description.trim() || undefined,
          parentId: selectedCanvasId || null,
          color: '#6366f1',
          icon: 'Folder',
        });
      } else if (entityType === 'project') {
        const targetCanvasId = selectedCanvasId || canvases[0]?.id || 'canvas-programming';
        await projectRepository.create({
          title: title.trim(),
          description: description.trim() || undefined,
          canvasId: targetCanvasId,
          status: 'active' as ProjectStatus,
          priority,
          technologies: technologies.length > 0 ? technologies : ['General'],
        });
      } else if (entityType === 'task') {
        const targetCanvasId = selectedCanvasId || canvases[0]?.id || 'canvas-programming';
        await taskRepository.create({
          title: title.trim(),
          description: description.trim() || undefined,
          canvasId: targetCanvasId,
          status: 'todo' as TaskStatus,
          priority,
          tags,
        });
      } else if (entityType === 'idea') {
        const targetCanvasId = selectedCanvasId || canvases[0]?.id || 'canvas-programming';
        await ideaRepository.create({
          title: title.trim(),
          description: description.trim() || undefined,
          canvasId: targetCanvasId,
          tags,
          technologies,
        });
      }

      closeModal();
    } catch (err: unknown) {
      console.error('Failed to create entity:', err);
      setError((err as Error).message || 'Failed to persist entity');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={closeModal}
      title="Create New Entity"
      description="Quickly capture a canvas, project, task, or idea into IndexedDB."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 mt-2">
        {/* Type selector tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-space-800/80 border border-space-700/60">
          <button
            type="button"
            onClick={() => setEntityType('canvas')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              entityType === 'canvas'
                ? 'bg-rhea-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Folder className="h-3.5 w-3.5" />
            <span>Canvas</span>
          </button>

          <button
            type="button"
            onClick={() => setEntityType('project')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              entityType === 'project'
                ? 'bg-stellar-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>Project</span>
          </button>

          <button
            type="button"
            onClick={() => setEntityType('task')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              entityType === 'task'
                ? 'bg-aurora-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>Task</span>
          </button>

          <button
            type="button"
            onClick={() => setEntityType('idea')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
              entityType === 'idea'
                ? 'bg-nebula-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Idea</span>
          </button>
        </div>

        {/* Title Input */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Title *</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Enter ${entityType} title...`}
            autoFocus
            error={error}
          />
        </div>

        {/* Canvas Location Selection */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {entityType === 'canvas' ? 'Parent Canvas (optional)' : 'Owning Canvas *'}
          </label>
          <select
            value={selectedCanvasId}
            onChange={(e) => setSelectedCanvasId(e.target.value)}
            className="w-full rounded-lg border border-space-700/80 bg-space-850 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-rhea-500"
          >
            {entityType === 'canvas' && <option value="">None (Root Universe Level)</option>}
            {canvases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`Describe this ${entityType}...`}
            rows={2}
          />
        </div>

        {/* Priority (for Projects & Tasks) */}
        {(entityType === 'project' || entityType === 'task') && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Priority</label>
            <div className="flex gap-2">
              {(['low', 'medium', 'high'] as PriorityLevel[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border capitalize transition-colors ${
                    priority === p
                      ? 'border-rhea-500 bg-rhea-500/20 text-rhea-300'
                      : 'border-space-700 bg-space-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Technologies (for Projects & Ideas) */}
        {(entityType === 'project' || entityType === 'idea') && (
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Technologies (comma separated)
            </label>
            <Input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="e.g. React, TypeScript, Rust, PyTorch"
            />
          </div>
        )}

        {/* Tags */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Tags (comma separated)
          </label>
          <Input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g. frontend, algorithm, performance"
          />
        </div>

        {error && <p className="text-xs text-flare-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-2 border-t border-space-800">
          <Button type="button" variant="ghost" size="sm" onClick={closeModal}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Create {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
