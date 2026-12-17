import React from 'react';
import { Trash2, Copy, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../../store/useEditorStore';
import type {
  Breakpoint,
  CustomComponentPropValue,
  EditorNode,
  StyleObject,
} from '../../types/document';
import { ComponentRegistry } from '../renderer/ComponentRegistry';
import { getDisplayName, resolveResponsiveStyle } from '../../utils/tree';

function breakpointToStyleKey(vp: Breakpoint): 'base' | 'tablet' | 'mobile' {
  return vp === 'desktop' ? 'base' : vp;
}

const STUDIO_IMAGES = [
  {
    label: 'Studio Monitor Hero',
    src: '/src/assets/images/hero_studio_canvas_1797516283425.jpg',
  },
  {
    label: 'Modular Grid Desk',
    src: '/src/assets/images/feature_workspace_preview_1797516284146.jpg',
  },
];

export function RightInspector() {
  const rootId = useEditorStore((s) => s.rootId);
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const node = useEditorStore((s) =>
    s.selectedNodeId ? s.nodes[s.selectedNodeId] : undefined
  );
  const viewport = useEditorStore((s) => s.viewport);
  const setViewport = useEditorStore((s) => s.setViewport);
  const cmsContext = useEditorStore((s) => s.meta.cmsContext);

  const updateNodeProps = useEditorStore((s) => s.updateNodeProps);
  const updateNodeStyle = useEditorStore((s) => s.updateNodeStyle);
  const clearNodeStyleKey = useEditorStore((s) => s.clearNodeStyleKey);
  const deleteNode = useEditorStore((s) => s.deleteNode);
  const duplicateNode = useEditorStore((s) => s.duplicateNode);

  if (!node || !selectedNodeId) {
    return (
      <aside
        aria-label="Property inspector"
        className="flex w-[304px] shrink-0 flex-col items-center justify-center border-l border-slate-200 bg-white p-6 text-center"
      >
        <p className="font-display text-sm font-semibold text-slate-800">
          No layer selected
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Select any section, container, or element on the canvas to inspect its props and responsive styles.
        </p>
      </aside>
    );
  }

  const styleBucketKey = breakpointToStyleKey(viewport);
  const resolvedStyles = resolveResponsiveStyle(node.styles, viewport);
  const currentOverrides = node.styles[styleBucketKey] ?? {};
  const isRoot = node.id === rootId;

  function setStyle(key: keyof StyleObject, value: string | undefined) {
    if (!node) return;
    if (value === undefined || value === '') {
      clearNodeStyleKey(node.id, styleBucketKey, key);
      return;
    }
    updateNodeStyle(node.id, styleBucketKey, { [key]: value } as Partial<StyleObject>);
  }

  function hasOverride(key: keyof StyleObject): boolean {
    return (
      styleBucketKey !== 'base' &&
      currentOverrides[key] !== undefined
    );
  }

  return (
    <aside
      aria-label="Property inspector"
      className="flex w-[304px] shrink-0 flex-col border-l border-slate-200 bg-white"
    >
      {/* Selected Node Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              {node.type}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="truncate font-mono-tabular text-[11px] text-slate-400">
              {node.id}
            </span>
          </div>
          <h2 className="truncate font-display text-sm font-semibold text-slate-900">
            {getDisplayName(node)}
          </h2>
        </div>

        {!isRoot && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => duplicateNode(node.id)}
              aria-label="Duplicate selected node"
              title="Duplicate node"
              className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteNode(node.id)}
              aria-label="Delete selected node"
              title="Delete node"
              className="rounded border border-slate-200 p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Active Breakpoint Switcher inside Inspector */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-600">Editing styles for</span>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'desktop' as const, label: 'Base' },
                { id: 'tablet' as const, label: 'Tablet' },
                { id: 'mobile' as const, label: 'Mobile' },
              ]
            ).map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => setViewport(bp.id)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  viewport === bp.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {bp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable Inspector Sections */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
        {/* 1. Content & Component Props */}
        <section className="flex flex-col gap-3 p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Properties
          </h3>

          <NodePropsForm
            node={node}
            cmsContext={cmsContext}
            onUpdateProps={(partial) => updateNodeProps(node.id, partial)}
          />
        </section>

        {/* 2. Layout */}
        <section className="flex flex-col gap-3 p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Layout
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <StyleSelect
              label="Display"
              value={resolvedStyles.display ?? 'block'}
              overridden={hasOverride('display')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'display')}
              options={[
                { value: 'block', label: 'Block' },
                { value: 'flex', label: 'Flex' },
                { value: 'grid', label: 'Grid' },
              ]}
              onChange={(v) => setStyle('display', v)}
            />

            <StyleInput
              label="Gap"
              value={resolvedStyles.gap ?? ''}
              placeholder="24px"
              overridden={hasOverride('gap')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'gap')}
              onChange={(v) => setStyle('gap', v)}
            />
          </div>

          {resolvedStyles.display === 'flex' && (
            <div className="grid grid-cols-2 gap-2">
              <StyleSelect
                label="Direction"
                value={resolvedStyles.flexDirection ?? 'row'}
                overridden={hasOverride('flexDirection')}
                onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'flexDirection')}
                options={[
                  { value: 'row', label: 'Row' },
                  { value: 'column', label: 'Column' },
                  { value: 'row-reverse', label: 'Row Rev' },
                  { value: 'column-reverse', label: 'Col Rev' },
                ]}
                onChange={(v) => setStyle('flexDirection', v)}
              />
              <StyleSelect
                label="Align Items"
                value={resolvedStyles.alignItems ?? 'stretch'}
                overridden={hasOverride('alignItems')}
                onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'alignItems')}
                options={[
                  { value: 'stretch', label: 'Stretch' },
                  { value: 'flex-start', label: 'Start' },
                  { value: 'center', label: 'Center' },
                  { value: 'flex-end', label: 'End' },
                ]}
                onChange={(v) => setStyle('alignItems', v)}
              />
              <StyleSelect
                label="Justify"
                value={resolvedStyles.justifyContent ?? 'flex-start'}
                overridden={hasOverride('justifyContent')}
                onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'justifyContent')}
                options={[
                  { value: 'flex-start', label: 'Start' },
                  { value: 'center', label: 'Center' },
                  { value: 'flex-end', label: 'End' },
                  { value: 'space-between', label: 'Between' },
                  { value: 'space-around', label: 'Around' },
                ]}
                onChange={(v) => setStyle('justifyContent', v)}
              />
              <StyleSelect
                label="Wrap"
                value={resolvedStyles.flexWrap ?? 'nowrap'}
                overridden={hasOverride('flexWrap')}
                onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'flexWrap')}
                options={[
                  { value: 'nowrap', label: 'No Wrap' },
                  { value: 'wrap', label: 'Wrap' },
                ]}
                onChange={(v) => setStyle('flexWrap', v)}
              />
            </div>
          )}

          {resolvedStyles.display === 'grid' && (
            <StyleInput
              label="Grid Columns"
              value={resolvedStyles.gridColumns ?? ''}
              placeholder="repeat(3, minmax(0, 1fr))"
              overridden={hasOverride('gridColumns')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'gridColumns')}
              onChange={(v) => setStyle('gridColumns', v)}
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            <StyleInput
              label="Width"
              value={resolvedStyles.width ?? ''}
              placeholder="100%"
              overridden={hasOverride('width')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'width')}
              onChange={(v) => setStyle('width', v)}
            />
            <StyleInput
              label="Max Width"
              value={resolvedStyles.maxWidth ?? ''}
              placeholder="1120px"
              overridden={hasOverride('maxWidth')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'maxWidth')}
              onChange={(v) => setStyle('maxWidth', v)}
            />
          </div>
        </section>

        {/* 3. Spacing */}
        <section className="flex flex-col gap-3 p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Spacing
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <StyleInput
              label="Pad Top"
              value={resolvedStyles.paddingTop ?? ''}
              placeholder="0px"
              overridden={hasOverride('paddingTop')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'paddingTop')}
              onChange={(v) => setStyle('paddingTop', v)}
            />
            <StyleInput
              label="Pad Bottom"
              value={resolvedStyles.paddingBottom ?? ''}
              placeholder="0px"
              overridden={hasOverride('paddingBottom')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'paddingBottom')}
              onChange={(v) => setStyle('paddingBottom', v)}
            />
            <StyleInput
              label="Pad Left"
              value={resolvedStyles.paddingLeft ?? ''}
              placeholder="0px"
              overridden={hasOverride('paddingLeft')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'paddingLeft')}
              onChange={(v) => setStyle('paddingLeft', v)}
            />
            <StyleInput
              label="Pad Right"
              value={resolvedStyles.paddingRight ?? ''}
              placeholder="0px"
              overridden={hasOverride('paddingRight')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'paddingRight')}
              onChange={(v) => setStyle('paddingRight', v)}
            />
          </div>
        </section>

        {/* 4. Typography */}
        <section className="flex flex-col gap-3 p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Typography
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <StyleSelect
              label="Font"
              value={resolvedStyles.fontFamily ?? 'body'}
              overridden={hasOverride('fontFamily')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'fontFamily')}
              options={[
                { value: 'display', label: 'Display Sans' },
                { value: 'body', label: 'Body Sans' },
                { value: 'mono', label: 'Mono' },
              ]}
              onChange={(v) => setStyle('fontFamily', v)}
            />
            <StyleInput
              label="Size"
              value={resolvedStyles.fontSize ?? ''}
              placeholder="16px"
              overridden={hasOverride('fontSize')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'fontSize')}
              onChange={(v) => setStyle('fontSize', v)}
            />
            <StyleSelect
              label="Weight"
              value={resolvedStyles.fontWeight ?? '400'}
              overridden={hasOverride('fontWeight')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'fontWeight')}
              options={[
                { value: '400', label: '400 Regular' },
                { value: '500', label: '500 Medium' },
                { value: '600', label: '600 SemiBold' },
                { value: '700', label: '700 Bold' },
                { value: '800', label: '800 ExtraBold' },
              ]}
              onChange={(v) => setStyle('fontWeight', v)}
            />
            <StyleSelect
              label="Align"
              value={resolvedStyles.textAlign ?? 'left'}
              overridden={hasOverride('textAlign')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'textAlign')}
              options={[
                { value: 'left', label: 'Left' },
                { value: 'center', label: 'Center' },
                { value: 'right', label: 'Right' },
              ]}
              onChange={(v) => setStyle('textAlign', v)}
            />
          </div>

          <ColorInput
            label="Text Color"
            value={resolvedStyles.color ?? ''}
            placeholder="#0f172a"
            overridden={hasOverride('color')}
            onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'color')}
            onChange={(v) => setStyle('color', v)}
          />
        </section>

        {/* 5. Appearance */}
        <section className="flex flex-col gap-3 p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Appearance
          </h3>

          <ColorInput
            label="Background"
            value={resolvedStyles.backgroundColor ?? ''}
            placeholder="#ffffff"
            overridden={hasOverride('backgroundColor')}
            onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'backgroundColor')}
            onChange={(v) => setStyle('backgroundColor', v)}
          />

          <div className="grid grid-cols-2 gap-2">
            <StyleInput
              label="Radius"
              value={resolvedStyles.borderRadius ?? ''}
              placeholder="8px"
              overridden={hasOverride('borderRadius')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'borderRadius')}
              onChange={(v) => setStyle('borderRadius', v)}
            />
            <StyleSelect
              label="Shadow"
              value={resolvedStyles.boxShadow ?? 'none'}
              overridden={hasOverride('boxShadow')}
              onReset={() => clearNodeStyleKey(node.id, styleBucketKey, 'boxShadow')}
              options={[
                { value: 'none', label: 'None' },
                { value: 'sm', label: 'Small' },
                { value: 'md', label: 'Medium' },
                { value: 'lg', label: 'Large' },
              ]}
              onChange={(v) => setStyle('boxShadow', v)}
            />
          </div>
        </section>
      </div>
    </aside>
  );
}

