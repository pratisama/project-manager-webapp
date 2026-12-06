import React from 'react';
import { useViewport } from '@xyflow/react';
import type { AlignmentGuide } from '@/utils/canvasLayout';

interface AlignmentGuidesProps {
  guides: AlignmentGuide[];
}

/**
 * Renders subtle dotted alignment guide lines in React Flow's transformed viewport space.
 */
export const AlignmentGuides: React.FC<AlignmentGuidesProps> = ({ guides }) => {
  const { x, y, zoom } = useViewport();

  if (guides.length === 0) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full z-30 overflow-visible"
      aria-hidden="true"
    >
      <g transform={`translate(${x}, ${y}) scale(${zoom})`}>
        {guides.map((guide, index) => {
          const strokeWidth = Math.max(0.75, 1.25 / zoom);
          const dash = `${4 / zoom} ${4 / zoom}`;

          if (guide.orientation === 'vertical') {
            return (
              <line
                key={`v-${guide.position}-${index}`}
                x1={guide.position}
                y1={guide.start}
                x2={guide.position}
                y2={guide.end}
                stroke="var(--color-accent)"
                strokeOpacity={0.75}
                strokeWidth={strokeWidth}
                strokeDasharray={dash}
              />
            );
          }

          return (
            <line
              key={`h-${guide.position}-${index}`}
              x1={guide.start}
              y1={guide.position}
              x2={guide.end}
              y2={guide.position}
              stroke="var(--color-accent)"
              strokeOpacity={0.75}
              strokeWidth={strokeWidth}
              strokeDasharray={dash}
            />
          );
        })}
      </g>
    </svg>
  );
};
