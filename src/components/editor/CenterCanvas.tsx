import React, { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';
import { NodeRenderer } from '../renderer/NodeRenderer';
import type { Breakpoint } from '../../types/document';

const VIEWPORT_WIDTHS: Record<Breakpoint, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
};

export function CenterCanvas() {
  const rootId = useEditorStore((s) => s.rootId);
  const viewport = useEditorStore((s) => s.viewport);
  const mode = useEditorStore((s) => s.mode);
  const selectNode = useEditorStore((s) => s.selectNode);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [availableWidth, setAvailableWidth] = useState<number>(860);
  const [frameHeight, setFrameHeight] = useState<number>(0);
  const [zoomMode, setZoomMode] = useState<'fit' | 'actual'>('fit');

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setAvailableWidth(Math.max(320, entry.contentRect.width - 48));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setFrameHeight(entry.contentRect.height);
      }
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const targetWidth = VIEWPORT_WIDTHS[viewport];
  const scale =
    zoomMode === 'fit' && targetWidth > availableWidth
      ? Number((availableWidth / targetWidth).toFixed(3))
      : 1;

  const scaledWrapperStyle: React.CSSProperties =
    scale < 1 && frameHeight > 0
      ? {
          width: `${Math.round(targetWidth * scale)}px`,
          height: `${Math.round(frameHeight * scale)}px`,
        }
      : {
          width: `${targetWidth}px`,
        };

  return (
    <main
      ref={stageRef}
      aria-label="Visual page canvas"
      onClick={() => {
        if (mode === 'edit') {
          selectNode(rootId);
        }
      }}
      className="relative flex flex-1 flex-col items-center overflow-auto bg-[#eef0f4] p-6"
    >
      {/* Subtle viewport ruler header */}
      <div className="mb-3 flex w-full max-w-[1280px] items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2 font-mono-tabular">
          <span className="font-semibold text-slate-700 capitalize">{viewport}</span>
          <span aria-hidden="true">·</span>
          <span>{targetWidth}px</span>
          {scale < 1 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{Math.round(scale * 100)}% zoom</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoomMode((prev) => (prev === 'fit' ? 'actual' : 'fit'));
          }}
          className="inline-flex items-center gap-1 rounded border border-slate-300/80 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
        >
          <Maximize2 className="h-3 w-3" />
          <span>{zoomMode === 'fit' ? 'Scale: Fit' : 'Scale: 100%'}</span>
        </button>
      </div>

      {/* Responsive Frame Host */}
      <div style={scaledWrapperStyle} className="relative shrink-0">
        <div
          ref={frameRef}
          data-testid="canvas-viewport-frame"
          data-viewport={viewport}
          data-mode={mode}
          style={{
            width: `${targetWidth}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
          className="min-h-[720px] overflow-hidden rounded-lg border border-slate-300/80 bg-white shadow-sm transition-[width] duration-200"
        >
          <NodeRenderer nodeId={rootId} mode={mode} />
        </div>
      </div>
    </main>
  );
}
