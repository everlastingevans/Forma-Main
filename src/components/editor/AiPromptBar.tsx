import React, { useState } from 'react';
import { Loader2, Sparkles, AlertCircle, X } from 'lucide-react';
import { generatePageFromPrompt } from '../../app/actions/generatePageFromPrompt';
import { useEditorStore } from '../../store/useEditorStore';

const PRESET_PROMPTS = [
  'SaaS developer analytics landing page with hero, 3 metrics, and pricing grid',
  'Minimalist hardware studio product launch with split showcase and testimonial',
  'B2B security platform homepage with navigation, features, and enterprise tier',
];

export function AiPromptBar() {
  const hydrateDocument = useEditorStore((s) => s.hydrateDocument);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setErrorMessage(null);

    const result = await generatePageFromPrompt(prompt);
    setIsLoading(false);

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    hydrateDocument(result.document);
    setPrompt('');
  }

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-2">
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-2"
      >
        <div className="relative flex min-w-[260px] flex-1 items-center">
          <Sparkles
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-blue-600"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Describe a page layout to generate with AI"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe a page to generate (e.g. Build a SaaS hero section and pricing grid)..."
            disabled={isLoading}
            className="h-8 w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="hidden xl:flex items-center gap-1.5">
          {PRESET_PROMPTS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isLoading}
              onClick={() => setPrompt(preset)}
              className="max-w-[190px] truncate rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              title={preset}
            >
              {preset}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading || prompt.trim().length < 3}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Generating...
            </>
          ) : (
            'Generate Page'
          )}
        </button>
      </form>

      {errorMessage && (
        <div
          role="alert"
          className="mt-2 flex items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss generation error"
            onClick={() => setErrorMessage(null)}
            className="rounded p-0.5 text-red-600 hover:bg-red-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
