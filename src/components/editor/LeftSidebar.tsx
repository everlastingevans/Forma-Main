import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Layers,
  PlusSquare,
  FileText,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Box,
  LayoutTemplate,
  Type,
  Image as ImageIcon,
  MousePointerClick,
  Puzzle,
  History,
} from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';
import {
  isContainerNode,
  type CustomComponentName,
  type EditorNode,
  type PageNode,
} from '../../types/document';
import { createNodeId, getDisplayName } from '../../utils/tree';
import {
  ComponentRegistry,
  createDefaultCustomComponentProps,
} from '../renderer/ComponentRegistry';

type SidebarTab = 'layers' | 'insert' | 'page';

function NodeTypeIcon({ type }: { type: EditorNode['type'] }) {
  switch (type) {
    case 'Section':
      return <LayoutTemplate className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    case 'Container':
      return <Box className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    case 'Text':
      return <Type className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    case 'Image':
      return <ImageIcon className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    case 'Button':
      return <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    case 'CustomComponent':
      return <Puzzle className="h-3.5 w-3.5 shrink-0 text-blue-600" />;
  }
}

interface LayerTreeItemProps {
  nodeId: string;
  depth: number;
  draggedId: string | null;
  onDragStartNode: (id: string) => void;
  onDragEndNode: () => void;
}

