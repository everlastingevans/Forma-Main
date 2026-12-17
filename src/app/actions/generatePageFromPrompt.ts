import { PageDocumentSchema, type PageDocument } from '../../types/document';

export type GeneratePageResult =
  | { ok: true; document: PageDocument }
  | { ok: false; error: string };

/**
 * Client action invoking the server-side Gemini Structured Outputs endpoint
 * (`/api/generate-page`) and validating the returned JSON against `PageDocumentSchema`.
 */
export async function generatePageFromPrompt(
  prompt: string
): Promise<GeneratePageResult> {
  const trimmed = prompt.trim();
  if (trimmed.length < 3) {
    return { ok: false, error: 'Please enter a descriptive prompt (at least 3 characters).' };
  }

  try {
    const response = await fetch('/api/generate-page', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: trimmed }),
    });

    const payload = (await response.json()) as {
      document?: unknown;
      error?: string;
    };

    if (!response.ok) {
      return {
        ok: false,
        error: payload.error ?? `Generation failed with status ${response.status}.`,
      };
    }

    const parsed = PageDocumentSchema.safeParse(payload.document);
    if (!parsed.success) {
      return {
        ok: false,
        error: `Schema validation failed: ${parsed.error.issues[0]?.message ?? 'Invalid document tree.'}`,
      };
    }

    return { ok: true, document: parsed.data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error while generating page.',
    };
  }
}
