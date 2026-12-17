import React from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Eye,
  Pencil,
  RotateCcw,
  UploadCloud,
} from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';
import type { Breakpoint } from '../../types/document';

export interface TopToolbarProps {
  onOpenPublish: () => void;
}

const VIEWPORT_OPTIONS: Array<{
  id: Breakpoint;
  label: string;
  widthLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'desktop', label: 'Desktop', widthLabel: '1280', icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthLabel: '768', icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthLabel: '375', icon: Smartphone },
];

export function TopToolbar({ onOpenPublish }: TopToolbarProps) {
  const slug = useEditorStore((s) => s.meta.slug);
  const currentVersion = useEditorStore((s) => s.meta.currentVersion);
  const viewport = useEditorStore((s) => s.viewport);
  const mode = useEditorStore((s) => s.mode);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const setViewport = useEditorStore((s) => s.setViewport);
  const setMode = useEditorStore((s) => s.setMode);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const resetToSeed = useEditorStore((s) => s.resetToSeed);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4">
      {/* Zone 1: Brand + Page Slug */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Forma
        </span>
        <span className="text-slate-300" aria-hidden="true">
          /
        </span>
        <span className="truncate font-mono-tabular text-xs text-slate-600">
          /{slug}
        </span>
        <span className="hidden sm:inline text-slate-300" aria-hidden="true">
          ·
        </span>
        <span className="hidden sm:inline font-mono-tabular text-xs text-slate-500 whitespace-nowrap">
          v{currentVersion}
        </span>
      </div>

      {/* Zone 2: Undo/Redo + Responsive Breakpoints + Edit/Preview */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Undo last change"
            title="Undo"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            aria-label="Redo last change"
            title="Redo"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          role="group"
          aria-label="Responsive viewport switcher"
          className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 p-0.5"
        >
          {VIEWPORT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = viewport === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewport(opt.id)}
                aria-pressed={active}
                aria-label={`${opt.label} viewport (${opt.widthLabel}px)`}
                className={`inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{opt.label}</span>
                <span className="hidden lg:inline font-mono-tabular text-[11px] text-slate-400">
                  {opt.widthLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Canvas mode"
          className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => setMode('edit')}
            aria-pressed={mode === 'edit'}
            className={`inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'edit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pencil className="h-3 w-3" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            aria-pressed={mode === 'preview'}
            className={`inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Zone 3: Reset + Publish */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={resetToSeed}
          aria-label="Reset page to starter template"
          title="Reset to starter template"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onOpenPublish}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <UploadCloud className="h-3.5 w-3.5" />
          <span>Publish</span>
        </button>
      </div>
    </header>
  );
}
