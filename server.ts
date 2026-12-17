import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { PageDocumentSchema, type PageDocument } from './src/types/document';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GenerateRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, 'Prompt must be at least 3 characters.')
    .max(800, 'Prompt must be under 800 characters.'),
});

/**
 * JSON Schema for Gemini Structured Outputs (`response_format`).
 * Defines a bounded 4-level AST (Root Section -> Page Sections -> Containers/Leaves -> Leaves)
 * with explicit non-empty `properties` on every object node.
 */
const StyleObjectJsonSchema = {
  type: 'object',
  properties: {
    display: { type: 'string', enum: ['block', 'flex', 'grid'] },
    flexDirection: { type: 'string', enum: ['row', 'column'] },
    flexWrap: { type: 'string', enum: ['nowrap', 'wrap'] },
    justifyContent: {
      type: 'string',
      enum: ['flex-start', 'center', 'flex-end', 'space-between'],
    },
    alignItems: { type: 'string', enum: ['stretch', 'flex-start', 'center', 'flex-end'] },
    gridColumns: { type: 'string' },
    gap: { type: 'string' },
    width: { type: 'string' },
    maxWidth: { type: 'string' },
    paddingTop: { type: 'string' },
    paddingRight: { type: 'string' },
    paddingBottom: { type: 'string' },
    paddingLeft: { type: 'string' },
    marginTop: { type: 'string' },
    marginBottom: { type: 'string' },
    fontFamily: { type: 'string', enum: ['display', 'body', 'mono'] },
    fontSize: { type: 'string' },
    fontWeight: { type: 'string', enum: ['400', '500', '600', '700', '800'] },
    lineHeight: { type: 'string' },
    textAlign: { type: 'string', enum: ['left', 'center', 'right'] },
    color: { type: 'string' },
    backgroundColor: { type: 'string' },
    borderRadius: { type: 'string' },
    boxShadow: { type: 'string', enum: ['none', 'sm', 'md', 'lg'] },
  },
};

const ResponsiveStylesJsonSchema = {
  type: 'object',
  properties: {
    base: StyleObjectJsonSchema,
    tablet: StyleObjectJsonSchema,
    mobile: StyleObjectJsonSchema,
  },
  required: ['base'],
};

const LeafNodeJsonSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    type: { type: 'string', enum: ['Text', 'Image', 'Button', 'CustomComponent'] },
    props: {
      type: 'object',
      properties: {
        content: { type: 'string' },
        variant: { type: 'string' },
        src: { type: 'string' },
        alt: { type: 'string' },
        objectFit: { type: 'string', enum: ['cover', 'contain'] },
        aspectRatio: { type: 'string', enum: ['auto', '16/9', '4/3', '1/1'] },
        label: { type: 'string' },
        href: { type: 'string' },
        openInNewTab: { type: 'boolean' },
        componentName: {
          type: 'string',
          enum: ['PricingCard', 'FeatureMetric', 'TestimonialCard', 'PageNavbar'],
        },
        componentProps: {
          type: 'object',
          properties: {
            brand: { type: 'string' },
            links: { type: 'string' },
            ctaLabel: { type: 'string' },
            ctaHref: { type: 'string' },
            value: { type: 'string' },
            label: { type: 'string' },
            detail: { type: 'string' },
            planName: { type: 'string' },
            audience: { type: 'string' },
            price: { type: 'string' },
            cadence: { type: 'string' },
            features: { type: 'string' },
            highlighted: { type: 'boolean' },
            quote: { type: 'string' },
            author: { type: 'string' },
            role: { type: 'string' },
          },
        },
      },
    },
    styles: ResponsiveStylesJsonSchema,
  },
  required: ['id', 'type', 'props', 'styles'],
};

const ContainerChildJsonSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    type: {
      type: 'string',
      enum: ['Container', 'Text', 'Image', 'Button', 'CustomComponent'],
    },
    props: {
      type: 'object',
      properties: {
        label: { type: 'string' },
        layoutMode: { type: 'string', enum: ['flex', 'grid'] },
        content: { type: 'string' },
        variant: { type: 'string' },
        src: { type: 'string' },
        alt: { type: 'string' },
        objectFit: { type: 'string', enum: ['cover', 'contain'] },
        aspectRatio: { type: 'string', enum: ['auto', '16/9', '4/3', '1/1'] },
        href: { type: 'string' },
        openInNewTab: { type: 'boolean' },
        componentName: {
          type: 'string',
          enum: ['PricingCard', 'FeatureMetric', 'TestimonialCard', 'PageNavbar'],
        },
        componentProps: {
          type: 'object',
          properties: {
            brand: { type: 'string' },
            links: { type: 'string' },
            ctaLabel: { type: 'string' },
            ctaHref: { type: 'string' },
            value: { type: 'string' },
            label: { type: 'string' },
            detail: { type: 'string' },
            planName: { type: 'string' },
            audience: { type: 'string' },
            price: { type: 'string' },
            cadence: { type: 'string' },
            features: { type: 'string' },
            highlighted: { type: 'boolean' },
            quote: { type: 'string' },
            author: { type: 'string' },
            role: { type: 'string' },
          },
        },
      },
    },
    styles: ResponsiveStylesJsonSchema,
    children: {
      type: 'array',
      items: LeafNodeJsonSchema,
    },
  },
  required: ['id', 'type', 'props', 'styles'],
};

const PageSectionJsonSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    type: { type: 'string', enum: ['Section'] },
    props: {
      type: 'object',
      properties: {
        label: { type: 'string' },
        htmlTag: {
          type: 'string',
          enum: ['section', 'header', 'footer', 'main', 'article'],
        },
      },
      required: ['label', 'htmlTag'],
    },
    styles: ResponsiveStylesJsonSchema,
    children: {
      type: 'array',
      items: ContainerChildJsonSchema,
    },
  },
  required: ['id', 'type', 'props', 'styles', 'children'],
};

const GeneratedPageResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    slug: { type: 'string' },
    seo: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
      },
      required: ['title', 'description'],
    },
    root: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        type: { type: 'string', enum: ['Section'] },
        props: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            htmlTag: { type: 'string', enum: ['main'] },
          },
          required: ['label', 'htmlTag'],
        },
        styles: ResponsiveStylesJsonSchema,
        children: {
          type: 'array',
          items: PageSectionJsonSchema,
        },
      },
      required: ['id', 'type', 'props', 'styles', 'children'],
    },
  },
  required: ['id', 'slug', 'seo', 'root'],
};

function sanitizeGeneratedDocument(raw: unknown): PageDocument {
  const candidate = raw as Record<string, unknown>;
  const safeSlug =
    typeof candidate.slug === 'string'
      ? candidate.slug
          .toLowerCase()
          .replace(/[^a-z0-9-/]/g, '-')
          .replace(/^-+|-+$/g, '') || 'generated-page'
      : 'generated-page';

  const normalized = {
    id: typeof candidate.id === 'string' && candidate.id ? candidate.id : `page_${Date.now()}`,
    slug: safeSlug,
    seo: candidate.seo,
    cmsContext: {},
    currentVersion: 1,
    versions: [],
    updatedAt: new Date().toISOString(),
    root: normalizeNodeDefaults(candidate.root),
  };

  return PageDocumentSchema.parse(normalized);
}

