import type { Node } from '@xyflow/react';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AlignmentGuide {
  orientation: 'vertical' | 'horizontal';
  position: number;
  start: number;
  end: number;
}

const DEFAULT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  textNoteNode: { width: 260, height: 140 },
  subCanvasNode: { width: 260, height: 100 },
  cardNode: { width: 260, height: 120 },
  kanbanBoardNode: { width: 780, height: 360 },
  groupFrameNode: { width: 360, height: 240 },
};

export function getNodeDimensions(node: Pick<Node, 'type' | 'width' | 'height' | 'measured'>): {
  width: number;
  height: number;
} {
  const defaults = DEFAULT_DIMENSIONS[node.type || ''] || { width: 260, height: 120 };
  const width = node.measured?.width ?? node.width ?? defaults.width;
  const height = node.measured?.height ?? node.height ?? defaults.height;
  return { width, height };
}

export function getNodeRect(node: Node): Rect {
  const { width, height } = getNodeDimensions(node);
  return {
    x: node.position.x,
    y: node.position.y,
    width,
    height,
  };
}

function rectsOverlap(a: Rect, b: Rect, padding = 0): boolean {
  return (
    a.x < b.x + b.width + padding &&
    a.x + a.width + padding > b.x &&
    a.y < b.y + b.height + padding &&
    a.y + a.height + padding > b.y
  );
}

/**
 * Finds an unoccupied position near `targetCenter` for a new element of `(width, height)`,
 * spiraling outward in compact steps so consecutive additions never overlap existing nodes.
 */
export function findUnoccupiedPosition(
  existingNodes: Node[],
  targetCenter: { x: number; y: number },
  width: number,
  height: number,
  padding = 28
): { x: number; y: number } {
  const existingRects = existingNodes.map(getNodeRect);
  const originX = Math.round(targetCenter.x - width / 2);
  const originY = Math.round(targetCenter.y - height / 2);

  const isFree = (x: number, y: number) => {
    const candidate: Rect = { x, y, width, height };
    return !existingRects.some((r) => rectsOverlap(candidate, r, padding));
  };

  if (isFree(originX, originY)) {
    return { x: originX, y: originY };
  }

  const stepX = Math.max(70, Math.round(Math.min(width, 160) * 0.55));
  const stepY = Math.max(60, Math.round(Math.min(height, 140) * 0.55));
  const maxRing = 24;

  let bestX = 0;
  let bestY = 0;
  let bestDist = Infinity;

  for (let ring = 1; ring <= maxRing; ring++) {
    for (let dx = -ring; dx <= ring; dx++) {
      for (let dy = -ring; dy <= ring; dy++) {
        if (Math.abs(dx) !== ring && Math.abs(dy) !== ring) continue;
        const cx = originX + dx * stepX;
        const cy = originY + dy * stepY;
        if (isFree(cx, cy)) {
          const dist = Math.hypot(cx - originX, cy - originY);
          if (dist < bestDist) {
            bestX = cx;
            bestY = cy;
            bestDist = dist;
          }
        }
      }
    }
    if (bestDist < Infinity) {
      return { x: bestX, y: bestY };
    }
  }

  // Fallback below all existing nodes if the immediate neighborhood is completely packed
  const maxBottom = existingRects.reduce((max, r) => Math.max(max, r.y + r.height), originY);
  return { x: originX, y: Math.round(maxBottom + padding) };
}

/**
 * Arranges nodes on a canvas into a coherent, non-overlapping grid while preserving
 * existing spatial row/column relationships and GroupFrameNode containment.
 */
