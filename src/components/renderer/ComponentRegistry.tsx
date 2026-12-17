import React, { useState } from 'react';
import type {
  Breakpoint,
  CustomComponentName,
  CustomComponentPropValue,
  EditorMode,
} from '../../types/document';
import { sanitizeUrl } from '../../utils/tree';

export interface PropFieldDescriptor {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean';
  defaultValue: CustomComponentPropValue;
}

export interface RegisteredComponentEntry {
  name: CustomComponentName;
  displayName: string;
  description: string;
  fields: PropFieldDescriptor[];
  render: (
    props: Record<string, CustomComponentPropValue>,
    mode: EditorMode,
    viewport: Breakpoint
  ) => React.ReactNode;
}

function getString(
  props: Record<string, CustomComponentPropValue>,
  key: string,
  fallback: string
): string {
  const val = props[key];
  return typeof val === 'string' ? val : fallback;
}

function getBool(
  props: Record<string, CustomComponentPropValue>,
  key: string,
  fallback: boolean
): boolean {
  const val = props[key];
  return typeof val === 'boolean' ? val : fallback;
}

interface PageNavbarViewProps {
  brand: string;
  links: string[];
  ctaLabel: string;
  ctaHref: string;
  mode: EditorMode;
  viewport: Breakpoint;
}

