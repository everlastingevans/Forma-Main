import test from 'node:test';
import assert from 'node:assert/strict';
import { PageDocumentSchema, type PageDocument } from '../types/document';
import {
  collectSubtreeIds,
  denormalizePageDocument,
  insertSubtreeIntoMap,
  isDescendantOrSelf,
  normalizePageDocument,
  resolveCmsValue,
  resolveResponsiveStyle,
  sanitizeUrl,
} from './tree';

const sampleDocument: PageDocument = {
  id: 'page_home',
  slug: 'home',
  seo: {
    title: 'Sample Home',
    description: 'Sample description',
  },
  cmsContext: {
    hero: {
      headline: 'CMS Bound Headline',
    },
  },
  currentVersion: 1,
  versions: [],
  updatedAt: '2026-12-17T00:00:00.000Z',
  root: {
    id: 'root_main',
    type: 'Section',
    props: { label: 'Page Root', htmlTag: 'main' },
    styles: {
      base: { display: 'flex', flexDirection: 'column', gap: '32px' },
    },
    children: [
      {
        id: 'sec_hero',
        type: 'Section',
        props: { label: 'Hero Section', htmlTag: 'section' },
        styles: {
          base: {
            display: 'flex',
            flexDirection: 'row',
            paddingTop: '64px',
            paddingBottom: '64px',
          },
          tablet: {
            paddingTop: '48px',
          },
          mobile: {
            flexDirection: 'column',
            paddingTop: '32px',
          },
        },
        children: [
          {
            id: 'txt_title',
            type: 'Text',
            props: {
              content: 'Static Fallback Headline',
              variant: 'h1',
              cmsBinding: {
                collection: 'hero',
                field: 'headline',
                fallback: 'Default Fallback',
              },
            },
            styles: {
              base: { fontSize: '48px', fontWeight: '700' },
              mobile: { fontSize: '32px' },
            },
          },
        ],
      },
    ],
  },
};

test('PageDocumentSchema validates strict recursive AST', () => {
  const parsed = PageDocumentSchema.safeParse(sampleDocument);
  assert.equal(parsed.success, true);

  const invalidSlug = PageDocumentSchema.safeParse({
    ...sampleDocument,
    slug: 'Invalid Slug With Spaces!',
  });
  assert.equal(invalidSlug.success, false);
});

test('normalizePageDocument and denormalizePageDocument round-trip losslessly', () => {
  const normalized = normalizePageDocument(sampleDocument);
  assert.equal(normalized.rootId, 'root_main');
  assert.equal(Object.keys(normalized.nodes).length, 3);
  assert.equal(normalized.nodes['txt_title']?.parentId, 'sec_hero');

  const roundTrip = denormalizePageDocument(
    normalized.rootId,
    normalized.nodes,
    normalized.meta
  );
  assert.deepEqual(roundTrip, sampleDocument);
});

test('resolveResponsiveStyle cascades base -> tablet -> mobile properly', () => {
  assert.equal(sampleDocument.root.type, 'Section');
  if (sampleDocument.root.type !== 'Section') return;
  const hero = sampleDocument.root.children[0];
  assert.ok(hero);
  const desktop = resolveResponsiveStyle(hero.styles, 'desktop');
  assert.equal(desktop.flexDirection, 'row');
  assert.equal(desktop.paddingTop, '64px');

  const tablet = resolveResponsiveStyle(hero.styles, 'tablet');
  assert.equal(tablet.flexDirection, 'row');
  assert.equal(tablet.paddingTop, '48px');

  const mobile = resolveResponsiveStyle(hero.styles, 'mobile');
  assert.equal(mobile.flexDirection, 'column');
  assert.equal(mobile.paddingTop, '32px');
});

test('isDescendantOrSelf prevents circular moves and collectSubtreeIds collects descendants', () => {
  const { nodes } = normalizePageDocument(sampleDocument);
  assert.equal(isDescendantOrSelf(nodes, 'root_main', 'sec_hero'), true);
  assert.equal(isDescendantOrSelf(nodes, 'sec_hero', 'txt_title'), true);
  assert.equal(isDescendantOrSelf(nodes, 'txt_title', 'sec_hero'), false);

  const subtree = collectSubtreeIds(nodes, 'sec_hero');
  assert.deepEqual(subtree.sort(), ['sec_hero', 'txt_title']);
});

test('insertSubtreeIntoMap adds new node at requested index', () => {
  const { nodes } = normalizePageDocument(sampleDocument);
  const updated = insertSubtreeIntoMap(
    nodes,
    'sec_hero',
    {
      id: 'btn_cta',
      type: 'Button',
      props: { label: 'Get Started', href: '/start', variant: 'primary', openInNewTab: false },
      styles: { base: { paddingTop: '10px' } },
    },
    0
  );
  const secHero = updated['sec_hero'];
  assert.ok(secHero && secHero.type === 'Section');
  assert.deepEqual(secHero.children, ['btn_cta', 'txt_title']);
  assert.equal(updated['btn_cta']?.parentId, 'sec_hero');
});

test('resolveCmsValue resolves dynamic context and sanitizeUrl blocks unsafe schemes', () => {
  const bound = resolveCmsValue(
    'Fallback',
    { collection: 'hero', field: 'headline' },
    sampleDocument.cmsContext
  );
  assert.equal(bound, 'CMS Bound Headline');

  const unbound = resolveCmsValue(
    'Static',
    { collection: 'hero', field: 'missing', fallback: 'Custom Fallback' },
    sampleDocument.cmsContext
  );
  assert.equal(unbound, 'Custom Fallback');

  assert.equal(sanitizeUrl('https://example.com/docs'), 'https://example.com/docs');
  assert.equal(sanitizeUrl('/pricing'), '/pricing');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '#');
});
