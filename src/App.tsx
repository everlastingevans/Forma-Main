import React, { useEffect, useState } from 'react';
import { TopToolbar } from './components/editor/TopToolbar';
import { AiPromptBar } from './components/editor/AiPromptBar';
import { LeftSidebar } from './components/editor/LeftSidebar';
import { CenterCanvas } from './components/editor/CenterCanvas';
import { RightInspector } from './components/editor/RightInspector';
import { PublishModal } from './components/editor/PublishModal';
import { useEditorStore } from './store/useEditorStore';

export default function App() {
  const [publishOpen, setPublishOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isInputFocused) {
        e.preventDefault();
        if (e.shiftKey) {
          useEditorStore.getState().redo();
        } else {
          useEditorStore.getState().undo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y' && !isInputFocused) {
        e.preventDefault();
        useEditorStore.getState().redo();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#f4f5f7] text-slate-900">
      <TopToolbar onOpenPublish={() => setPublishOpen(true)} />
      <AiPromptBar />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LeftSidebar />
        <CenterCanvas />
        <RightInspector />
      </div>

      <PublishModal open={publishOpen} onClose={() => setPublishOpen(false)} />
    </div>
  );
}