function normalizeNodeDefaults(rawNode: unknown): unknown {
  if (!rawNode || typeof rawNode !== 'object') return rawNode;
  const node = rawNode as Record<string, unknown>;
  const type = node.type;
  const rawProps = (node.props && typeof node.props === 'object'
    ? node.props
    : {}) as Record<string, unknown>;
  const rawChildren = Array.isArray(node.children)
    ? node.children.map(normalizeNodeDefaults)
    : [];

  if (type === 'Section') {
    return {
      id: typeof node.id === 'string' && node.id ? node.id : `sec_${Math.random().toString(36).slice(2, 8)}`,
      type: 'Section',
      props: {
        label: typeof rawProps.label === 'string' && rawProps.label ? rawProps.label : 'Section',
        htmlTag:
          rawProps.htmlTag === 'header' ||
          rawProps.htmlTag === 'footer' ||
          rawProps.htmlTag === 'main' ||
          rawProps.htmlTag === 'article'
            ? rawProps.htmlTag
            : 'section',
      },
      styles: node.styles,
      children: rawChildren,
    };
  }

  if (type === 'Container') {
    return {
      id: typeof node.id === 'string' && node.id ? node.id : `cnt_${Math.random().toString(36).slice(2, 8)}`,
      type: 'Container',
      props: {
        label: typeof rawProps.label === 'string' && rawProps.label ? rawProps.label : 'Container',
        layoutMode: rawProps.layoutMode === 'grid' ? 'grid' : 'flex',
      },
      styles: node.styles,
      children: rawChildren,
    };
  }

  if (type === 'Text') {
    const allowedVariants = ['h1', 'h2', 'h3', 'p', 'span', 'eyebrow'];
    return {
      id: typeof node.id === 'string' && node.id ? node.id : `txt_${Math.random().toString(36).slice(2, 8)}`,
      type: 'Text',
      props: {
        content: typeof rawProps.content === 'string' ? rawProps.content : 'Text block',
        variant: allowedVariants.includes(String(rawProps.variant))
          ? rawProps.variant
          : 'p',
      },
      styles: node.styles,
    };
  }

  if (type === 'Image') {
    const src =
      typeof rawProps.src === 'string' && rawProps.src.startsWith('/src/assets/images/')
        ? rawProps.src
        : '/src/assets/images/hero_studio_canvas_1797516283425.jpg';
    return {
      id: typeof node.id === 'string' && node.id ? node.id : `img_${Math.random().toString(36).slice(2, 8)}`,
      type: 'Image',
      props: {
        src,
        alt: typeof rawProps.alt === 'string' ? rawProps.alt : 'Generated visual',
        objectFit: rawProps.objectFit === 'contain' ? 'contain' : 'cover',
        aspectRatio:
          rawProps.aspectRatio === '16/9' ||
          rawProps.aspectRatio === '4/3' ||
          rawProps.aspectRatio === '1/1'
            ? rawProps.aspectRatio
            : '16/9',
      },
      styles: node.styles,
    };
  }

  if (type === 'Button') {
    const allowedVariants = ['primary', 'secondary', 'outline', 'ghost'];
    return {
      id: typeof node.id === 'string' && node.id ? node.id : `btn_${Math.random().toString(36).slice(2, 8)}`,
      type: 'Button',
      props: {
        label: typeof rawProps.label === 'string' && rawProps.label ? rawProps.label : 'Get Started',
        href: typeof rawProps.href === 'string' && rawProps.href ? rawProps.href : '#',
        variant: allowedVariants.includes(String(rawProps.variant))
          ? rawProps.variant
          : 'primary',
        openInNewTab: Boolean(rawProps.openInNewTab),
      },
      styles: node.styles,
    };
  }

  // CustomComponent
  const allowedComponents = [
    'PricingCard',
    'FeatureMetric',
    'TestimonialCard',
    'PageNavbar',
  ];
  const componentName = allowedComponents.includes(String(rawProps.componentName))
    ? rawProps.componentName
    : 'FeatureMetric';
  const rawCompProps =
    rawProps.componentProps && typeof rawProps.componentProps === 'object'
      ? (rawProps.componentProps as Record<string, unknown>)
      : {};
  const cleanCompProps: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(rawCompProps)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      cleanCompProps[k] = v;
    }
  }

  return {
    id: typeof node.id === 'string' && node.id ? node.id : `cmp_${Math.random().toString(36).slice(2, 8)}`,
    type: 'CustomComponent',
    props: {
      componentName,
      componentProps: cleanCompProps,
    },
    styles: node.styles,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-page', async (req: Request, res: Response) => {
    const parsedBody = GenerateRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: parsedBody.error.issues[0]?.message ?? 'Invalid prompt payload.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in environment secrets. Add it in Settings > Secrets to enable AI page generation.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const systemInstruction = [
        'You are a Principal Frontend Architect generating structured PageDocument JSON ASTs for a visual web builder.',
        'Generate clean, realistic, responsive marketing or product pages using the exact node schema.',
        'Available node types: Section, Container, Text, Image, Button, CustomComponent.',
        'For Image nodes, ONLY use one of these local asset paths: "/src/assets/images/hero_studio_canvas_1797516283425.jpg" or "/src/assets/images/feature_workspace_preview_1797516284146.jpg".',
        'Available CustomComponent names and their componentProps keys:',
        '- PageNavbar: brand, links (comma-separated string), ctaLabel, ctaHref',
        '- FeatureMetric: value, label, detail',
        '- PricingCard: planName, audience, price, cadence, features (dot-separated with " · "), ctaLabel, highlighted (boolean)',
        '- TestimonialCard: quote, author, role',
        'Always include responsive tablet and mobile overrides (e.g. switching multi-column grids to "repeat(1, minmax(0, 1fr))" on mobile, scaling down h1 fontSize on mobile, and reducing padding on mobile).',
        'Keep IDs unique across all nodes (e.g. sec_hero, cnt_hero_grid, txt_h1, btn_primary).',
        'Use clean neutral colors (#ffffff, #f8fafc, #0f172a, #475569, #2563eb) and crisp spacing.',
      ].join(' ');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Build a complete responsive web page for: ${parsedBody.data.prompt}`,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: GeneratedPageResponseSchema,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model returned an empty response.' });
        return;
      }

      const rawJson = JSON.parse(rawText) as unknown;
      const validDocument = sanitizeGeneratedDocument(rawJson);
      res.json({ document: validDocument });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate page from prompt.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Forma studio server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
