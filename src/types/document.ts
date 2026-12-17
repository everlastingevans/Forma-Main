import { z } from 'zod';

/**
 * Responsive breakpoint keys supported by the visual builder.
 */
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';
export type EditorMode = 'edit' | 'preview';

export const StyleObjectSchema = z.object({
  display: z.enum(['block', 'flex', 'grid']).optional(),
  flexDirection: z.enum(['row', 'column', 'row-reverse', 'column-reverse']).optional(),
  flexWrap: z.enum(['nowrap', 'wrap']).optional(),
  justifyContent: z
    .enum(['flex-start', 'center', 'flex-end', 'space-between', 'space-around'])
    .optional(),
  alignItems: z.enum(['stretch', 'flex-start', 'center', 'flex-end']).optional(),
  gridColumns: z.string().optional(),
  gap: z.string().optional(),
  width: z.string().optional(),
  maxWidth: z.string().optional(),
  minHeight: z.string().optional(),
  paddingTop: z.string().optional(),
  paddingRight: z.string().optional(),
  paddingBottom: z.string().optional(),
  paddingLeft: z.string().optional(),
  marginTop: z.string().optional(),
  marginBottom: z.string().optional(),
  fontFamily: z.enum(['display', 'body', 'mono']).optional(),
  fontSize: z.string().optional(),
  fontWeight: z.enum(['400', '500', '600', '700', '800']).optional(),
  lineHeight: z.string().optional(),
  letterSpacing: z.string().optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
  color: z.string().optional(),
  backgroundColor: z.string().optional(),
  borderRadius: z.string().optional(),
  borderWidth: z.string().optional(),
  borderColor: z.string().optional(),
  boxShadow: z.enum(['none', 'sm', 'md', 'lg']).optional(),
});

export type StyleObject = z.infer<typeof StyleObjectSchema>;

export const ResponsiveStylesSchema = z.object({
  base: StyleObjectSchema,
  tablet: StyleObjectSchema.optional(),
  mobile: StyleObjectSchema.optional(),
});

export type ResponsiveStyles = z.infer<typeof ResponsiveStylesSchema>;

export const CmsBindingSchema = z.object({
  collection: z.string().min(1),
  field: z.string().min(1),
  fallback: z.string().optional(),
});

export type CmsBinding = z.infer<typeof CmsBindingSchema>;

export const SectionPropsSchema = z.object({
  label: z.string().min(1),
  htmlTag: z.enum(['section', 'header', 'footer', 'main', 'article']).default('section'),
});

export const ContainerPropsSchema = z.object({
  label: z.string().min(1),
  layoutMode: z.enum(['flex', 'grid']).default('flex'),
});

export const TextPropsSchema = z.object({
  content: z.string(),
  variant: z.enum(['h1', 'h2', 'h3', 'p', 'span', 'eyebrow']).default('p'),
  cmsBinding: CmsBindingSchema.optional(),
});

export const ImagePropsSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
  objectFit: z.enum(['cover', 'contain']).default('cover'),
  aspectRatio: z.enum(['auto', '16/9', '4/3', '1/1']).default('auto'),
  cmsBinding: CmsBindingSchema.optional(),
});

export const ButtonPropsSchema = z.object({
  label: z.string().min(1),
  href: z.string().default('#'),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost']).default('primary'),
  openInNewTab: z.boolean().default(false),
  cmsBinding: CmsBindingSchema.optional(),
});

export const CustomComponentPropValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
]);

export type CustomComponentPropValue = z.infer<typeof CustomComponentPropValueSchema>;

export const CustomComponentNameSchema = z.enum([
  'PricingCard',
  'FeatureMetric',
  'TestimonialCard',
  'PageNavbar',
]);

export type CustomComponentName = z.infer<typeof CustomComponentNameSchema>;

export const CustomComponentPropsSchema = z.object({
  componentName: CustomComponentNameSchema,
  componentProps: z.record(z.string(), CustomComponentPropValueSchema),
});

export type SectionProps = z.infer<typeof SectionPropsSchema>;
export type ContainerProps = z.infer<typeof ContainerPropsSchema>;
export type TextProps = z.infer<typeof TextPropsSchema>;
export type ImageProps = z.infer<typeof ImagePropsSchema>;
export type ButtonProps = z.infer<typeof ButtonPropsSchema>;
export type CustomComponentProps = z.infer<typeof CustomComponentPropsSchema>;

export type NodeType =
  | 'Section'
  | 'Container'
  | 'Text'
  | 'Image'
  | 'Button'
  | 'CustomComponent';

export interface SectionNode {
  id: string;
  type: 'Section';
  props: SectionProps;
  styles: ResponsiveStyles;
  children: PageNode[];
}