export function computeFitIntoGridPositions(
  nodes: Node[],
  gap = 28
): Array<{ id: string; position: { x: number; y: number }; width?: number; height?: number }> {
  if (nodes.length === 0) return [];

  const rects = new Map<string, Rect>();
  nodes.forEach((n) => rects.set(n.id, getNodeRect(n)));

  const groupFrames = nodes.filter((n) => n.type === 'groupFrameNode');
  const assignedToGroup = new Map<string, string>(); // childId -> groupId

  // Identify nodes visually contained inside each GroupFrameNode
  for (const node of nodes) {
    if (node.type === 'groupFrameNode') continue;
    const nr = rects.get(node.id)!;
    const cx = nr.x + nr.width / 2;
    const cy = nr.y + nr.height / 2;

    for (const frame of groupFrames) {
      const fr = rects.get(frame.id)!;
      if (cx >= fr.x && cx <= fr.x + fr.width && cy >= fr.y && cy <= fr.y + fr.height) {
        assignedToGroup.set(node.id, frame.id);
        break;
      }
    }
  }

  // Arrange children inside each GroupFrameNode first and fit the frame around them
  const groupChildrenOffsets = new Map<string, Array<{ id: string; dx: number; dy: number }>>();

  for (const frame of groupFrames) {
    const children = nodes.filter((n) => assignedToGroup.get(n.id) === frame.id);
    if (children.length === 0) {
      groupChildrenOffsets.set(frame.id, []);
      continue;
    }

    const arrangedChildren = arrangeFlatGrid(children, rects, 20, 0, 0);
    const framePadding = 24;
    const headerClearance = 44;

    let maxW = 0;
    let maxH = 0;
    const offsets: Array<{ id: string; dx: number; dy: number }> = [];

    for (const item of arrangedChildren) {
      const r = rects.get(item.id)!;
      const dx = framePadding + item.x;
      const dy = headerClearance + item.y;
      offsets.push({ id: item.id, dx, dy });
      maxW = Math.max(maxW, dx + r.width + framePadding);
      maxH = Math.max(maxH, dy + r.height + framePadding);
    }

    const fr = rects.get(frame.id)!;
    fr.width = Math.max(fr.width, maxW);
    fr.height = Math.max(fr.height, maxH);
    groupChildrenOffsets.set(frame.id, offsets);
  }

  // Top-level nodes = all non-grouped nodes + GroupFrameNodes
  const topLevelNodes = nodes.filter((n) => !assignedToGroup.has(n.id));
  const minX = Math.min(...topLevelNodes.map((n) => rects.get(n.id)!.x));
  const minY = Math.min(...topLevelNodes.map((n) => rects.get(n.id)!.y));

  const arrangedTop = arrangeFlatGrid(topLevelNodes, rects, gap, Math.round(minX), Math.round(minY));
  const results: Array<{ id: string; position: { x: number; y: number }; width?: number; height?: number }> = [];

  for (const item of arrangedTop) {
    const r = rects.get(item.id)!;
    const node = nodes.find((n) => n.id === item.id)!;

    if (node.type === 'groupFrameNode') {
      results.push({
        id: item.id,
        position: { x: item.x, y: item.y },
        width: r.width,
        height: r.height,
      });
      const childOffsets = groupChildrenOffsets.get(item.id) || [];
      for (const child of childOffsets) {
        results.push({
          id: child.id,
          position: { x: item.x + child.dx, y: item.y + child.dy },
        });
      }
    } else {
      results.push({
        id: item.id,
        position: { x: item.x, y: item.y },
      });
    }
  }

  return results;
}

function arrangeFlatGrid(
  items: Node[],
  rects: Map<string, Rect>,
  gap: number,
  anchorX: number,
  anchorY: number
): Array<{ id: string; x: number; y: number }> {
  if (items.length === 0) return [];
  if (items.length === 1) {
    return [{ id: items[0].id, x: anchorX, y: anchorY }];
  }

  // Sort by Y first to cluster into existing spatial rows
  const sortedByY = [...items].sort((a, b) => rects.get(a.id)!.y - rects.get(b.id)!.y);
  const rows: Node[][] = [];

  for (const node of sortedByY) {
    const nr = rects.get(node.id)!;
    const nodeCenterY = nr.y + nr.height / 2;

    const lastRow = rows[rows.length - 1];
    if (!lastRow) {
      rows.push([node]);
      continue;
    }

    // Check if this node's vertical center falls within the current row's vertical band
    const rowTop = Math.min(...lastRow.map((n) => rects.get(n.id)!.y));
    const rowBottom = Math.max(...lastRow.map((n) => rects.get(n.id)!.y + rects.get(n.id)!.height));
    const rowBandTolerance = 40;

    if (nodeCenterY >= rowTop - rowBandTolerance && nodeCenterY <= rowBottom + rowBandTolerance) {
      lastRow.push(node);
    } else {
      rows.push([node]);
    }
  }

  // If all nodes were stacked in a single tight pile (1 row with > 4 items), wrap cleanly into balanced rows
  if (rows.length === 1 && rows[0].length > 4) {
    const all = [...rows[0]].sort((a, b) => {
      const ra = rects.get(a.id)!;
      const rb = rects.get(b.id)!;
      return ra.y - rb.y || ra.x - rb.x;
    });
    const cols = Math.ceil(Math.sqrt(all.length));
    rows.length = 0;
    for (let i = 0; i < all.length; i += cols) {
      rows.push(all.slice(i, i + cols));
    }
  }

  const placed: Array<{ id: string; x: number; y: number }> = [];
  let currentY = anchorY;

  for (const row of rows) {
    // Preserve left-to-right order within each row
    const sortedRow = [...row].sort((a, b) => rects.get(a.id)!.x - rects.get(b.id)!.x);
    let currentX = anchorX;
    let rowMaxHeight = 0;

    for (const node of sortedRow) {
      const r = rects.get(node.id)!;
      placed.push({ id: node.id, x: Math.round(currentX), y: Math.round(currentY) });
      currentX += r.width + gap;
      rowMaxHeight = Math.max(rowMaxHeight, r.height);
    }

    currentY += rowMaxHeight + gap;
  }

  return placed;
}

