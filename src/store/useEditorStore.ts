import { create } from 'zustand';
import {
  isContainerNode,
  PageDocumentSchema,
  type Breakpoint,
  type CmsContext,
  type EditorMode,
  type EditorNode,
  type NodeMap,
  type NodePropsUnion,
  type PageDocument,
  type PageMeta,
  type PageNode,
  type PageSeo,
  type StyleObject,
} from '../types/document';
import {
  cloneSubtreeWithFreshIds,
  collectSubtreeIds,
  denormalizeNode,
  denormalizePageDocument,
  insertSubtreeIntoMap,
  isDescendantOrSelf,
  normalizePageDocument,
} from '../utils/tree';
import { SEED_PAGE_DOCUMENT } from '../data/seedDocument';

const STORAGE_KEY = 'forma_page_builder_doc_v1';
const MAX_HISTORY = 50;

export interface HistorySnapshot {
  rootId: string;
  nodes: NodeMap;
  meta: PageMeta;
  selectedNodeId: string | null;
}

export interface EditorState {
  rootId: string;
  nodes: NodeMap;
  meta: PageMeta;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  viewport: Breakpoint;
  mode: EditorMode;
  past: HistorySnapshot[];
  future: HistorySnapshot[];

  // UI & selection actions
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  setViewport: (viewport: Breakpoint) => void;
  setMode: (mode: EditorMode) => void;

  // Document mutation actions (recorded in Undo/Redo history)
  updateNodeProps: (nodeId: string, partialProps: Partial<NodePropsUnion>) => void;
  updateNodeStyle: (
    nodeId: string,
    breakpoint: 'base' | 'tablet' | 'mobile',
    partialStyle: Partial<StyleObject>
  ) => void;
  clearNodeStyleKey: (
    nodeId: string,
    breakpoint: 'base' | 'tablet' | 'mobile',
    styleKey: keyof StyleObject
  ) => void;
  insertNode: (parentId: string, newNode: PageNode, index?: number) => void;
  moveNode: (nodeId: string, targetParentId: string, targetIndex: number) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;

  // Page metadata, CMS context & versioning
  updatePageMeta: (partial: {
    slug?: string;
    seo?: Partial<PageSeo>;
    cmsContext?: CmsContext;
  }) => void;
  saveVersion: (label: string) => void;
  restoreVersion: (versionNumber: number) => void;
  hydrateDocument: (doc: PageDocument) => void;
  resetToSeed: () => void;

  // History actions
  undo: () => void;
  redo: () => void;
}

function loadInitialDocument(): PageDocument {
  if (typeof window === 'undefined') {
    return SEED_PAGE_DOCUMENT;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_PAGE_DOCUMENT;
    const parsed = PageDocumentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : SEED_PAGE_DOCUMENT;
  } catch {
    return SEED_PAGE_DOCUMENT;
  }
}

