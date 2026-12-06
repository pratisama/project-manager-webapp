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
import { canvasRepository, type CanvasSubtreeSnapshot } from '@/database/repositories/canvasRepository';
import { viewportRepository } from '@/database/repositories/viewportRepository';
import { kanbanRepository } from '@/database/repositories/kanbanRepository';
import { useUIStore } from '@/stores/uiStore';
import { useCanvasHistory } from './useCanvasHistory';
import { CanvasToolbar } from './CanvasToolbar';
import { AlignmentGuides } from './AlignmentGuides';
import { PromptDialog } from '@/components/ui/confirm-dialog';
import {
  findUnoccupiedPosition,
  computeFitIntoGridPositions,
  computeAlignmentGuides,
  type AlignmentGuide,
} from '@/utils/canvasLayout';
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
  const { screenToFlowPosition, fitView, setViewport, setCenter, getZoom, zoomIn, zoomOut } = useReactFlow();
  const { openTab, setActiveTab, closeTab } = useUIStore();
  const history = useCanvasHistory();

  // Queries
  const canvas = useLiveQuery(() => db.canvases.get(canvasId), [canvasId]);
  const dbNodes = useLiveQuery(
    () => db.canvasNodes.where('canvasId').equals(canvasId).toArray(),
    [canvasId]
  ) || [];

  // Local state for 60fps smooth React Flow manipulation
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const nodesRef = useRef<Node[]>([]);
  nodesRef.current = nodes;
  const isDraggingNodeRef = useRef(false);
  const [alignmentGuides, setAlignmentGuides] = useState<AlignmentGuide[]>([]);
  const [isHandMode, setIsHandMode] = useState(false);
  const [showMinimap, setShowMinimap] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [promptMode, setPromptMode] = useState<'subcanvas' | 'kanban' | null>(null);
  const copiedNodesRef = useRef<Node[]>([]);
  const viewportSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Right-click drag marquee selection state
  const [marqueeBox, setMarqueeBox] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const isRightClickDraggingRef = useRef(false);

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

  // Clear per-canvas undo/redo history when switching canvases
  useEffect(() => {
    history.clear();
    setAlignmentGuides([]);
  }, [canvasId, history.clear]);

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

  // Map Dexie CanvasNodes to React Flow nodes (skip overwriting mid-drag)
  useEffect(() => {
    if (isDraggingNodeRef.current) return;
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
      draggable: !dn.isLocked && !isHandMode,
    }));
    setNodes(rfNodes);
  }, [dbNodes, isHandMode]);

  const onNodeDragStart: OnNodeDrag = useCallback(() => {
    isDraggingNodeRef.current = true;
  }, []);

  // Dynamic alignment guides & snapping while dragging a single node
  const onNodeDrag: OnNodeDrag = useCallback(
    (_event, draggedNode, draggedNodes) => {
      if (draggedNodes.length > 1) {
        setAlignmentGuides([]);
        return;
      }

      const currentZoom = getZoom();
      const { snappedX, snappedY, guides } = computeAlignmentGuides(
        draggedNode,
        nodesRef.current,
        currentZoom
      );

      setAlignmentGuides(guides);

      if (snappedX !== draggedNode.position.x || snappedY !== draggedNode.position.y) {
        setNodes((nds) =>
          nds.map((n) =>
            n.id === draggedNode.id
              ? { ...n, position: { x: snappedX, y: snappedY } }
              : n
          )
        );
      }
    },
    [getZoom, setNodes]
  );

  // On node drag stop: batch persist new positions to Dexie and push to undo stack
  const onNodeDragStop: OnNodeDrag = useCallback(
    async (_event, node, allSelectedNodes) => {
      isDraggingNodeRef.current = false;
      setAlignmentGuides([]);

      const nodesToUpdate = allSelectedNodes.length > 0 ? allSelectedNodes : [node];
      const updates = nodesToUpdate.map((n) => {
        const latest = nodesRef.current.find((rn) => rn.id === n.id) || n;
        return {
          id: latest.id,
          position: latest.position,
          width: latest.width,
          height: latest.height,
        };
      });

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

  // Helper to spawn a new node in an unoccupied area and smoothly pan viewport to it
  const spawnNode = useCallback(
    async (
      nodeType: CanvasNodeType,
      initialData: Record<string, unknown>,
      width = 260,
      height = 120,
      options?: {
        skipHistory?: boolean;
        entityType?: CanvasNode['entityType'];
        entityId?: string | null;
      }
    ) => {
      const viewportCenter = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });

      const position = findUnoccupiedPosition(
        nodesRef.current,
        viewportCenter,
        width,
        height
      );

      const newNode: Omit<CanvasNode, 'id' | 'createdAt' | 'updatedAt'> = {
        canvasId,
        nodeType,
        entityType: options?.entityType ?? 'none',
        entityId: options?.entityId ?? null,
        position,
        width,
        height,
        zIndex: 1,
        isLocked: false,
        visualData: initialData,
      };

      const created = await canvasNodeRepository.create(newNode);

      // Smoothly pan viewport to the newly placed element
      setCenter(position.x + width / 2, position.y + height / 2, {
        zoom: getZoom(),
        duration: 380,
      });

      if (!options?.skipHistory) {
        history.pushCommand({
          description: `Create ${nodeType}`,
          undo: async () => {
            await canvasNodeRepository.delete(created.id);
          },
          redo: async () => {
            await db.canvasNodes.put(created);
          },
        });
      }

      return created;
    },
    [canvasId, screenToFlowPosition, setCenter, getZoom, history]
  );

  const handleAddNote = () => {
    spawnNode('textNoteNode', { title: 'Quick Note', content: '' }, 260, 140);
  };

  const handleCreateSubCanvas = async (title: string) => {
    const newCanvas = await canvasRepository.create({
      title,
      parentId: canvasId,
      canvasType: 'freeform',
      color: '#d97706',
      icon: 'Folder',
      isFavorite: false,
    });

    const createdNode = await spawnNode(
      'subCanvasNode',
      {
        title,
        targetCanvasId: newCanvas.id,
        childCount: 0,
      },
      260,
      100,
      { skipHistory: true, entityType: 'canvas', entityId: newCanvas.id }
    );

    history.pushCommand({
      description: `Create sub-canvas "${title}"`,
      undo: async () => {
        closeTab(newCanvas.id);
        await canvasRepository.deleteSubtree(newCanvas.id);
        await canvasNodeRepository.delete(createdNode.id);
      },
      redo: async () => {
        await db.canvases.put(newCanvas);
        await db.canvasNodes.put(createdNode);
      },
    });
  };

  const handleCreateKanban = async (title: string) => {
    const board = await kanbanRepository.createBoard({
      canvasId,
      title,
    });
    const columns = await kanbanRepository.getColumns(board.id);

    const createdNode = await spawnNode(
      'kanbanBoardNode',
      {
        title,
        boardId: board.id,
      },
      780,
      360,
      { skipHistory: true, entityType: 'kanbanBoard', entityId: board.id }
    );

    history.pushCommand({
      description: `Create Kanban "${title}"`,
      undo: async () => {
        closeTab(board.id);
        await kanbanRepository.deleteBoard(board.id);
        await canvasNodeRepository.delete(createdNode.id);
      },
      redo: async () => {
        await db.transaction('rw', [db.kanbanBoards, db.kanbanColumns, db.canvasNodes], async () => {
          await db.kanbanBoards.put(board);
          if (columns.length > 0) await db.kanbanColumns.bulkPut(columns);
          await db.canvasNodes.put(createdNode);
        });
      },
    });
  };

  // Fit into Grid: organize existing nodes into a coherent grid preserving spatial groupings
  const handleFitIntoGrid = useCallback(async () => {
    if (nodesRef.current.length === 0) return;

    const originalState = dbNodes.map((dn) => ({
      id: dn.id,
      position: { ...dn.position },
      width: dn.width,
      height: dn.height,
    }));

    const arranged = computeFitIntoGridPositions(nodesRef.current);
    if (arranged.length === 0) return;

    history.pushCommand({
      description: 'Fit into Grid',
      undo: async () => {
        await canvasNodeRepository.batchUpdatePositions(originalState);
      },
      redo: async () => {
        await canvasNodeRepository.batchUpdatePositions(arranged);
      },
    });

    await canvasNodeRepository.batchUpdatePositions(arranged);
    setTimeout(() => {
      fitView({ padding: 0.2, duration: 350 });
    }, 50);
  }, [dbNodes, history, fitView]);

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

      // Delete: Delete or Backspace (atomically deletes linked subcanvas hierarchies & supports full undo)
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const selected = nodes.filter((n) => n.selected);
        if (selected.length > 0) {
          e.preventDefault();
          const toDelete = selected.map((n) => n.id);
          const cachedNodes = dbNodes.filter((dn) => toDelete.includes(dn.id));

          // Capture snapshots of any linked subcanvases before deleting
          const subCanvasSnapshots: CanvasSubtreeSnapshot[] = [];
          for (const dn of cachedNodes) {
            if (
              dn.nodeType === 'subCanvasNode' &&
              typeof dn.visualData?.targetCanvasId === 'string'
            ) {
              const snap = await canvasRepository.deleteSubtree(dn.visualData.targetCanvasId);
              if (snap) {
                subCanvasSnapshots.push(snap);
                snap.canvases.forEach((c) => closeTab(c.id));
                snap.kanbanBoards.forEach((b) => closeTab(b.id));
              }
            }
          }

          await canvasNodeRepository.deleteMany(toDelete);

          history.pushCommand({
            description: `Delete ${selected.length} node(s)`,
            undo: async () => {
              for (const snap of subCanvasSnapshots) {
                await canvasRepository.restoreSubtree(snap);
              }
              if (cachedNodes.length > 0) {
                await db.canvasNodes.bulkPut(cachedNodes);
              }
            },
            redo: async () => {
              for (const snap of subCanvasSnapshots) {
                const rootCanvas = snap.canvases[0];
                if (rootCanvas) {
                  snap.canvases.forEach((c) => closeTab(c.id));
                  snap.kanbanBoards.forEach((b) => closeTab(b.id));
                  await canvasRepository.deleteSubtree(rootCanvas.id);
                }
              }
              await canvasNodeRepository.deleteMany(toDelete);
            },
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, dbNodes, canvasId, history, fitView]);

  // Right-click drag handlers for marquee selection
  const handleContainerPointerDown = (e: React.PointerEvent) => {
    if (e.button === 2) {
      const container = e.currentTarget.getBoundingClientRect();
      setMarqueeBox({
        startX: e.clientX - container.left,
        startY: e.clientY - container.top,
        currentX: e.clientX - container.left,
        currentY: e.clientY - container.top,
      });
      isRightClickDraggingRef.current = false;
    }
  };

  const handleContainerPointerMove = (e: React.PointerEvent) => {
    if (marqueeBox) {
      const container = e.currentTarget.getBoundingClientRect();
      const currentX = e.clientX - container.left;
      const currentY = e.clientY - container.top;
      const dist = Math.hypot(currentX - marqueeBox.startX, currentY - marqueeBox.startY);
      if (dist > 4) {
        isRightClickDraggingRef.current = true;
      }
      setMarqueeBox((prev) =>
        prev
          ? {
              ...prev,
              currentX,
              currentY,
            }
          : null
      );
    }
  };

  const handleContainerPointerUp = (e: React.PointerEvent) => {
    if (marqueeBox) {
      if (isRightClickDraggingRef.current) {
        const container = e.currentTarget.getBoundingClientRect();
        const p1 = screenToFlowPosition({
          x: container.left + marqueeBox.startX,
          y: container.top + marqueeBox.startY,
        });
        const p2 = screenToFlowPosition({
          x: container.left + marqueeBox.currentX,
          y: container.top + marqueeBox.currentY,
        });

        const boxX = Math.min(p1.x, p2.x);
        const boxY = Math.min(p1.y, p2.y);
        const boxW = Math.abs(p2.x - p1.x);
        const boxH = Math.abs(p2.y - p1.y);

        if (boxW > 5 || boxH > 5) {
          setNodes((nds) =>
            nds.map((n) => {
              const nw = n.width || 220;
              const nh = n.height || 100;
              const intersects =
                n.position.x < boxX + boxW &&
                n.position.x + nw > boxX &&
                n.position.y < boxY + boxH &&
                n.position.y + nh > boxY;
              return { ...n, selected: intersects };
            })
          );
        }
      }
      setMarqueeBox(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (isRightClickDraggingRef.current) {
      e.preventDefault();
      isRightClickDraggingRef.current = false;
    }
  };

  return (
    <div
      onPointerDown={handleContainerPointerDown}
      onPointerMove={handleContainerPointerMove}
      onPointerUp={handleContainerPointerUp}
      onContextMenu={handleContextMenu}
      className="relative h-full w-full overflow-hidden select-none bg-base"
    >
      <ReactFlow
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeDragStart={onNodeDragStart}
        onNodeDrag={onNodeDrag}
        onNodeDragStop={onNodeDragStop}
        onMoveEnd={onMoveEnd}
        // Pan with left-click (0) and middle-click (1)
        panOnDrag={[0, 1]}
        nodesDraggable={!isHandMode}
        selectionOnDrag={false}
        selectionMode={SelectionMode.Partial}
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

        {/* Dynamic Smart Alignment Guides */}
        <AlignmentGuides guides={alignmentGuides} />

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

      {/* Right-click marquee visual box */}
      {marqueeBox && isRightClickDraggingRef.current && (
        <div
          style={{
            left: Math.min(marqueeBox.startX, marqueeBox.currentX),
            top: Math.min(marqueeBox.startY, marqueeBox.currentY),
            width: Math.abs(marqueeBox.currentX - marqueeBox.startX),
            height: Math.abs(marqueeBox.currentY - marqueeBox.startY),
          }}
          className="absolute pointer-events-none border border-dashed border-accent bg-accent/15 rounded z-50 transition-none"
        />
      )}

      {/* Floating Canvas Toolbar */}
      <CanvasToolbar
        isHandMode={isHandMode}
        onToggleHandMode={() => setIsHandMode(!isHandMode)}
        onAddNote={handleAddNote}
        onAddSubCanvas={() => setPromptMode('subcanvas')}
        onAddKanban={() => setPromptMode('kanban')}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={history.undo}
        onRedo={history.redo}
        onZoomIn={() => zoomIn({ duration: 200 })}
        onZoomOut={() => zoomOut({ duration: 200 })}
        onFitView={() => fitView({ padding: 0.2, duration: 250 })}
        onFitIntoGrid={handleFitIntoGrid}
        canFitIntoGrid={nodes.length > 1}
        zoomLevel={zoomLevel}
        showMinimap={showMinimap}
        onToggleMinimap={() => setShowMinimap(!showMinimap)}
      />

      {/* Minimalist Creation Prompt Dialog */}
      <PromptDialog
        isOpen={promptMode === 'subcanvas'}
        onClose={() => setPromptMode(null)}
        onSubmit={handleCreateSubCanvas}
        title="New Sub-Canvas"
        description="Creates a nested workspace linked from this canvas."
        label="Sub-Canvas Title"
        placeholder="e.g. Architecture Notes"
        defaultValue="New Sub-Workspace"
        submitLabel="Create Sub-Canvas"
      />

      <PromptDialog
        isOpen={promptMode === 'kanban'}
        onClose={() => setPromptMode(null)}
        onSubmit={handleCreateKanban}
        title="New Kanban Board"
        description="Creates a spatial Kanban board embedded on this canvas."
        label="Board Title"
        placeholder="e.g. Sprint Backlog"
        defaultValue="Project Board"
        submitLabel="Create Board"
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