/**
 * Computes dynamic edge/center alignment guides and snapped coordinates for a dragged node.
 */
export function computeAlignmentGuides(
  draggedNode: Node,
  allNodes: Node[],
  zoom: number
): {
  snappedX: number;
  snappedY: number;
  guides: AlignmentGuide[];
} {
  const threshold = Math.min(14, Math.max(3, 6 / Math.max(zoom, 0.2)));
  const draggedRect = getNodeRect(draggedNode);
  const others = allNodes.filter((n) => n.id !== draggedNode.id && !n.selected);

  if (others.length === 0) {
    return { snappedX: draggedRect.x, snappedY: draggedRect.y, guides: [] };
  }

  const dLeft = draggedRect.x;
  const dCenterX = draggedRect.x + draggedRect.width / 2;
  const dRight = draggedRect.x + draggedRect.width;

  const dTop = draggedRect.y;
  const dCenterY = draggedRect.y + draggedRect.height / 2;
  const dBottom = draggedRect.y + draggedRect.height;

  let bestDx = threshold + 1;
  let snapOffsetX = 0;
  let alignedXPos: number | null = null;

  let bestDy = threshold + 1;
  let snapOffsetY = 0;
  let alignedYPos: number | null = null;

  for (const other of others) {
    const o = getNodeRect(other);
    const oXPoints = [o.x, o.x + o.width / 2, o.x + o.width];
    const dXPoints = [dLeft, dCenterX, dRight];

    for (const dxPoint of dXPoints) {
      for (const oxPoint of oXPoints) {
        const diff = oxPoint - dxPoint;
        if (Math.abs(diff) < Math.abs(bestDx)) {
          bestDx = diff;
          snapOffsetX = diff;
          alignedXPos = oxPoint;
        }
      }
    }

    const oYPoints = [o.y, o.y + o.height / 2, o.y + o.height];
    const dYPoints = [dTop, dCenterY, dBottom];

    for (const dyPoint of dYPoints) {
      for (const oyPoint of oYPoints) {
        const diff = oyPoint - dyPoint;
        if (Math.abs(diff) < Math.abs(bestDy)) {
          bestDy = diff;
          snapOffsetY = diff;
          alignedYPos = oyPoint;
        }
      }
    }
  }

  const snappedX = Math.abs(bestDx) <= threshold ? Math.round(draggedRect.x + snapOffsetX) : draggedRect.x;
  const snappedY = Math.abs(bestDy) <= threshold ? Math.round(draggedRect.y + snapOffsetY) : draggedRect.y;

  const guides: AlignmentGuide[] = [];
  const overshoot = 12;

  if (alignedXPos !== null && Math.abs(bestDx) <= threshold) {
    let minY = snappedY;
    let maxY = snappedY + draggedRect.height;

    for (const other of others) {
      const o = getNodeRect(other);
      const matchesX =
        Math.abs(o.x - alignedXPos) < 1 ||
        Math.abs(o.x + o.width / 2 - alignedXPos) < 1 ||
        Math.abs(o.x + o.width - alignedXPos) < 1;
      if (matchesX) {
        minY = Math.min(minY, o.y);
        maxY = Math.max(maxY, o.y + o.height);
      }
    }

    guides.push({
      orientation: 'vertical',
      position: alignedXPos,
      start: minY - overshoot,
      end: maxY + overshoot,
    });
  }

  if (alignedYPos !== null && Math.abs(bestDy) <= threshold) {
    let minX = snappedX;
    let maxX = snappedX + draggedRect.width;

    for (const other of others) {
      const o = getNodeRect(other);
      const matchesY =
        Math.abs(o.y - alignedYPos) < 1 ||
        Math.abs(o.y + o.height / 2 - alignedYPos) < 1 ||
        Math.abs(o.y + o.height - alignedYPos) < 1;
      if (matchesY) {
        minX = Math.min(minX, o.x);
        maxX = Math.max(maxX, o.x + o.width);
      }
    }

    guides.push({
      orientation: 'horizontal',
      position: alignedYPos,
      start: minX - overshoot,
      end: maxX + overshoot,
    });
  }

  return { snappedX, snappedY, guides };
}