function persistDocument(rootId: string, nodes: NodeMap, meta: PageMeta): void {
  if (typeof window === 'undefined') return;
  try {
    const doc = denormalizePageDocument(rootId, nodes, meta);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function takeSnapshot(state: EditorState): HistorySnapshot {
  return {
    rootId: state.rootId,
    nodes: state.nodes,
    meta: state.meta,
    selectedNodeId: state.selectedNodeId,
  };
}

function pushPast(past: HistorySnapshot[], snapshot: HistorySnapshot): HistorySnapshot[] {
  const next = [...past, snapshot];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

function mergeNodeProps(node: EditorNode, partial: Partial<NodePropsUnion>): EditorNode {
  switch (node.type) {
    case 'Section':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
    case 'Container':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
    case 'Text':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
    case 'Image':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
    case 'Button':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
    case 'CustomComponent':
      return {
        ...node,
        props: { ...node.props, ...(partial as Partial<typeof node.props>) },
      };
  }
}

const initialNormalized = normalizePageDocument(loadInitialDocument());

export const useEditorStore = create<EditorState>((set, get) => ({
  rootId: initialNormalized.rootId,
  nodes: initialNormalized.nodes,
  meta: initialNormalized.meta,
  selectedNodeId: 'sec_hero',
  hoveredNodeId: null,
  viewport: 'desktop',
  mode: 'edit',
  past: [],
  future: [],

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  hoverNode: (nodeId) => set({ hoveredNodeId: nodeId }),

  setViewport: (viewport) => set({ viewport }),

  setMode: (mode) =>
    set((state) => ({
      mode,
      hoveredNodeId: mode === 'preview' ? null : state.hoveredNodeId,
    })),

  updateNodeProps: (nodeId, partialProps) => {
    const state = get();
    const target = state.nodes[nodeId];
    if (!target) return;

    const snapshot = takeSnapshot(state);
    const updatedNode = mergeNodeProps(target, partialProps);
    const nextNodes: NodeMap = { ...state.nodes, [nodeId]: updatedNode };
    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };

    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  updateNodeStyle: (nodeId, breakpoint, partialStyle) => {
    const state = get();
    const target = state.nodes[nodeId];
    if (!target) return;

    const snapshot = takeSnapshot(state);
    const currentBreakpointStyle = target.styles[breakpoint] ?? {};
    const nextStyles = {
      ...target.styles,
      [breakpoint]: {
        ...currentBreakpointStyle,
        ...partialStyle,
      },
    };
    const nextNodes: NodeMap = {
      ...state.nodes,
      [nodeId]: { ...target, styles: nextStyles },
    };
    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };

    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  clearNodeStyleKey: (nodeId, breakpoint, styleKey) => {
    const state = get();
    const target = state.nodes[nodeId];
    if (!target) return;
    const currentBreakpointStyle = target.styles[breakpoint];
    if (!currentBreakpointStyle || !(styleKey in currentBreakpointStyle)) return;

    const snapshot = takeSnapshot(state);
    const nextBreakpointStyle: StyleObject = { ...currentBreakpointStyle };
    delete nextBreakpointStyle[styleKey];

    const nextStyles = {
      ...target.styles,
      [breakpoint]: nextBreakpointStyle,
    };

    const nextNodes: NodeMap = {
      ...state.nodes,
      [nodeId]: { ...target, styles: nextStyles },
    };
    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };

    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  insertNode: (parentId, newNode, index) => {
    const state = get();
    const parent = state.nodes[parentId];
    if (!parent || !isContainerNode(parent)) return;

    const snapshot = takeSnapshot(state);
    const nextNodes = insertSubtreeIntoMap(state.nodes, parentId, newNode, index);
    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };

    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      selectedNodeId: newNode.id,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  moveNode: (nodeId, targetParentId, targetIndex) => {
    const state = get();
    if (nodeId === state.rootId) return;

    const node = state.nodes[nodeId];
    const targetParent = state.nodes[targetParentId];
    if (!node || !targetParent || !isContainerNode(targetParent)) return;
    if (!node.parentId) return;

    // Prevent circular parent-child loops
    if (isDescendantOrSelf(state.nodes, nodeId, targetParentId)) return;

    const oldParent = state.nodes[node.parentId];
    if (!oldParent || !isContainerNode(oldParent)) return;

    const snapshot = takeSnapshot(state);
    const nextNodes: NodeMap = { ...state.nodes };

    const oldIndex = oldParent.children.indexOf(nodeId);
    if (oldIndex === -1) return;

    if (oldParent.id === targetParentId) {
      const reordered = [...oldParent.children];
      reordered.splice(oldIndex, 1);
      const clampedIndex = Math.max(0, Math.min(targetIndex, reordered.length));
      if (clampedIndex === oldIndex) return;
      reordered.splice(clampedIndex, 0, nodeId);
      nextNodes[oldParent.id] = { ...oldParent, children: reordered };
    } else {
      const nextOldChildren = oldParent.children.filter((id) => id !== nodeId);
      const nextTargetChildren = [...targetParent.children];
      const clampedIndex = Math.max(0, Math.min(targetIndex, nextTargetChildren.length));
      nextTargetChildren.splice(clampedIndex, 0, nodeId);

      nextNodes[oldParent.id] = { ...oldParent, children: nextOldChildren };
      nextNodes[targetParentId] = { ...targetParent, children: nextTargetChildren };
      nextNodes[nodeId] = { ...node, parentId: targetParentId };
    }

    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };
    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  deleteNode: (nodeId) => {
    const state = get();
    if (nodeId === state.rootId) return;

    const node = state.nodes[nodeId];
    if (!node || !node.parentId) return;
    const parent = state.nodes[node.parentId];
    if (!parent || !isContainerNode(parent)) return;

    const snapshot = takeSnapshot(state);
    const idsToDelete = collectSubtreeIds(state.nodes, nodeId);
    const nextNodes: NodeMap = { ...state.nodes };

    for (const id of idsToDelete) {
      delete nextNodes[id];
    }

    nextNodes[parent.id] = {
      ...parent,
      children: parent.children.filter((childId) => childId !== nodeId),
    };

    const nextSelected =
      state.selectedNodeId && idsToDelete.includes(state.selectedNodeId)
        ? parent.id
        : state.selectedNodeId;

    const nextMeta: PageMeta = { ...state.meta, updatedAt: new Date().toISOString() };
    persistDocument(state.rootId, nextNodes, nextMeta);
    set({
      nodes: nextNodes,
      meta: nextMeta,
      selectedNodeId: nextSelected,
      hoveredNodeId:
        state.hoveredNodeId && idsToDelete.includes(state.hoveredNodeId)
          ? null
          : state.hoveredNodeId,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  duplicateNode: (nodeId) => {
    const state = get();
    if (nodeId === state.rootId) return;
    const node = state.nodes[nodeId];
    if (!node || !node.parentId) return;
    const parent = state.nodes[node.parentId];
    if (!parent || !isContainerNode(parent)) return;

    const index = parent.children.indexOf(nodeId);
    const subtree = denormalizeNode(nodeId, state.nodes);
    const cloned = cloneSubtreeWithFreshIds(subtree);
    get().insertNode(parent.id, cloned, index + 1);
  },

  updatePageMeta: (partial) => {
    const state = get();
    const snapshot = takeSnapshot(state);
    const nextMeta: PageMeta = {
      ...state.meta,
      slug: partial.slug ?? state.meta.slug,
      seo: partial.seo ? { ...state.meta.seo, ...partial.seo } : state.meta.seo,
      cmsContext: partial.cmsContext ?? state.meta.cmsContext,
      updatedAt: new Date().toISOString(),
    };
    persistDocument(state.rootId, state.nodes, nextMeta);
    set({
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  saveVersion: (label) => {
    const state = get();
    const snapshot = takeSnapshot(state);
    const nextVersionNumber = state.meta.currentVersion + 1;
    const currentRoot = denormalizeNode(state.rootId, state.nodes);
    const versionEntry = {
      version: nextVersionNumber,
      label: label.trim() || `Snapshot v${nextVersionNumber}`,
      createdAt: new Date().toISOString(),
      root: currentRoot,
    };
    const nextMeta: PageMeta = {
      ...state.meta,
      currentVersion: nextVersionNumber,
      versions: [versionEntry, ...state.meta.versions],
      updatedAt: new Date().toISOString(),
    };
    persistDocument(state.rootId, state.nodes, nextMeta);
    set({
      meta: nextMeta,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  restoreVersion: (versionNumber) => {
    const state = get();
    const found = state.meta.versions.find((v) => v.version === versionNumber);
    if (!found) return;

    const snapshot = takeSnapshot(state);
    const nextDoc: PageDocument = {
      ...state.meta,
      root: found.root,
      updatedAt: new Date().toISOString(),
    };
    const normalized = normalizePageDocument(nextDoc);
    persistDocument(normalized.rootId, normalized.nodes, normalized.meta);
    set({
      rootId: normalized.rootId,
      nodes: normalized.nodes,
      meta: normalized.meta,
      selectedNodeId: normalized.rootId,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  hydrateDocument: (doc) => {
    const state = get();
    const snapshot = takeSnapshot(state);
    const normalized = normalizePageDocument(doc);
    persistDocument(normalized.rootId, normalized.nodes, normalized.meta);
    const firstChild =
      normalized.nodes[normalized.rootId]?.type === 'Section'
        ? (normalized.nodes[normalized.rootId] as Extract<EditorNode, { type: 'Section' }>)
            .children[0] ?? normalized.rootId
        : normalized.rootId;

    set({
      rootId: normalized.rootId,
      nodes: normalized.nodes,
      meta: normalized.meta,
      selectedNodeId: firstChild,
      hoveredNodeId: null,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  resetToSeed: () => {
    const state = get();
    const snapshot = takeSnapshot(state);
    const normalized = normalizePageDocument(SEED_PAGE_DOCUMENT);
    persistDocument(normalized.rootId, normalized.nodes, normalized.meta);
    set({
      rootId: normalized.rootId,
      nodes: normalized.nodes,
      meta: normalized.meta,
      selectedNodeId: 'sec_hero',
      hoveredNodeId: null,
      past: pushPast(state.past, snapshot),
      future: [],
    });
  },

  undo: () => {
    const state = get();
    if (state.past.length === 0) return;

    const previous = state.past[state.past.length - 1];
    if (!previous) return;
    const currentSnapshot = takeSnapshot(state);
    const nextPast = state.past.slice(0, state.past.length - 1);

    persistDocument(previous.rootId, previous.nodes, previous.meta);
    set({
      rootId: previous.rootId,
      nodes: previous.nodes,
      meta: previous.meta,
      selectedNodeId: previous.selectedNodeId,
      past: nextPast,
      future: [currentSnapshot, ...state.future],
    });
  },

  redo: () => {
    const state = get();
    if (state.future.length === 0) return;

    const next = state.future[0];
    if (!next) return;
    const currentSnapshot = takeSnapshot(state);
    const nextFuture = state.future.slice(1);

    persistDocument(next.rootId, next.nodes, next.meta);
    set({
      rootId: next.rootId,
      nodes: next.nodes,
      meta: next.meta,
      selectedNodeId: next.selectedNodeId,
      past: pushPast(state.past, currentSnapshot),
      future: nextFuture,
    });
  },
}));
