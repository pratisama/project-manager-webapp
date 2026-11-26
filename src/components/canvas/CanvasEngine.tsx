import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  MiniMap,
  useReactFlow,
  useNodesState,
  type Node,
  type OnNodeDrag,
  SelectionMode,
} from '@xyflow/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { canvasNodeRepository } from '@/database/repositories/canvasNodeRepository';
import { viewportRepository } from '@/database/repositories/viewportRepository';
import { kanbanRepository } from '@/database/repositories/kanbanRepository';
import { useUIStore } from '@/stores/uiStore';
import { useCanvasHistory } from './useCanvasHistory';
import { CanvasToolbar } from './CanvasToolbar';
import { SubCanvasNode } from './nodes/SubCanvasNode';
import { TextNoteNode } from './nodes/TextNoteNode';
import { ContentCardNode } from './nodes/ContentCardNode';
import { GroupFrameNode } from './nodes/GroupFrameNode';
import { KanbanBoardNode } from './nodes/KanbanBoardNode';
import type { CanvasNode, CanvasNodeType } from '@/types/canvas';

interface CanvasEngineProps {
  canvasId: string;
}

const CanvasEngineInner: React.FC<CanvasEngineProps> = ({ canvasId }) => {
  const { screenToFlowPosition, fitView, setViewport, zoomIn, zoomOut } = useReactFlow();
  const { openTab, setActiveTab } = useUIStore();
  const history = useCanvasHistory();

  // Queries
  const canvas = useLiveQuery(() => db.canvases.get(canvasId), [canvasId]);
  const dbNodes = useLiveQuery(
    () => db.canvasNodes.where('canvasId').equals(canvasId).toArray(),
    [canvasId]
  ) || [];

  // Local state for 60fps smooth React Flow manipulation
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [isHandMode, setIsHandMode] = useState(false);
  const [showMinimap, setShowMinimap] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const copiedNodesRef = useRef<Node[]>([]);
  const viewportSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const nodeTypes = useMemo(
    () => ({
      subCanvasNode: SubCanvasNode,
      textNoteNode: TextNoteNode,
      cardNode: ContentCardNode,
      groupFrameNode: GroupFrameNode,
      kanbanBoardNode: KanbanBoardNode,
    }),
    []
  );

  // Sync tab state with current canvas
  useEffect(() => {
    if (canvas) {
      openTab({ id: canvas.id, title: canvas.title });
      setActiveTab(canvas.id);
    }
  }, [canvas?.id, canvas?.title, openTab, setActiveTab]);

  // Restore persistent camera viewport from database
  useEffect(() => {
    let isCancelled = false;
    async function loadViewport() {
      const saved = await viewportRepository.getViewport(canvasId);
      if (isCancelled) return;
      if (saved && saved.zoom) {
        setViewport({ x: saved.x, y: saved.y, zoom: saved.zoom }, { duration: 0 });
        setZoomLevel(saved.zoom);
      } else {
        fitView({ padding: 0.25 });
      }
    }
    loadViewport();
    return () => {
      isCancelled = true;
    };
  }, [canvasId, setViewport, fitView]);

  // Map Dexie CanvasNodes to React Flow nodes
  useEffect(() => {
    const rfNodes: Node[] = dbNodes.map((dn) => ({
      id: dn.id,
      type: dn.nodeType,
      position: dn.position,
      data: {
        ...dn.visualData,
        isLocked: dn.isLocked,
      },
      width: dn.width,
      height: dn.height,
      zIndex: dn.zIndex || 1,
      draggable: !dn.isLocked,
    }));
    setNodes(rfNodes);
  }, [dbNodes]);

  // On node drag stop: batch persist new positions to Dexie and push to undo stack
  const onNodeDragStop: OnNodeDrag = useCallback(
    async (_event, node, allSelectedNodes) => {
      const nodesToUpdate = allSelectedNodes.length > 0 ? allSelectedNodes : [node];
      const updates = nodesToUpdate.map((n) => ({
        id: n.id,
        position: n.position,
        width: n.width,
        height: n.height,
      }));

      // Find original positions before drag
      const originalPositions = updates.map((u) => {
        const orig = dbNodes.find((dn) => dn.id === u.id);
        return {
          id: u.id,
          position: orig ? { ...orig.position } : { ...u.position },
        };
      });

      // Push move command to history
      history.pushCommand({
        description: `Move ${updates.length} node(s)`,
        undo: async () => {
          await canvasNodeRepository.batchUpdatePositions(originalPositions);
        },
        redo: async () => {
          await canvasNodeRepository.batchUpdatePositions(updates);
        },
      });

      await canvasNodeRepository.batchUpdatePositions(updates);
    },
    [dbNodes, history]
  );

  // Debounce saving viewport to Dexie on pan/zoom end
  const onMoveEnd = useCallback(
    (_event: unknown, viewport: { x: number; y: number; zoom: number }) => {
      setZoomLevel(viewport.zoom);
      if (viewportSaveTimeoutRef.current) {
        clearTimeout(viewportSaveTimeoutRef.current);
      }
      viewportSaveTimeoutRef.current = setTimeout(() => {
        viewportRepository.saveViewport(canvasId, viewport);
      }, 400);
    },
    [canvasId]
  );

  // Helper to spawn a new node near screen center
  const spawnNode = useCallback(
    async (nodeType: CanvasNodeType, initialData: Record<string, unknown>, width = 260, height = 120) => {
      const center = screenToFlowPosition({
        x: window.innerWidth / 2 + (Math.random() * 40 - 20),
        y: window.innerHeight / 2 + (Math.random() * 40 - 20),
      });

      const newNode: Omit<CanvasNode, 'id' | 'createdAt' | 'updatedAt'> = {
        canvasId,
        nodeType,
        entityType: 'none',
        entityId: null,
        position: { x: Math.round(center.x), y: Math.round(center.y) },
        width,
        height,
        zIndex: 1,
        isLocked: false,
        visualData: initialData,
      };

      const created = await canvasNodeRepository.create(newNode);

      history.pushCommand({
        description: `Create ${nodeType}`,
        undo: async () => {
          await canvasNodeRepository.delete(created.id);
        },
        redo: async () => {
          await canvasNodeRepository.create(created);
        },
      });
    },
    [canvasId, screenToFlowPosition, history]
  );

  const handleAddNote = () => {
    spawnNode('textNoteNode', { title: 'Quick Note', content: '' }, 260, 140);
  };

  const handleAddSubCanvas = async () => {
    const title = prompt('Enter sub-canvas title:', 'New Sub-Workspace');
    if (!title || !title.trim()) return;

    // Create the child canvas entity in Dexie
    const newCanvasId = `canvas-${crypto.randomUUID()}`;
    await db.canvases.add({
      id: newCanvasId,
      title: title.trim(),
      parentId: canvasId,
      canvasType: 'freeform',
      color: '#d97706',
      icon: 'Folder',
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    // Create the visual SubCanvasNode referencing it
    spawnNode(
      'subCanvasNode',
      {
        title: title.trim(),
        targetCanvasId: newCanvasId,
        childCount: 0,
      },
      260,
      100
    );
  };

  const handleAddKanban = async () => {
    const title = prompt('Enter Kanban board title:', 'Project Board');
    if (!title || !title.trim()) return;

    // Create domain KanbanBoard entity with default columns
    const board = await kanbanRepository.createBoard({
      canvasId,
      title: title.trim(),
    });

    // Create visual KanbanBoardNode referencing it
    spawnNode(
      'kanbanBoardNode',
      {
        title: title.trim(),
        boardId: board.id,
      },
      780,
      360
    );
  };

  // Keyboard shortcuts listener
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      // Don't intercept when user is typing in input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const mod = isMac ? e.metaKey : e.ctrlKey;

      // Undo: Ctrl+Z
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        history.undo();
        return;
      }

      // Redo: Ctrl+Y or Ctrl+Shift+Z
      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        history.redo();
        return;
      }

      // Fit View: F
      if (e.key.toLowerCase() === 'f' && !mod) {
        e.preventDefault();
        fitView({ padding: 0.2 });
        return;
      }

      // Copy: Ctrl+C
      if (mod && e.key.toLowerCase() === 'c') {
        const selected = nodes.filter((n) => n.selected);
        if (selected.length > 0) {
          e.preventDefault();
          copiedNodesRef.current = selected;
        }
        return;
      }

      // Paste: Ctrl+V
      if (mod && e.key.toLowerCase() === 'v' && copiedNodesRef.current.length > 0) {
        e.preventDefault();
        const newNodes: CanvasNode[] = [];
        for (const item of copiedNodesRef.current) {
          const dn = dbNodes.find((d) => d.id === item.id);
          if (dn) {
            const created = await canvasNodeRepository.create({
              canvasId,
              nodeType: dn.nodeType,
              entityType: dn.entityType,
              entityId: dn.entityId,
              position: { x: item.position.x + 30, y: item.position.y + 30 },
              width: item.width,
              height: item.height,
              zIndex: dn.zIndex,
              isLocked: false,
              visualData: { ...dn.visualData },
            });
            newNodes.push(created);
          }
        }
        history.pushCommand({
          description: `Paste ${newNodes.length} node(s)`,
          undo: async () => {
            await canvasNodeRepository.deleteMany(newNodes.map((n) => n.id));
          },
          redo: async () => {
            for (const n of newNodes) await canvasNodeRepository.create(n);
          },
        });
        return;
      }

      // Duplicate: Ctrl+D
      if (mod && e.key.toLowerCase() === 'd') {
        const selected = nodes.filter((n) => n.selected);
        if (selected.length > 0) {
          e.preventDefault();
          const dupes: CanvasNode[] = [];
          for (const item of selected) {
            const dn = dbNodes.find((d) => d.id === item.id);
            if (dn) {
              const created = await canvasNodeRepository.create({
                canvasId,
                nodeType: dn.nodeType,
                entityType: dn.entityType,
                entityId: dn.entityId,
                position: { x: item.position.x + 25, y: item.position.y + 25 },
                width: item.width,
                height: item.height,
                zIndex: dn.zIndex,
                isLocked: false,
                visualData: { ...dn.visualData },
              });
              dupes.push(created);
            }
          }
          history.pushCommand({
            description: `Duplicate ${dupes.length} node(s)`,
            undo: async () => {
              await canvasNodeRepository.deleteMany(dupes.map((n) => n.id));
            },
            redo: async () => {
              for (const n of dupes) await canvasNodeRepository.create(n);
            },
          });
        }
        return;
      }

      // Delete: Delete or Backspace
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const selected = nodes.filter((n) => n.selected);
        if (selected.length > 0) {
          e.preventDefault();
          const toDelete = selected.map((n) => n.id);
          const cachedNodes = dbNodes.filter((dn) => toDelete.includes(dn.id));

          history.pushCommand({
            description: `Delete ${selected.length} node(s)`,
            undo: async () => {
              for (const n of cachedNodes) await canvasNodeRepository.create(n);
            },
            redo: async () => {
              await canvasNodeRepository.deleteMany(toDelete);
            },
          });

          await canvasNodeRepository.deleteMany(toDelete);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, dbNodes, canvasId, history, fitView]);

  return (
    <div className="relative h-full w-full overflow-hidden select-none bg-base">
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeDragStop={onNodeDragStop}
        onMoveEnd={onMoveEnd}
        // Pan and selection configurations
        selectionOnDrag={!isHandMode}
        selectionMode={SelectionMode.Partial}
        panOnDrag={isHandMode ? [0, 1, 2] : [1, 2]}
        panOnScroll={false}
        zoomOnScroll={true}
        minZoom={0.15}
        maxZoom={3.0}
        proOptions={{ hideAttribution: true }}
        className="rhea-canvas-engine"
      >
        {/* Subtle dot pattern background matching warm neutral token */}
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="var(--color-dot-grid)"
        />

        {/* Optional Minimap */}
        {showMinimap && (
          <MiniMap
            zoomable
            pannable
            nodeColor="#c97a1e"
            className="!bottom-20 !right-4"
          />
        )}
      </ReactFlow>

      {/* Floating Canvas Toolbar */}
      <CanvasToolbar
        isHandMode={isHandMode}
        onToggleHandMode={() => setIsHandMode(!isHandMode)}
        onAddNote={handleAddNote}
        onAddSubCanvas={handleAddSubCanvas}
        onAddKanban={handleAddKanban}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={history.undo}
        onRedo={history.redo}
        onZoomIn={() => zoomIn({ duration: 200 })}
        onZoomOut={() => zoomOut({ duration: 200 })}
        onFitView={() => fitView({ padding: 0.2, duration: 250 })}
        zoomLevel={zoomLevel}
        showMinimap={showMinimap}
        onToggleMinimap={() => setShowMinimap(!showMinimap)}
      />
    </div>
  );
};

export const CanvasEngine: React.FC<CanvasEngineProps> = ({ canvasId }) => {
  return (
    <ReactFlowProvider>
      <CanvasEngineInner canvasId={canvasId} />
    </ReactFlowProvider>
  );
};
