import React, { useMemo, useState } from 'react';
import { X, Check, Copy, Download } from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';
import { denormalizePageDocument } from '../../utils/tree';

export interface PublishModalProps {
  open: boolean;
  onClose: () => void;
}

export function PublishModal({ open, onClose }: PublishModalProps) {
  const rootId = useEditorStore((s) => s.rootId);
  const nodes = useEditorStore((s) => s.nodes);
  const meta = useEditorStore((s) => s.meta);
  const saveVersion = useEditorStore((s) => s.saveVersion);
  const setMode = useEditorStore((s) => s.setMode);

  const [copied, setCopied] = useState(false);
  const [releaseNote, setReleaseNote] = useState('');
  const [publishedNotice, setPublishedNotice] = useState(false);

  const documentJson = useMemo(() => {
    if (!open) return '';
    const doc = denormalizePageDocument(rootId, nodes, meta);
    return JSON.stringify(doc, null, 2);
  }, [open, rootId, nodes, meta]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(documentJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some headless contexts
    }
  }

  function handleDownload() {
    const blob = new Blob([documentJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meta.slug.replace(/\//g, '-') || 'page'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handlePublishSnapshot(e: React.FormEvent) {
    e.preventDefault();
    saveVersion(releaseNote.trim() || `Published v${meta.currentVersion + 1}`);
    setReleaseNote('');
    setPublishedNotice(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="publish-modal-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Publish & Export PageDocument
            </h2>
            <p className="text-xs text-slate-500">
              Slug <span className="font-mono-tabular">/{meta.slug}</span> · Version{' '}
              <span className="font-mono-tabular">v{meta.currentVersion}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish dialog"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <form
            onSubmit={handlePublishSnapshot}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <input
              type="text"
              value={releaseNote}
              onChange={(e) => setReleaseNote(e.target.value)}
              placeholder="Release label (e.g. Launch hero copy update)..."
              aria-label="Publish snapshot label"
              className="h-8 min-w-[200px] flex-1 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="h-8 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
            >
              Publish Version
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('preview');
                onClose();
              }}
              className="h-8 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Open Live Preview
            </button>
          </form>

          {publishedNotice && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>
                Snapshot saved as version <span className="font-mono-tabular">v{meta.currentVersion}</span>.
              </span>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Serialized PageDocument AST (JSON)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .json</span>
                </button>
              </div>
            </div>

            <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono-tabular text-[11px] leading-relaxed text-slate-100">
              {documentJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