function LayerTreeItem({
  nodeId,
  depth,
  draggedId,
  onDragStartNode,
  onDragEndNode,
}: LayerTreeItemProps) {
  const node = useEditorStore((s) => s.nodes[nodeId]);
  const rootId = useEditorStore((s) => s.rootId);
  const parent = useEditorStore((s) =>
    s.nodes[nodeId]?.parentId ? s.nodes[s.nodes[nodeId]!.parentId!] : undefined
  );
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const selectNode = useEditorStore((s) => s.selectNode);
  const hoverNode = useEditorStore((s) => s.hoverNode);
  const moveNode = useEditorStore((s) => s.moveNode);
  const deleteNode = useEditorStore((s) => s.deleteNode);
  const duplicateNode = useEditorStore((s) => s.duplicateNode);

  const [expanded, setExpanded] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);

  if (!node) return null;

  const isRoot = nodeId === rootId;
  const isSelected = selectedNodeId === nodeId;
  const hasChildren = isContainerNode(node) && node.children.length > 0;
  const displayName = getDisplayName(node);

  const siblingList = parent && isContainerNode(parent) ? parent.children : [];
  const indexInParent = siblingList.indexOf(nodeId);
  const canMoveUp = !isRoot && indexInParent > 0;
  const canMoveDown =
    !isRoot && indexInParent !== -1 && indexInParent < siblingList.length - 1;

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (!draggedId || draggedId === nodeId || !node) return;

    if (isContainerNode(node)) {
      moveNode(draggedId, node.id, node.children.length);
    } else if (node.parentId && parent && isContainerNode(parent)) {
      const targetIdx = parent.children.indexOf(node.id);
      moveNode(draggedId, node.parentId, Math.max(0, targetIdx));
    }
  }

  return (
    <div role="treeitem" aria-expanded={isContainerNode(node) ? expanded : undefined}>
      <div
        draggable={!isRoot}
        onDragStart={(e) => {
          if (isRoot) return;
          e.stopPropagation();
          onDragStartNode(node.id);
        }}
        onDragEnd={() => {
          setIsDragOver(false);
          onDragEndNode();
        }}
        onDragOver={(e) => {
          if (!draggedId || draggedId === node.id) return;
          e.preventDefault();
          e.stopPropagation();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onMouseEnter={() => hoverNode(node.id)}
        onMouseLeave={() => hoverNode(null)}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        className={`group flex h-8 items-center justify-between gap-1 pr-2 text-xs transition-colors ${
          isSelected
            ? 'bg-blue-50 text-blue-900 font-medium'
            : 'text-slate-700 hover:bg-slate-100'
        } ${isDragOver ? 'ring-1 ring-inset ring-blue-500 bg-blue-50/70' : ''}`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {isContainerNode(node) ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? `Collapse ${displayName}` : `Expand ${displayName}`}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
            >
              {hasChildren ? (
                expanded ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )
              ) : (
                <span className="h-1 w-1 rounded-full bg-slate-300" />
              )}
            </button>
          ) : (
            <span className="w-5 shrink-0" />
          )}

          <button
            type="button"
            onClick={() => selectNode(node.id)}
            aria-current={isSelected ? 'true' : undefined}
            className="flex min-w-0 flex-1 items-center gap-1.5 py-1 text-left focus-visible:outline-none"
          >
            <NodeTypeIcon type={node.type} />
            <span className="truncate">{displayName}</span>
          </button>
        </div>

        {!isRoot && (
          <div
            className={`flex items-center gap-0.5 shrink-0 ${
              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            } focus-within:opacity-100 transition-opacity`}
          >
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={() => {
                if (parent && canMoveUp) {
                  moveNode(node.id, parent.id, indexInParent - 1);
                }
              }}
              aria-label={`Move ${displayName} up`}
              title="Move up"
              className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:opacity-25"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={() => {
                if (parent && canMoveDown) {
                  moveNode(node.id, parent.id, indexInParent + 1);
                }
              }}
              aria-label={`Move ${displayName} down`}
              title="Move down"
              className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 disabled:opacity-25"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => duplicateNode(node.id)}
              aria-label={`Duplicate ${displayName}`}
              title="Duplicate"
              className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => deleteNode(node.id)}
              aria-label={`Delete ${displayName}`}
              title="Delete"
              className="rounded p-1 text-slate-500 hover:bg-red-100 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {isContainerNode(node) && expanded && (
        <div role="group">
          {node.children.map((childId) => (
            <LayerTreeItem
              key={childId}
              nodeId={childId}
              depth={depth + 1}
              draggedId={draggedId}
              onDragStartNode={onDragStartNode}
              onDragEndNode={onDragEndNode}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function LeftSidebar() {
  const [activeTab, setActiveTab] = useState<SidebarTab>('layers');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [snapshotLabel, setSnapshotLabel] = useState('');

  const rootId = useEditorStore((s) => s.rootId);
  const nodes = useEditorStore((s) => s.nodes);
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const meta = useEditorStore((s) => s.meta);

  const insertNode = useEditorStore((s) => s.insertNode);
  const updatePageMeta = useEditorStore((s) => s.updatePageMeta);
  const saveVersion = useEditorStore((s) => s.saveVersion);
  const restoreVersion = useEditorStore((s) => s.restoreVersion);

  function resolveInsertionParent(forSection: boolean): string {
    if (forSection) return rootId;
    if (selectedNodeId) {
      const selected = nodes[selectedNodeId];
      if (selected && isContainerNode(selected)) {
        return selected.id;
      }
      if (selected?.parentId && nodes[selected.parentId]) {
        return selected.parentId;
      }
    }
    return rootId;
  }

  function handleInsertPrimitive(kind: 'section' | 'flex' | 'grid' | 'heading' | 'text' | 'image' | 'button') {
    const parentId = resolveInsertionParent(kind === 'section');

    let newNode: PageNode;
    switch (kind) {
      case 'section':
        newNode = {
          id: createNodeId('sec'),
          type: 'Section',
          props: { label: 'New Section', htmlTag: 'section' },
          styles: {
            base: {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '24px',
              paddingTop: '56px',
              paddingBottom: '56px',
              paddingLeft: '48px',
              paddingRight: '48px',
              backgroundColor: '#ffffff',
            },
            mobile: {
              paddingTop: '36px',
              paddingBottom: '36px',
              paddingLeft: '20px',
              paddingRight: '20px',
            },
          },
          children: [
            {
              id: createNodeId('txt'),
              type: 'Text',
              props: { content: 'New Section Heading', variant: 'h2' },
              styles: {
                base: {
                  fontFamily: 'display',
                  fontSize: '30px',
                  fontWeight: '700',
                  color: '#0f172a',
                },
              },
            },
          ],
        };
        break;
      case 'flex':
        newNode = {
          id: createNodeId('cnt'),
          type: 'Container',
          props: { label: 'Flex Container', layoutMode: 'flex' },
          styles: {
            base: {
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: '16px',
              width: '100%',
              paddingTop: '16px',
              paddingBottom: '16px',
            },
          },
          children: [],
        };
        break;
      case 'grid':
        newNode = {
          id: createNodeId('cnt'),
          type: 'Container',
          props: { label: 'Grid Container', layoutMode: 'grid' },
          styles: {
            base: {
              display: 'grid',
              gridColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '24px',
              width: '100%',
              maxWidth: '1120px',
            },
            mobile: {
              gridColumns: 'repeat(1, minmax(0, 1fr))',
            },
          },
          children: [],
        };
        break;
      case 'heading':
        newNode = {
          id: createNodeId('txt'),
          type: 'Text',
          props: { content: 'Section Headline', variant: 'h2' },
          styles: {
            base: {
              fontFamily: 'display',
              fontSize: '32px',
              fontWeight: '700',
              lineHeight: '1.2',
              color: '#0f172a',
            },
          },
        };
        break;
      case 'text':
        newNode = {
          id: createNodeId('txt'),
          type: 'Text',
          props: {
            content: 'Edit this paragraph in the inspector or double-click directly on the canvas.',
            variant: 'p',
          },
          styles: {
            base: {
              fontFamily: 'body',
              fontSize: '16px',
              lineHeight: '1.6',
              color: '#475569',
            },
          },
        };
        break;
      case 'image':
        newNode = {
          id: createNodeId('img'),
          type: 'Image',
          props: {
            src: '/src/assets/images/feature_workspace_preview_1797516284146.jpg',
            alt: 'Studio workspace showcase',
            objectFit: 'cover',
            aspectRatio: '16/9',
          },
          styles: {
            base: {
              width: '100%',
              borderRadius: '12px',
            },
          },
        };
        break;
      case 'button':
        newNode = {
          id: createNodeId('btn'),
          type: 'Button',
          props: {
            label: 'Learn More',
            href: '#',
            variant: 'primary',
            openInNewTab: false,
          },
          styles: {
            base: {
              fontFamily: 'body',
              fontSize: '14px',
              fontWeight: '600',
              borderRadius: '8px',
            },
          },
        };
        break;
    }

    insertNode(parentId, newNode);
  }

  function handleInsertCustomComponent(componentName: CustomComponentName) {
    const parentId = resolveInsertionParent(false);
    const newNode: PageNode = {
      id: createNodeId('cmp'),
      type: 'CustomComponent',
      props: {
        componentName,
        componentProps: createDefaultCustomComponentProps(componentName),
      },
      styles: {
        base: {
          width: '100%',
        },
      },
    };
    insertNode(parentId, newNode);
  }

  return (
    <aside
      aria-label="Layers and components sidebar"
      className="flex w-[272px] shrink-0 flex-col border-r border-slate-200 bg-white"
    >
      {/* Segmented Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Left panel views"
        className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'layers'}
          onClick={() => setActiveTab('layers')}
          className={`flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === 'layers'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Layers</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'insert'}
          onClick={() => setActiveTab('insert')}
          className={`flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === 'insert'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PlusSquare className="h-3.5 w-3.5" />
          <span>Insert</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'page'}
          onClick={() => setActiveTab('page')}
          className={`flex items-center justify-center gap-1.5 rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            activeTab === 'page'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Page</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'layers' && (
          <div className="py-2" role="tree" aria-label="Document layer tree">
            <div className="mb-1 flex items-center justify-between px-3 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Document AST
              </span>
              <span className="font-mono-tabular text-[11px] text-slate-400">
                {Object.keys(nodes).length} nodes
              </span>
            </div>
            <LayerTreeItem
              nodeId={rootId}
              depth={0}
              draggedId={draggedId}
              onDragStartNode={setDraggedId}
              onDragEndNode={() => setDraggedId(null)}
            />
          </div>
        )}

        {activeTab === 'insert' && (
          <div className="flex flex-col gap-5 p-3">
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Layout & Primitives
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'section' as const, label: 'Section', icon: LayoutTemplate },
                  { id: 'flex' as const, label: 'Flex Row', icon: Box },
                  { id: 'grid' as const, label: '3-Col Grid', icon: Box },
                  { id: 'heading' as const, label: 'Heading', icon: Type },
                  { id: 'text' as const, label: 'Paragraph', icon: Type },
                  { id: 'image' as const, label: 'Image', icon: ImageIcon },
                  { id: 'button' as const, label: 'Button', icon: MousePointerClick },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleInsertPrimitive(item.id)}
                      className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:border-blue-500 hover:bg-blue-50/40 hover:text-slate-900 transition-colors"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Component Registry
              </div>
              <div className="flex flex-col gap-2">
                {Object.values(ComponentRegistry).map((entry) => (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => handleInsertCustomComponent(entry.name)}
                    className="flex flex-col gap-0.5 rounded-md border border-slate-200 bg-white p-2.5 text-left hover:border-blue-500 hover:bg-blue-50/40 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <Puzzle className="h-3.5 w-3.5 text-blue-600" />
                      <span>{entry.displayName}</span>
                    </div>
                    <p className="text-[11px] leading-snug text-slate-500">
                      {entry.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'page' && (
          <div className="flex flex-col gap-5 p-3">
            {/* SEO & Slug */}
            <div className="flex flex-col gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Page SEO & Routing
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-700">Page Slug</span>
                <input
                  type="text"
                  value={meta.slug}
                  onChange={(e) =>
                    updatePageMeta({
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-/]/g, '-'),
                    })
                  }
                  className="h-8 rounded-md border border-slate-200 px-2.5 font-mono-tabular text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-700">SEO Title</span>
                <input
                  type="text"
                  value={meta.seo.title}
                  onChange={(e) => updatePageMeta({ seo: { title: e.target.value } })}
                  className="h-8 rounded-md border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-700">Meta Description</span>
                <textarea
                  rows={3}
                  value={meta.seo.description}
                  onChange={(e) => updatePageMeta({ seo: { description: e.target.value } })}
                  className="rounded-md border border-slate-200 p-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>

            {/* Live CMS Context Bindings */}
            <div className="flex flex-col gap-2.5 border-t border-slate-200 pt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                CMS Collection Context
              </div>
              {Object.keys(meta.cmsContext).length === 0 ? (
                <p className="text-xs text-slate-500">
                  No CMS collections on this page yet.
                </p>
              ) : (
                Object.entries(meta.cmsContext).map(([collection, fields]) => (
                  <div key={collection} className="flex flex-col gap-2">
                    <div className="font-mono-tabular text-[11px] font-semibold text-slate-500">
                      {collection}
                    </div>
                    {Object.entries(fields).map(([fieldKey, fieldValue]) => (
                      <label key={fieldKey} className="flex flex-col gap-1">
                        <span className="font-mono-tabular text-[11px] text-slate-600">
                          {fieldKey}
                        </span>
                        <input
                          type="text"
                          value={fieldValue}
                          onChange={(e) => {
                            const updatedContext = {
                              ...meta.cmsContext,
                              [collection]: {
                                ...meta.cmsContext[collection],
                                [fieldKey]: e.target.value,
                              },
                            };
                            updatePageMeta({ cmsContext: updatedContext });
                          }}
                          className="h-7 rounded border border-slate-200 px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </label>
                    ))}
                  </div>
                ))
              )}
            </div>

            {/* Version History */}
            <div className="flex flex-col gap-2.5 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <History className="h-3.5 w-3.5" />
                <span>Version History</span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveVersion(snapshotLabel);
                  setSnapshotLabel('');
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={snapshotLabel}
                  onChange={(e) => setSnapshotLabel(e.target.value)}
                  placeholder="Snapshot label..."
                  aria-label="Version snapshot label"
                  className="h-7 min-w-0 flex-1 rounded border border-slate-200 px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-7 rounded bg-slate-900 px-2.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  Save
                </button>
              </form>

              {meta.versions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Save a snapshot to restore earlier page layouts anytime.
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {meta.versions.map((ver) => (
                    <li
                      key={ver.version}
                      className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-slate-800">
                          {ver.label}
                        </div>
                        <div className="font-mono-tabular text-[10px] text-slate-500">
                          v{ver.version} · {new Date(ver.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => restoreVersion(ver.version)}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                      >
                        Restore
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