export interface ContainerNode {
  id: string;
  type: 'Container';
  props: ContainerProps;
  styles: ResponsiveStyles;
  children: PageNode[];
}

export interface TextNode {
  id: string;
  type: 'Text';
  props: TextProps;
  styles: ResponsiveStyles;
}

export interface ImageNode {
  id: string;
  type: 'Image';
  props: ImageProps;
  styles: ResponsiveStyles;
}

export interface ButtonNode {
  id: string;
  type: 'Button';
  props: ButtonProps;
  styles: ResponsiveStyles;
}

export interface CustomComponentNode {
  id: string;
  type: 'CustomComponent';
  props: CustomComponentProps;
  styles: ResponsiveStyles;
}

export type PageNode =
  | SectionNode
  | ContainerNode
  | TextNode
  | ImageNode
  | ButtonNode
  | CustomComponentNode;

export const PageNodeSchema: z.ZodType<PageNode> = z.lazy(() =>
  z.discriminatedUnion('type', [
    z.object({
      id: z.string().min(1),
      type: z.literal('Section'),
      props: SectionPropsSchema,
      styles: ResponsiveStylesSchema,
      children: z.array(PageNodeSchema),
    }),
    z.object({
      id: z.string().min(1),
      type: z.literal('Container'),
      props: ContainerPropsSchema,
      styles: ResponsiveStylesSchema,
      children: z.array(PageNodeSchema),
    }),
    z.object({
      id: z.string().min(1),
      type: z.literal('Text'),
      props: TextPropsSchema,
      styles: ResponsiveStylesSchema,
    }),
    z.object({
      id: z.string().min(1),
      type: z.literal('Image'),
      props: ImagePropsSchema,
      styles: ResponsiveStylesSchema,
    }),
    z.object({
      id: z.string().min(1),
      type: z.literal('Button'),
      props: ButtonPropsSchema,
      styles: ResponsiveStylesSchema,
    }),
    z.object({
      id: z.string().min(1),
      type: z.literal('CustomComponent'),
      props: CustomComponentPropsSchema,
      styles: ResponsiveStylesSchema,
    }),
  ])
);

export const PageSeoSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  ogImage: z.string().optional(),
});

export type PageSeo = z.infer<typeof PageSeoSchema>;

export const PageVersionSchema = z.object({
  version: z.number().int().positive(),
  label: z.string().min(1),
  createdAt: z.string(),
  root: PageNodeSchema,
});

export type PageVersion = z.infer<typeof PageVersionSchema>;

export const CmsContextSchema = z.record(
  z.string(),
  z.record(z.string(), z.string())
);

export type CmsContext = z.infer<typeof CmsContextSchema>;

export const PageDocumentSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-/]+$/, 'Slug must be lowercase alphanumeric with hyphens or slashes'),
  seo: PageSeoSchema,
  cmsContext: CmsContextSchema.default({}),
  currentVersion: z.number().int().positive(),
  versions: z.array(PageVersionSchema),
  updatedAt: z.string(),
  root: PageNodeSchema,
});

export type PageDocument = z.infer<typeof PageDocumentSchema>;

export const PageMetaSchema = PageDocumentSchema.omit({ root: true });
export type PageMeta = z.infer<typeof PageMetaSchema>;

/**
 * Normalized AST node stored in the Zustand node map for O(1) lookup and edits.
 */
export type EditorNode =
  | {
      id: string;
      type: 'Section';
      parentId: string | null;
      props: SectionProps;
      styles: ResponsiveStyles;
      children: string[];
    }
  | {
      id: string;
      type: 'Container';
      parentId: string | null;
      props: ContainerProps;
      styles: ResponsiveStyles;
      children: string[];
    }
  | {
      id: string;
      type: 'Text';
      parentId: string | null;
      props: TextProps;
      styles: ResponsiveStyles;
    }
  | {
      id: string;
      type: 'Image';
      parentId: string | null;
      props: ImageProps;
      styles: ResponsiveStyles;
    }
  | {
      id: string;
      type: 'Button';
      parentId: string | null;
      props: ButtonProps;
      styles: ResponsiveStyles;
    }
  | {
      id: string;
      type: 'CustomComponent';
      parentId: string | null;
      props: CustomComponentProps;
      styles: ResponsiveStyles;
    };

export type NodeMap = Record<string, EditorNode>;

export type NodePropsUnion =
  | SectionProps
  | ContainerProps
  | TextProps
  | ImageProps
  | ButtonProps
  | CustomComponentProps;

export function isContainerNode(
  node: EditorNode
): node is Extract<EditorNode, { type: 'Section' | 'Container' }> {
  return node.type === 'Section' || node.type === 'Container';
}
