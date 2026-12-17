import React, { useState } from 'react';
import type { EditorMode, EditorNode } from '../../types/document';
import { useEditorStore } from '../../store/useEditorStore';
import {
  resolveCmsValue,
  resolveResponsiveStyle,
  sanitizeUrl,
  styleObjectToCss,
} from '../../utils/tree';
import { ComponentRegistry } from './ComponentRegistry';

export interface NodeRendererProps {
  nodeId: string;
  mode: EditorMode;
}

const BUTTON_VARIANT_CLASS: Record<'primary' | 'secondary' | 'outline' | 'ghost', string> = {
  primary: 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-900',
  secondary: 'bg-blue-600 text-white hover:bg-blue-700 border border-blue-600',
  outline: 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-300',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent',
};

const ASPECT_RATIO_STYLE: Record<'auto' | '16/9' | '4/3' | '1/1', string | undefined> = {
  auto: undefined,
  '16/9': '16 / 9',
  '4/3': '4 / 3',
  '1/1': '1 / 1',
};

interface ResilientImageProps {
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain';
  aspectRatio: 'auto' | '16/9' | '4/3' | '1/1';
  style: React.CSSProperties;
}

function ResilientImage({ src, alt, objectFit, aspectRatio, style }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeUrl(src, true);

  if (failed || safeSrc === '#') {
    return (
      <div
        style={{
          ...style,
          aspectRatio: ASPECT_RATIO_STYLE[aspectRatio] ?? '16 / 9',
        }}
        className="flex flex-col items-center justify-center gap-2 border border-slate-200 bg-slate-100 p-6 text-center text-slate-500"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-5-5L5 21" />
        </svg>
        <span className="text-xs font-medium">{alt || 'Image asset'}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{
        ...style,
        objectFit,
        aspectRatio: ASPECT_RATIO_STYLE[aspectRatio],
        display: 'block',
      }}
    />
  );
}