function PageNavbarView({
  brand,
  links,
  ctaLabel,
  ctaHref,
  mode,
  viewport,
}: PageNavbarViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = viewport === 'mobile';

  return (
    <div className="w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-5 py-3.5">
        <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          {brand}
        </span>
        {!isMobile && (
          <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
            {links.map((label) => (
              <a
                key={label}
                href={
                  mode === 'preview'
                    ? `#${label.toLowerCase().replace(/\s+/g, '-')}`
                    : undefined
                }
                onClick={mode === 'edit' ? (e) => e.preventDefault() : undefined}
                className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={mode === 'preview' ? ctaHref : undefined}
            onClick={mode === 'edit' ? (e) => e.preventDefault() : undefined}
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {ctaLabel}
          </a>
          {isMobile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-label="Toggle mobile navigation"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {isMobile && mobileMenuOpen && (
        <nav className="flex flex-col gap-1 border-t border-slate-100 px-5 py-3 text-sm font-medium text-slate-700">
          {links.map((label) => (
            <a
              key={label}
              href={
                mode === 'preview'
                  ? `#${label.toLowerCase().replace(/\s+/g, '-')}`
                  : undefined
              }
              onClick={mode === 'edit' ? (e) => e.preventDefault() : undefined}
              className="rounded py-1.5 hover:text-slate-900"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}

export const ComponentRegistry: Record<CustomComponentName, RegisteredComponentEntry> = {
  PageNavbar: {
    name: 'PageNavbar',
    displayName: 'Page Navbar',
    description: 'Single-row responsive top navigation bar with brand, links, and CTA.',
    fields: [
      { key: 'brand', label: 'Brand Name', type: 'string', defaultValue: 'Kinetix Lab' },
      {
        key: 'links',
        label: 'Nav Links (comma separated)',
        type: 'string',
        defaultValue: 'Systems, Architecture, Pricing, Changelog',
      },
      { key: 'ctaLabel', label: 'Action Label', type: 'string', defaultValue: 'Book Demo' },
      { key: 'ctaHref', label: 'Action URL', type: 'string', defaultValue: '#pricing' },
    ],
    render: (props, mode, viewport) => {
      const brand = getString(props, 'brand', 'Kinetix Lab');
      const rawLinks = getString(props, 'links', 'Systems, Architecture, Pricing');
      const links = rawLinks
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 5);
      const ctaLabel = getString(props, 'ctaLabel', 'Get Started');
      const ctaHref = sanitizeUrl(getString(props, 'ctaHref', '#'));

      return (
        <PageNavbarView
          brand={brand}
          links={links}
          ctaLabel={ctaLabel}
          ctaHref={ctaHref}
          mode={mode}
          viewport={viewport}
        />
      );
    },
  },

  FeatureMetric: {
    name: 'FeatureMetric',
    displayName: 'Feature Metric',
    description: 'Clean tabular statistic tile with concise mechanism detail.',
    fields: [
      { key: 'value', label: 'Metric Value', type: 'string', defaultValue: '99.98%' },
      { key: 'label', label: 'Metric Label', type: 'string', defaultValue: 'Edge Uptime' },
      {
        key: 'detail',
        label: 'Supporting Detail',
        type: 'string',
        defaultValue: 'Verified across 32 global edge locations.',
      },
    ],
    render: (props) => {
      const value = getString(props, 'value', '99.98%');
      const label = getString(props, 'label', 'Edge Uptime');
      const detail = getString(
        props,
        'detail',
        'Verified across 32 global edge locations.'
      );

      return (
        <div className="flex h-full flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-6">
          <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-slate-900">
            {value}
          </div>
          <div className="font-display text-sm font-semibold text-slate-900">{label}</div>
          <p className="text-sm leading-relaxed text-slate-600">{detail}</p>
        </div>
      );
    },
  },

  PricingCard: {
    name: 'PricingCard',
    displayName: 'Pricing Card',
    description: 'Structured tier card with audience, cadence, and feature list.',
    fields: [
      { key: 'planName', label: 'Plan Name', type: 'string', defaultValue: 'Studio Pro' },
      {
        key: 'audience',
        label: 'Target Audience',
        type: 'string',
        defaultValue: 'For scaling operations',
      },
      { key: 'price', label: 'Price', type: 'string', defaultValue: '$79' },
      { key: 'cadence', label: 'Cadence', type: 'string', defaultValue: '/ month' },
      {
        key: 'features',
        label: 'Features (separated by ·)',
        type: 'string',
        defaultValue: 'Unlimited pages · Live CMS bindings · AI synthesis',
      },
      { key: 'ctaLabel', label: 'CTA Label', type: 'string', defaultValue: 'Choose Plan' },
      { key: 'highlighted', label: 'Highlighted Tier', type: 'boolean', defaultValue: false },
    ],
    render: (props, mode) => {
      const planName = getString(props, 'planName', 'Studio Pro');
      const audience = getString(props, 'audience', 'For scaling operations');
      const price = getString(props, 'price', '$79');
      const cadence = getString(props, 'cadence', '/ month');
      const rawFeatures = getString(
        props,
        'features',
        'Unlimited pages · Live CMS bindings · AI synthesis'
      );
      const features = rawFeatures
        .split('·')
        .map((f) => f.trim())
        .filter(Boolean);
      const ctaLabel = getString(props, 'ctaLabel', 'Choose Plan');
      const highlighted = getBool(props, 'highlighted', false);

      return (
        <div
          className={`flex h-full flex-col justify-between rounded-xl border p-6 transition-colors ${
            highlighted
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div className="flex flex-col gap-4">
            <div>
              <div
                className={`text-xs font-medium ${
                  highlighted ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {audience}
              </div>
              <h3 className="mt-1 font-display text-xl font-bold">{planName}</h3>
            </div>

            <div className="flex items-baseline gap-1.5 border-b pb-4 border-current/10">
              <span className="font-mono-tabular text-3xl font-bold tracking-tight">
                {price}
              </span>
              <span
                className={`text-sm ${
                  highlighted ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {cadence}
              </span>
            </div>

            <ul className="flex flex-col gap-2.5 text-sm">
              {features.map((feat) => (
                <li
                  key={feat}
                  className={highlighted ? 'text-slate-200' : 'text-slate-600'}
                >
                  {feat}
                </li>
              ))}
            </ul>
          </div>

          <a
            href={mode === 'preview' ? '#signup' : undefined}
            onClick={mode === 'edit' ? (e) => e.preventDefault() : undefined}
            className={`mt-6 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              highlighted
                ? 'bg-white text-slate-900 hover:bg-slate-100'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {ctaLabel}
          </a>
        </div>
      );
    },
  },

  TestimonialCard: {
    name: 'TestimonialCard',
    displayName: 'Testimonial Card',
    description: 'Attributable customer quote with name, role, and organization.',
    fields: [
      {
        key: 'quote',
        label: 'Quote',
        type: 'string',
        defaultValue:
          'Moving our launch pages to structured AST blocks cut campaign turnaround from four days to three hours.',
      },
      { key: 'author', label: 'Author Name', type: 'string', defaultValue: 'Hannah Lindqvist' },
      {
        key: 'role',
        label: 'Role & Company',
        type: 'string',
        defaultValue: 'VP of Brand, Nordik Systems',
      },
    ],
    render: (props) => {
      const quote = getString(
        props,
        'quote',
        'Moving our launch pages to structured AST blocks cut campaign turnaround from four days to three hours.'
      );
      const author = getString(props, 'author', 'Hannah Lindqvist');
      const role = getString(props, 'role', 'VP of Brand, Nordik Systems');

      return (
        <figure className="flex h-full flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <blockquote className="text-base leading-relaxed text-slate-700">
            “{quote}”
          </blockquote>
          <figcaption className="border-t border-slate-100 pt-3">
            <div className="font-display text-sm font-semibold text-slate-900">{author}</div>
            <div className="text-xs text-slate-500">{role}</div>
          </figcaption>
        </figure>
      );
    },
  },
};

export function createDefaultCustomComponentProps(
  componentName: CustomComponentName
): Record<string, CustomComponentPropValue> {
  const entry = ComponentRegistry[componentName];
  const result: Record<string, CustomComponentPropValue> = {};
  for (const field of entry.fields) {
    result[field.key] = field.defaultValue;
  }
  return result;
}