interface NodePropsFormProps {
  node: EditorNode;
  cmsContext: Record<string, Record<string, string>>;
  onUpdateProps: (partial: Record<string, unknown>) => void;
}

function NodePropsForm({ node, cmsContext, onUpdateProps }: NodePropsFormProps) {
  const cmsOptions: Array<{ label: string; collection: string; field: string }> = [];
  for (const [col, fields] of Object.entries(cmsContext)) {
    for (const key of Object.keys(fields)) {
      cmsOptions.push({ label: `${col}.${key}`, collection: col, field: key });
    }
  }

  switch (node.type) {
    case 'Section':
      return (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Section Label</span>
            <input
              type="text"
              value={node.props.label}
              onChange={(e) => onUpdateProps({ label: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Semantic Tag</span>
            <select
              value={node.props.htmlTag}
              onChange={(e) => onUpdateProps({ htmlTag: e.target.value })}
              className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="section">section</option>
              <option value="header">header</option>
              <option value="main">main</option>
              <option value="footer">footer</option>
              <option value="article">article</option>
            </select>
          </label>
        </>
      );

    case 'Container':
      return (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Container Label</span>
            <input
              type="text"
              value={node.props.label}
              onChange={(e) => onUpdateProps({ label: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Layout Mode</span>
            <select
              value={node.props.layoutMode}
              onChange={(e) => onUpdateProps({ layoutMode: e.target.value })}
              className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="flex">Flexbox</option>
              <option value="grid">CSS Grid</option>
            </select>
          </label>
        </>
      );

    case 'Text': {
      const currentBinding = node.props.cmsBinding
        ? `${node.props.cmsBinding.collection}.${node.props.cmsBinding.field}`
        : '';
      return (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Text Content</span>
            <textarea
              rows={3}
              value={node.props.content}
              onChange={(e) => onUpdateProps({ content: e.target.value })}
              className="rounded border border-slate-200 p-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-600">Tag Variant</span>
              <select
                value={node.props.variant}
                onChange={(e) => onUpdateProps({ variant: e.target.value })}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="h1">H1</option>
                <option value="h2">H2</option>
                <option value="h3">H3</option>
                <option value="p">Paragraph</option>
                <option value="span">Span</option>
                <option value="eyebrow">Eyebrow</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-600">CMS Binding</span>
              <select
                value={currentBinding}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    onUpdateProps({ cmsBinding: undefined });
                    return;
                  }
                  const [collection, field] = val.split('.');
                  if (collection && field) {
                    onUpdateProps({
                      cmsBinding: {
                        collection,
                        field,
                        fallback: node.props.content,
                      },
                    });
                  }
                }}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Static Text</option>
                {cmsOptions.map((opt) => (
                  <option key={opt.label} value={opt.label}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      );
    }

    case 'Image':
      return (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Image Source</span>
            <input
              type="text"
              value={node.props.src}
              onChange={(e) => onUpdateProps({ src: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 font-mono-tabular text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <div className="flex gap-1.5">
            {STUDIO_IMAGES.map((img) => (
              <button
                key={img.src}
                type="button"
                onClick={() => onUpdateProps({ src: img.src })}
                className="flex-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 truncate"
              >
                {img.label}
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Alt Description</span>
            <input
              type="text"
              value={node.props.alt}
              onChange={(e) => onUpdateProps({ alt: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-600">Fit</span>
              <select
                value={node.props.objectFit}
                onChange={(e) => onUpdateProps({ objectFit: e.target.value })}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-600">Aspect Ratio</span>
              <select
                value={node.props.aspectRatio}
                onChange={(e) => onUpdateProps({ aspectRatio: e.target.value })}
                className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="auto">Auto</option>
                <option value="16/9">16:9</option>
                <option value="4/3">4:3</option>
                <option value="1/1">1:1</option>
              </select>
            </label>
          </div>
        </>
      );

    case 'Button':
      return (
        <>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Button Label</span>
            <input
              type="text"
              value={node.props.label}
              onChange={(e) => onUpdateProps({ label: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Link Href</span>
            <input
              type="text"
              value={node.props.href}
              onChange={(e) => onUpdateProps({ href: e.target.value })}
              className="h-8 rounded border border-slate-200 px-2.5 font-mono-tabular text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">Variant</span>
            <select
              value={node.props.variant}
              onChange={(e) => onUpdateProps({ variant: e.target.value })}
              className="h-8 rounded border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
              <option value="outline">Outline</option>
              <option value="ghost">Ghost</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={node.props.openInNewTab}
              onChange={(e) => onUpdateProps({ openInNewTab: e.target.checked })}
              className="h-3.5 w-3.5 rounded border-slate-300"
            />
            <span>Open link in new tab</span>
          </label>
        </>
      );

    case 'CustomComponent': {
      const entry = ComponentRegistry[node.props.componentName];
      if (!entry) return null;

      const updateCompProp = (key: string, val: CustomComponentPropValue) => {
        onUpdateProps({
          componentProps: {
            ...node.props.componentProps,
            [key]: val,
          },
        });
      };

      return (
        <div className="flex flex-col gap-2.5">
          {entry.fields.map((field) => {
            const currentVal = node.props.componentProps[field.key] ?? field.defaultValue;
            if (field.type === 'boolean') {
              return (
                <label
                  key={field.key}
                  className="flex items-center justify-between rounded border border-slate-200 px-2.5 py-2 text-xs text-slate-700"
                >
                  <span>{field.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(currentVal)}
                    onChange={(e) => updateCompProp(field.key, e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300"
                  />
                </label>
              );
            }
            return (
              <label key={field.key} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-600">{field.label}</span>
                <input
                  type={field.type === 'number' ? 'number' : 'text'}
                  value={String(currentVal)}
                  onChange={(e) =>
                    updateCompProp(
                      field.key,
                      field.type === 'number' ? Number(e.target.value) : e.target.value
                    )
                  }
                  className="h-8 rounded border border-slate-200 px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </label>
            );
          })}
        </div>
      );
    }
  }
}

interface StyleFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  overridden: boolean;
  onReset: () => void;
  onChange: (value: string) => void;
}

function StyleInput({
  label,
  value,
  placeholder,
  overridden,
  onReset,
  onChange,
}: StyleFieldProps) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-medium ${
            overridden ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          {label}
        </span>
        {overridden && (
          <button
            type="button"
            onClick={onReset}
            aria-label={`Reset ${label} override`}
            title="Reset breakpoint override"
            className="text-blue-600 hover:text-blue-800"
          >
            <RotateCcw className="h-2.5 w-2.5" />
          </button>
        )}
      </div>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`h-7 rounded border px-2 font-mono-tabular text-xs text-slate-900 focus:border-blue-600 focus:outline-none ${
          overridden ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-white'
        }`}
      />
    </label>
  );
}

interface StyleSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  overridden: boolean;
  onReset: () => void;
  onChange: (value: string) => void;
}

function StyleSelect({
  label,
  value,
  options,
  overridden,
  onReset,
  onChange,
}: StyleSelectProps) {
  return (
    <label className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-medium ${
            overridden ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          {label}
        </span>
        {overridden && (
          <button
            type="button"
            onClick={onReset}
            aria-label={`Reset ${label} override`}
            title="Reset breakpoint override"
            className="text-blue-600 hover:text-blue-800"
          >
            <RotateCcw className="h-2.5 w-2.5" />
          </button>
        )}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-7 rounded border px-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none ${
          overridden ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-white'
        }`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ColorInput({
  label,
  value,
  placeholder,
  overridden,
  onReset,
  onChange,
}: StyleFieldProps) {
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#ffffff';
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-medium ${
            overridden ? 'text-blue-600' : 'text-slate-600'
          }`}
        >
          {label}
        </span>
        {overridden && (
          <button
            type="button"
            onClick={onReset}
            aria-label={`Reset ${label} override`}
            title="Reset breakpoint override"
            className="text-blue-600 hover:text-blue-800"
          >
            <RotateCcw className="h-2.5 w-2.5" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={safeColor}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
        />
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`h-7 flex-1 rounded border px-2 font-mono-tabular text-xs text-slate-900 focus:border-blue-600 focus:outline-none ${
            overridden ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-white'
          }`}
        />
      </div>
    </div>
  );
}