export function NodeRenderer({ nodeId, mode }: NodeRendererProps) {
  const node = useEditorStore((s) => s.nodes[nodeId]);
  const rootId = useEditorStore((s) => s.rootId);
  const viewport = useEditorStore((s) => s.viewport);
  const cmsContext = useEditorStore((s) => s.meta.cmsContext);
  const selectedNodeId = useEditorStore((s) => s.selectedNodeId);
  const hoveredNodeId = useEditorStore((s) => s.hoveredNodeId);
  const selectNode = useEditorStore((s) => s.selectNode);
  const hoverNode = useEditorStore((s) => s.hoverNode);
  const updateNodeProps = useEditorStore((s) => s.updateNodeProps);

  const [isInlineEditing, setIsInlineEditing] = useState(false);

  if (!node) {
    return null;
  }

  const resolvedStyle = resolveResponsiveStyle(node.styles, viewport);
  const inlineCss = styleObjectToCss(resolvedStyle);
  const isEdit = mode === 'edit';
  const isRoot = nodeId === rootId;
  const isSelected = isEdit && selectedNodeId === nodeId;
  const isHovered = isEdit && hoveredNodeId === nodeId && !isSelected;

  const editorInteractiveProps = isEdit
    ? {
        'data-node-id': node.id,
        'data-node-type': node.type,
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          selectNode(node.id);
        },
        onMouseOver: (e: React.MouseEvent) => {
          e.stopPropagation();
          hoverNode(node.id);
        },
        onMouseOut: (e: React.MouseEvent) => {
          e.stopPropagation();
          if (hoveredNodeId === node.id) {
            hoverNode(null);
          }
        },
      }
    : {};

  const selectionRingStyle: React.CSSProperties = isEdit
    ? {
        position: inlineCss.position ?? 'relative',
        outline: isSelected
          ? '2px solid #2563eb'
          : isHovered
            ? '1px dashed #3b82f6'
            : undefined,
        outlineOffset: isSelected ? '-2px' : '-1px',
        cursor: isRoot ? 'default' : 'pointer',
      }
    : {};

  const badgeText = getNodeBadgeLabel(node);

  const renderEditBadge = () => {
    if (!isEdit || (!isSelected && !isHovered)) return null;
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-30 inline-flex items-center gap-1 px-1.5 py-0.5 font-mono-tabular text-[10px] font-medium leading-none tracking-tight text-white shadow-sm ${
          isSelected ? 'bg-blue-600' : 'bg-blue-500/90'
        }`}
      >
        {badgeText}
      </span>
    );
  };

  switch (node.type) {
    case 'Section': {
      const Tag = node.props.htmlTag;
      return (
        <Tag
          {...editorInteractiveProps}
          style={{ ...inlineCss, ...selectionRingStyle }}
        >
          {renderEditBadge()}
          {node.children.map((childId) => (
            <NodeRenderer key={childId} nodeId={childId} mode={mode} />
          ))}
        </Tag>
      );
    }

    case 'Container': {
      return (
        <div
          {...editorInteractiveProps}
          style={{ ...inlineCss, ...selectionRingStyle }}
        >
          {renderEditBadge()}
          {node.children.map((childId) => (
            <NodeRenderer key={childId} nodeId={childId} mode={mode} />
          ))}
        </div>
      );
    }

    case 'Text': {
      const resolvedText = resolveCmsValue(
        node.props.content,
        node.props.cmsBinding,
        cmsContext
      );
      const TextTag =
        node.props.variant === 'eyebrow' ? 'span' : node.props.variant;

      if (isEdit && isInlineEditing && !node.props.cmsBinding) {
        return (
          <div style={{ ...selectionRingStyle, width: inlineCss.width ?? '100%' }}>
            {renderEditBadge()}
            <textarea
              autoFocus
              aria-label="Inline text editor"
              value={node.props.content}
              onChange={(e) => updateNodeProps(node.id, { content: e.target.value })}
              onBlur={() => setIsInlineEditing(false)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsInlineEditing(false);
                }
              }}
              rows={Math.max(1, Math.min(5, Math.ceil(node.props.content.length / 48)))}
              style={{
                ...inlineCss,
                width: '100%',
                background: 'rgba(239, 246, 255, 0.7)',
                border: '1px solid #2563eb',
                borderRadius: '4px',
                padding: '4px 6px',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          </div>
        );
      }

      return (
        <TextTag
          {...editorInteractiveProps}
          onDoubleClick={
            isEdit && !node.props.cmsBinding
              ? (e: React.MouseEvent) => {
                  e.stopPropagation();
                  setIsInlineEditing(true);
                }
              : undefined
          }
          style={{
            ...inlineCss,
            ...selectionRingStyle,
            textWrap:
              node.props.variant === 'h1' || node.props.variant === 'h2'
                ? 'balance'
                : undefined,
          }}
        >
          {renderEditBadge()}
          {resolvedText}
        </TextTag>
      );
    }

    case 'Image': {
      const resolvedSrc = resolveCmsValue(
        node.props.src,
        node.props.cmsBinding,
        cmsContext
      );

      if (!isEdit) {
        return (
          <ResilientImage
            src={resolvedSrc}
            alt={node.props.alt}
            objectFit={node.props.objectFit}
            aspectRatio={node.props.aspectRatio}
            style={inlineCss}
          />
        );
      }

      return (
        <div
          {...editorInteractiveProps}
          style={{
            width: inlineCss.width ?? '100%',
            maxWidth: inlineCss.maxWidth,
            marginTop: inlineCss.marginTop,
            marginBottom: inlineCss.marginBottom,
            ...selectionRingStyle,
          }}
        >
          {renderEditBadge()}
          <ResilientImage
            src={resolvedSrc}
            alt={node.props.alt}
            objectFit={node.props.objectFit}
            aspectRatio={node.props.aspectRatio}
            style={{ ...inlineCss, width: '100%', marginTop: undefined, marginBottom: undefined }}
          />
        </div>
      );
    }

    case 'Button': {
      const resolvedLabel = resolveCmsValue(
        node.props.label,
        node.props.cmsBinding,
        cmsContext
      );
      const safeHref = sanitizeUrl(node.props.href, true);
      const variantClasses = BUTTON_VARIANT_CLASS[node.props.variant];

      if (!isEdit) {
        return (
          <a
            href={safeHref}
            target={node.props.openInNewTab ? '_blank' : undefined}
            rel={node.props.openInNewTab ? 'noopener noreferrer' : undefined}
            className={`inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${variantClasses}`}
            style={inlineCss}
          >
            {resolvedLabel}
          </a>
        );
      }

      return (
        <a
          {...editorInteractiveProps}
          href={undefined}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            selectNode(node.id);
          }}
          className={`inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${variantClasses}`}
          style={{ ...inlineCss, ...selectionRingStyle }}
        >
          {renderEditBadge()}
          {resolvedLabel}
        </a>
      );
    }

    case 'CustomComponent': {
      const entry = ComponentRegistry[node.props.componentName];
      const renderedComponent = entry
        ? entry.render(node.props.componentProps, mode, viewport)
        : (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-800">
            Unknown registered component: {node.props.componentName}
          </div>
        );

      if (!isEdit) {
        return <div style={inlineCss}>{renderedComponent}</div>;
      }

      return (
        <div
          {...editorInteractiveProps}
          style={{ ...inlineCss, ...selectionRingStyle }}
        >
          {renderEditBadge()}
          {renderedComponent}
        </div>
      );
    }
  }
}

function getNodeBadgeLabel(node: EditorNode): string {
  switch (node.type) {
    case 'Section':
      return `Section · ${node.props.label}`;
    case 'Container':
      return `Container · ${node.props.layoutMode}`;
    case 'Text':
      return `Text · ${node.props.variant}`;
    case 'Image':
      return 'Image';
    case 'Button':
      return `Button · ${node.props.variant}`;
    case 'CustomComponent':
      return `Component · ${node.props.componentName}`;
  }
}
