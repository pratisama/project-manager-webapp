import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { findUnoccupiedPosition } from '@/utils/canvasLayout';
import { useUIStore } from '@/stores/uiStore';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import type { Canvas, CanvasNode } from '@/types/entities';

export const QuickCreateModal: React.FC = () => {
  const { activeModal, closeModal, quickCreateOptions, openTab, setActiveTab } = useUIStore();
  const isOpen = activeModal === 'quick-create';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCanvasId, setSelectedCanvasId] = useState<string>(
    quickCreateOptions.canvasId || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const canvases = useLiveQuery(() => db.canvases.toArray(), []) || [];

  // Reset form when modal opens with new options
  React.useEffect(() => {
    if (isOpen) {
      setSelectedCanvasId(quickCreateOptions.canvasId || '');
      setTitle('');
      setDescription('');
      setError('');
    }
  }, [isOpen, quickCreateOptions]);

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
      const now = Date.now();
      const newCanvasId = `canvas-${crypto.randomUUID()}`;
      const parentId = selectedCanvasId || null;
      const newCanvas: Canvas = {
        id: newCanvasId,
        title: title.trim(),
        description: description.trim() || undefined,
        parentId,
        canvasType: 'freeform',
        color: '#d97706',
        icon: 'Folder',
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      };

      if (parentId) {
        const parentNodes = await db.canvasNodes.where('canvasId').equals(parentId).toArray();
        const rfLikeNodes = parentNodes.map((n) => ({
          id: n.id,
          position: n.position,
          width: n.width ?? 260,
          height: n.height ?? 110,
          data: {},
        }));
        const position = findUnoccupiedPosition(rfLikeNodes, { x: 240, y: 180 }, 260, 100);
        const subNode: CanvasNode = {
          id: `node-${crypto.randomUUID()}`,
          canvasId: parentId,
          nodeType: 'subCanvasNode',
          entityType: 'canvas',
          entityId: newCanvasId,
          position,
          width: 260,
          height: 100,
          zIndex: 1,
          isLocked: false,
          visualData: {
            title: newCanvas.title,
            content: newCanvas.description,
            targetCanvasId: newCanvasId,
            childCount: 0,
          },
          createdAt: now,
          updatedAt: now,
        };

        await db.transaction('rw', [db.canvases, db.canvasNodes], async () => {
          await db.canvases.add(newCanvas);
          await db.canvasNodes.add(subNode);
        });
      } else {
        await db.canvases.add(newCanvas);
      }

      // Auto open new canvas as a tab
      openTab({ id: newCanvas.id, title: newCanvas.title });
      setActiveTab(newCanvas.id);

      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create canvas');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={closeModal}
      title="Create New Canvas"
      description="Create a root workspace or nest it under an existing parent canvas."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Title Input */}
        <div>
          <label className="block text-xs font-medium text-content-secondary mb-1">Title *</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Systems Architecture"
            autoFocus
          />
        </div>

        {/* Parent Canvas Selection */}
        <div>
          <label className="block text-xs font-medium text-content-secondary mb-1">Parent Hierarchy</label>
          <select
            value={selectedCanvasId}
            onChange={(e) => setSelectedCanvasId(e.target.value)}
            className="flex h-8 w-full rounded-md border border-line-subtle bg-surface px-2.5 py-1 text-xs text-content-primary focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="">None (Create as Root Canvas)</option>
            {canvases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.parentId ? '  ↳ ' : ''}{c.title}
              </option>
            ))}
          </select>
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-xs font-medium text-content-secondary mb-1">Description</label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief purpose of this canvas..."
            rows={2}
          />
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-line-subtle">
          <Button type="button" variant="ghost" size="sm" onClick={closeModal} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Create Canvas
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
