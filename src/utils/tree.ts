import type { CSSProperties } from 'react';
import {
  isContainerNode,
  type Breakpoint,
  type CmsBinding,
  type CmsContext,
  type EditorNode,
  type NodeMap,
  type PageDocument,
  type PageMeta,
  type PageNode,
  type ResponsiveStyles,
  type StyleObject,
} from '../types/document';

export interface NormalizedTree {
  rootId: string;
  nodes: NodeMap;
  meta: PageMeta;
}

/**
 * Flattens a recursive PageDocument AST into an O(1) normalized node map.
 */
export function normalizePageDocument(doc: PageDocument): NormalizedTree {
  const nodes: NodeMap = {};

  function visit(node: PageNode, parentId: string | null): void {
    switch (node.type) {
      case 'Section': {
        const childIds = node.children.map((child) => child.id);
        nodes[node.id] = {
          id: node.id,
          type: 'Section',
          parentId,
          props: node.props,
          styles: node.styles,
          children: childIds,
        };
        for (const child of node.children) {
          visit(child, node.id);
        }
        break;
      }
      case 'Container': {
        const childIds = node.children.map((child) => child.id);
        nodes[node.id] = {
          id: node.id,
          type: 'Container',
          parentId,
          props: node.props,
          styles: node.styles,
          children: childIds,
        };
        for (const child of node.children) {
          visit(child, node.id);
        }
        break;
      }
      case 'Text':
        nodes[node.id] = {
          id: node.id,
          type: 'Text',
          parentId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'Image':
        nodes[node.id] = {
          id: node.id,
          type: 'Image',
          parentId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'Button':
        nodes[node.id] = {
          id: node.id,
          type: 'Button',
          parentId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'CustomComponent':
        nodes[node.id] = {
          id: node.id,
          type: 'CustomComponent',
          parentId,
          props: node.props,
          styles: node.styles,
        };
        break;
    }
  }

  visit(doc.root, null);

  const meta: PageMeta = {
    id: doc.id,
    slug: doc.slug,
    seo: doc.seo,
    cmsContext: doc.cmsContext,
    currentVersion: doc.currentVersion,
    versions: doc.versions,
    updatedAt: doc.updatedAt,
  };

  return {
    rootId: doc.root.id,
    nodes,
    meta,
  };
}

/**
 * Reconstructs a nested recursive PageNode tree from a normalized NodeMap.
 */
export function denormalizeNode(rootId: string, nodes: NodeMap): PageNode {
  const node = nodes[rootId];
  if (!node) {
    throw new Error(`Node "${rootId}" does not exist in normalized map`);
  }

  switch (node.type) {
    case 'Section':
      return {
        id: node.id,
        type: 'Section',
        props: node.props,
        styles: node.styles,
        children: node.children.map((childId) => denormalizeNode(childId, nodes)),
      };
    case 'Container':
      return {
        id: node.id,
        type: 'Container',
        props: node.props,
        styles: node.styles,
        children: node.children.map((childId) => denormalizeNode(childId, nodes)),
      };
    case 'Text':
      return {
        id: node.id,
        type: 'Text',
        props: node.props,
        styles: node.styles,
      };
    case 'Image':
      return {
        id: node.id,
        type: 'Image',
        props: node.props,
        styles: node.styles,
      };
    case 'Button':
      return {
        id: node.id,
        type: 'Button',
        props: node.props,
        styles: node.styles,
      };
    case 'CustomComponent':
      return {
        id: node.id,
        type: 'CustomComponent',
        props: node.props,
        styles: node.styles,
      };
  }
}

export function denormalizePageDocument(
  rootId: string,
  nodes: NodeMap,
  meta: PageMeta
): PageDocument {
  return {
    ...meta,
    root: denormalizeNode(rootId, nodes),
  };
}

/**
 * Resolves cascading responsive styles:
 * desktop -> base
 * tablet -> base + tablet overrides
 * mobile -> base + tablet overrides + mobile overrides
 */
export function resolveResponsiveStyle(
  styles: ResponsiveStyles,
  breakpoint: Breakpoint
): StyleObject {
  if (breakpoint === 'desktop') {
    return { ...styles.base };
  }
  if (breakpoint === 'tablet') {
    return { ...styles.base, ...(styles.tablet ?? {}) };
  }
  return {
    ...styles.base,
    ...(styles.tablet ?? {}),
    ...(styles.mobile ?? {}),
  };
}

const SHADOW_MAP: Record<'none' | 'sm' | 'md' | 'lg', string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(15 23 42 / 0.05)',
  md: '0 4px 12px -2px rgb(15 23 42 / 0.08)',
  lg: '0 12px 28px -6px rgb(15 23 42 / 0.12)',
};

const FONT_MAP: Record<'display' | 'body' | 'mono', string> = {
  display: 'var(--font-display)',
  body: 'var(--font-body)',
  mono: 'var(--font-mono)',
};

/**
 * Converts a resolved StyleObject into clean React CSSProperties.
 */
export function styleObjectToCss(style: StyleObject): CSSProperties {
  const css: CSSProperties = {};

  if (style.display) css.display = style.display;
  if (style.flexDirection) css.flexDirection = style.flexDirection;
  if (style.flexWrap) css.flexWrap = style.flexWrap;
  if (style.justifyContent) css.justifyContent = style.justifyContent;
  if (style.alignItems) css.alignItems = style.alignItems;
  if (style.gridColumns) css.gridTemplateColumns = style.gridColumns;
  if (style.gap) css.gap = style.gap;
  if (style.width) css.width = style.width;
  if (style.maxWidth) css.maxWidth = style.maxWidth;
  if (style.minHeight) css.minHeight = style.minHeight;
  if (style.paddingTop) css.paddingTop = style.paddingTop;
  if (style.paddingRight) css.paddingRight = style.paddingRight;
  if (style.paddingBottom) css.paddingBottom = style.paddingBottom;
  if (style.paddingLeft) css.paddingLeft = style.paddingLeft;
  if (style.marginTop) css.marginTop = style.marginTop;
  if (style.marginBottom) css.marginBottom = style.marginBottom;
  if (style.fontFamily) css.fontFamily = FONT_MAP[style.fontFamily];
  if (style.fontSize) css.fontSize = style.fontSize;
  if (style.fontWeight) css.fontWeight = Number(style.fontWeight);
  if (style.lineHeight) css.lineHeight = style.lineHeight;
  if (style.letterSpacing) css.letterSpacing = style.letterSpacing;
  if (style.textAlign) css.textAlign = style.textAlign;
  if (style.color) css.color = style.color;
  if (style.backgroundColor) css.backgroundColor = style.backgroundColor;
  if (style.borderRadius) css.borderRadius = style.borderRadius;
  if (style.borderWidth) {
    css.borderWidth = style.borderWidth;
    css.borderStyle = 'solid';
  }
  if (style.borderColor) css.borderColor = style.borderColor;
  if (style.boxShadow) css.boxShadow = SHADOW_MAP[style.boxShadow];

  return css;
}

/**
 * Checks whether candidateAncestorId is an ancestor of nodeId (or equal to it)
 * to prevent circular parent-child loops during moveNode.
 */
export function isDescendantOrSelf(
  nodes: NodeMap,
  candidateAncestorId: string,
  targetParentId: string
): boolean {
  let cursor: string | null = targetParentId;
  const visited = new Set<string>();
  while (cursor) {
    if (cursor === candidateAncestorId) {
      return true;
    }
    if (visited.has(cursor)) {
      return true;
    }
    visited.add(cursor);
    const parentNode: EditorNode | undefined = nodes[cursor];
    cursor = parentNode ? parentNode.parentId : null;
  }
  return false;
}

/**
 * Collects a node ID and all descendant IDs in pre-order for clean deletion.
 */
export function collectSubtreeIds(nodes: NodeMap, nodeId: string): string[] {
  const result: string[] = [];
  const stack: string[] = [nodeId];
  while (stack.length > 0) {
    const currentId = stack.pop();
    if (!currentId) continue;
    const node = nodes[currentId];
    if (!node) continue;
    result.push(currentId);
    if (isContainerNode(node)) {
      for (const childId of node.children) {
        stack.push(childId);
      }
    }
  }
  return result;
}

/**
 * Inserts a PageNode (which may itself contain nested children) into a normalized NodeMap.
 */
export function insertSubtreeIntoMap(
  nodes: NodeMap,
  parentId: string,
  newNode: PageNode,
  index?: number
): NodeMap {
  const parent = nodes[parentId];
  if (!parent || !isContainerNode(parent)) {
    return nodes;
  }

  const nextNodes: NodeMap = { ...nodes };

  function addRecursive(node: PageNode, pId: string): void {
    switch (node.type) {
      case 'Section':
        nextNodes[node.id] = {
          id: node.id,
          type: 'Section',
          parentId: pId,
          props: node.props,
          styles: node.styles,
          children: node.children.map((c) => c.id),
        };
        node.children.forEach((c) => addRecursive(c, node.id));
        break;
      case 'Container':
        nextNodes[node.id] = {
          id: node.id,
          type: 'Container',
          parentId: pId,
          props: node.props,
          styles: node.styles,
          children: node.children.map((c) => c.id),
        };
        node.children.forEach((c) => addRecursive(c, node.id));
        break;
      case 'Text':
        nextNodes[node.id] = {
          id: node.id,
          type: 'Text',
          parentId: pId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'Image':
        nextNodes[node.id] = {
          id: node.id,
          type: 'Image',
          parentId: pId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'Button':
        nextNodes[node.id] = {
          id: node.id,
          type: 'Button',
          parentId: pId,
          props: node.props,
          styles: node.styles,
        };
        break;
      case 'CustomComponent':
        nextNodes[node.id] = {
          id: node.id,
          type: 'CustomComponent',
          parentId: pId,
          props: node.props,
          styles: node.styles,
        };
        break;
    }
  }

  addRecursive(newNode, parentId);

  const updatedChildren = [...parent.children];
  const targetIndex =
    index !== undefined && index >= 0 && index <= updatedChildren.length
      ? index
      : updatedChildren.length;
  updatedChildren.splice(targetIndex, 0, newNode.id);

  nextNodes[parentId] = {
    ...parent,
    children: updatedChildren,
  };

  return nextNodes;
}

/**
 * Resolves a CMS binding against the page's cmsContext, falling back gracefully.
 */
export function resolveCmsValue(
  staticValue: string,
  binding: CmsBinding | undefined,
  cmsContext: CmsContext
): string {
  if (!binding) {
    return staticValue;
  }
  const collectionData = cmsContext[binding.collection];
  const boundValue = collectionData?.[binding.field];
  if (typeof boundValue === 'string' && boundValue.length > 0) {
    return boundValue;
  }
  return binding.fallback ?? staticValue;
}

/**
 * Sanitizes URLs for safe href/src rendering (blocks javascript: / data: / vbscript:).
 */
export function sanitizeUrl(url: string, allowRelative = true): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('#'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return '#';
  } catch {
    return '#';
  }
}

/**
 * Generates a compact collision-resistant node ID.
 */
export function createNodeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix.toLowerCase()}_${Date.now().toString(36)}_${rand}`;
}

/**
 * Clones a PageNode subtree with fresh unique IDs so duplicated nodes never collide.
 */
export function cloneSubtreeWithFreshIds(node: PageNode): PageNode {
  const freshId = createNodeId(node.type);
  switch (node.type) {
    case 'Section':
      return {
        ...node,
        id: freshId,
        props: { ...node.props, label: `${node.props.label} Copy` },
        styles: structuredClone(node.styles),
        children: node.children.map(cloneSubtreeWithFreshIds),
      };
    case 'Container':
      return {
        ...node,
        id: freshId,
        props: { ...node.props, label: `${node.props.label} Copy` },
        styles: structuredClone(node.styles),
        children: node.children.map(cloneSubtreeWithFreshIds),
      };
    default:
      return {
        ...node,
        id: freshId,
        props: structuredClone(node.props),
        styles: structuredClone(node.styles),
      } as PageNode;
  }
}

export function getDisplayName(node: EditorNode): string {
  switch (node.type) {
    case 'Section':
      return node.props.label;
    case 'Container':
      return node.props.label;
    case 'Text':
      return node.props.content.slice(0, 26) || 'Text';
    case 'Image':
      return node.props.alt || 'Image';
    case 'Button':
      return node.props.label || 'Button';
    case 'CustomComponent':
      return node.props.componentName;
  }
}
