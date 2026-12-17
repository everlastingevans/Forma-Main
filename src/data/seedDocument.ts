import type { PageDocument } from '../types/document';

export const SEED_PAGE_DOCUMENT: PageDocument = {
  id: 'page_forma_launch',
  slug: 'launch',
  seo: {
    title: 'Forma Studio — Composable Product Pages',
    description:
      'Design, structure, and publish responsive product pages with a structured AST engine and live CMS bindings.',
  },
  cmsContext: {
    site: {
      brandName: 'Kinetix Lab',
      tagline: 'Modular hardware & studio systems',
      ctaPrimary: 'Explore Systems',
      heroHeadline: 'Precision tools for modern product teams.',
      heroSubhead:
        'Compose responsive marketing pages from typed layout blocks, live CMS collections, and reusable design tokens without shipping hand-coded templates.',
    },
    pricing: {
      starterPrice: '$29',
      proPrice: '$79',
      scalePrice: '$199',
    },
  },
  currentVersion: 1,
  versions: [],
  updatedAt: '2026-12-17T06:00:00.000Z',
  root: {
    id: 'root_page',
    type: 'Section',
    props: {
      label: 'Page Canvas',
      htmlTag: 'main',
    },
    styles: {
      base: {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        backgroundColor: '#ffffff',
        color: '#0f172a',
      },
    },
    children: [
      {
        id: 'sec_navbar',
        type: 'Section',
        props: {
          label: 'Top Navigation',
          htmlTag: 'header',
        },
        styles: {
          base: {
            display: 'block',
            width: '100%',
            backgroundColor: '#ffffff',
            borderWidth: '0px',
            borderColor: '#e2e8f0',
          },
        },
        children: [
          {
            id: 'cmp_navbar',
            type: 'CustomComponent',
            props: {
              componentName: 'PageNavbar',
              componentProps: {
                brand: 'Kinetix Lab',
                links: 'Systems, Architecture, Pricing, Changelog',
                ctaLabel: 'Book Demo',
                ctaHref: '#pricing',
              },
            },
            styles: {
              base: {
                width: '100%',
              },
            },
          },
        ],
      },
      {
        id: 'sec_hero',
        type: 'Section',
        props: {
          label: 'Hero Showcase',
          htmlTag: 'section',
        },
        styles: {
          base: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '72px',
            paddingBottom: '72px',
            paddingLeft: '48px',
            paddingRight: '48px',
            backgroundColor: '#f8fafc',
          },
          tablet: {
            paddingTop: '56px',
            paddingBottom: '56px',
            paddingLeft: '32px',
            paddingRight: '32px',
          },
          mobile: {
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        },
        children: [
          {
            id: 'cnt_hero_grid',
            type: 'Container',
            props: {
              label: 'Hero Split Grid',
              layoutMode: 'grid',
            },
            styles: {
              base: {
                display: 'grid',
                gridColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '48px',
                alignItems: 'center',
                width: '100%',
                maxWidth: '1120px',
              },
              tablet: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '32px',
              },
              mobile: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '24px',
              },
            },
            children: [
              {
                id: 'cnt_hero_copy',
                type: 'Container',
                props: {
                  label: 'Hero Copy Stack',
                  layoutMode: 'flex',
                },
                styles: {
                  base: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '20px',
                  },
                },
                children: [
                  {
                    id: 'txt_hero_eyebrow',
                    type: 'Text',
                    props: {
                      content: 'MODULAR HARDWARE & STUDIO SYSTEMS',
                      variant: 'eyebrow',
                      cmsBinding: {
                        collection: 'site',
                        field: 'tagline',
                        fallback: 'Modular hardware & studio systems',
                      },
                    },
                    styles: {
                      base: {
                        fontFamily: 'mono',
                        fontSize: '12px',
                        fontWeight: '600',
                        letterSpacing: '0.06em',
                        color: '#2563eb',
                      },
                    },
                  },
                  {
                    id: 'txt_hero_headline',
                    type: 'Text',
                    props: {
                      content: 'Precision tools for modern product teams.',
                      variant: 'h1',
                      cmsBinding: {
                        collection: 'site',
                        field: 'heroHeadline',
                        fallback: 'Precision tools for modern product teams.',
                      },
                    },
                    styles: {
                      base: {
                        fontFamily: 'display',
                        fontSize: '48px',
                        fontWeight: '700',
                        lineHeight: '1.1',
                        letterSpacing: '-0.025em',
                        color: '#0f172a',
                      },
                      tablet: {
                        fontSize: '38px',
                      },
                      mobile: {
                        fontSize: '30px',
                      },
                    },
                  },
                  {
                    id: 'txt_hero_subhead',
                    type: 'Text',
                    props: {
                      content:
                        'Compose responsive marketing pages from typed layout blocks, live CMS collections, and reusable design tokens without shipping hand-coded templates.',
                      variant: 'p',
                      cmsBinding: {
                        collection: 'site',
                        field: 'heroSubhead',
                      },
                    },
                    styles: {
                      base: {
                        fontFamily: 'body',
                        fontSize: '17px',
                        fontWeight: '400',
                        lineHeight: '1.6',
                        color: '#475569',
                      },
                      mobile: {
                        fontSize: '15px',
                      },
                    },
                  },
                  {
                    id: 'cnt_hero_actions',
                    type: 'Container',
                    props: {
                      label: 'Hero CTA Row',
                      layoutMode: 'flex',
                    },
                    styles: {
                      base: {
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: '12px',
                        marginTop: '8px',
                      },
                    },
                    children: [
                      {
                        id: 'btn_hero_primary',
                        type: 'Button',
                        props: {
                          label: 'Explore Systems',
                          href: '#pricing',
                          variant: 'primary',
                          openInNewTab: false,
                          cmsBinding: {
                            collection: 'site',
                            field: 'ctaPrimary',
                            fallback: 'Explore Systems',
                          },
                        },
                        styles: {
                          base: {
                            fontFamily: 'body',
                            fontSize: '14px',
                            fontWeight: '600',
                            borderRadius: '8px',
                          },
                        },
                      },
                      {
                        id: 'btn_hero_secondary',
                        type: 'Button',
                        props: {
                          label: 'Read Architecture',
                          href: '#features',
                          variant: 'outline',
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
                      },
                    ],
                  },
                ],
              },
              {
                id: 'img_hero_studio',
                type: 'Image',
                props: {
                  src: '/src/assets/images/hero_studio_canvas_1797516283425.jpg',
                  alt: 'Architectural studio workstation running modular layout grid',
                  objectFit: 'cover',
                  aspectRatio: '16/9',
                },
                styles: {
                  base: {
                    width: '100%',
                    borderRadius: '12px',
                    boxShadow: 'lg',
                  },
                },
              },
            ],
          },
        ],
      },
      {
        id: 'sec_metrics',
        type: 'Section',
        props: {
          label: 'Performance Metrics',
          htmlTag: 'section',
        },
        styles: {
          base: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '56px',
            paddingBottom: '56px',
            paddingLeft: '48px',
            paddingRight: '48px',
            backgroundColor: '#ffffff',
          },
          mobile: {
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        },
        children: [
          {
            id: 'cnt_metrics_grid',
            type: 'Container',
            props: {
              label: 'Metrics 3-Column Grid',
              layoutMode: 'grid',
            },
            styles: {
              base: {
                display: 'grid',
                gridColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '24px',
                width: '100%',
                maxWidth: '1120px',
              },
              tablet: {
                gridColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '16px',
              },
              mobile: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '16px',
              },
            },
            children: [
              {
                id: 'cmp_metric_1',
                type: 'CustomComponent',
                props: {
                  componentName: 'FeatureMetric',
                  componentProps: {
                    value: '0.4 ms',
                    label: 'O(1) Node Update Latency',
                    detail: 'Normalized AST store patches single nodes without deep tree clones.',
                  },
                },
                styles: { base: { width: '100%' } },
              },
              {
                id: 'cmp_metric_2',
                type: 'CustomComponent',
                props: {
                  componentName: 'FeatureMetric',
                  componentProps: {
                    value: '3 Tiers',
                    label: 'Cascading Breakpoints',
                    detail: 'Desktop base styles cascade cleanly into tablet and mobile overrides.',
                  },
                },
                styles: { base: { width: '100%' } },
              },
              {
                id: 'cmp_metric_3',
                type: 'CustomComponent',
                props: {
                  componentName: 'FeatureMetric',
                  componentProps: {
                    value: '100%',
                    label: 'Zod Schema Verified',
                    detail: 'Every AI-generated layout is strictly validated before canvas hydration.',
                  },
                },
                styles: { base: { width: '100%' } },
              },
            ],
          },
        ],
      },
      {
        id: 'sec_feature_split',
        type: 'Section',
        props: {
          label: 'CMS Architecture Split',
          htmlTag: 'section',
        },
        styles: {
          base: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: '64px',
            paddingBottom: '64px',
            paddingLeft: '48px',
            paddingRight: '48px',
            backgroundColor: '#f8fafc',
          },
          mobile: {
            paddingTop: '40px',
            paddingBottom: '40px',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        },
        children: [
          {
            id: 'cnt_feature_split',
            type: 'Container',
            props: {
              label: 'Feature Split Row',
              layoutMode: 'grid',
            },
            styles: {
              base: {
                display: 'grid',
                gridColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '48px',
                alignItems: 'center',
                width: '100%',
                maxWidth: '1120px',
              },
              tablet: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '32px',
              },
              mobile: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '24px',
              },
            },
            children: [
              {
                id: 'img_feature_grid',
                type: 'Image',
                props: {
                  src: '/src/assets/images/feature_workspace_preview_1797516284146.jpg',
                  alt: 'Modular grid cards and precision aluminum control dial',
                  objectFit: 'cover',
                  aspectRatio: '4/3',
                },
                styles: {
                  base: {
                    width: '100%',
                    borderRadius: '12px',
                    boxShadow: 'md',
                  },
                },
              },
              {
                id: 'cnt_feature_text',
                type: 'Container',
                props: {
                  label: 'Feature Copy Stack',
                  layoutMode: 'flex',
                },
                styles: {
                  base: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  },
                },
                children: [
                  {
                    id: 'txt_feature_title',
                    type: 'Text',
                    props: {
                      content: 'Typed components meet visual freedom.',
                      variant: 'h2',
                    },
                    styles: {
                      base: {
                        fontFamily: 'display',
                        fontSize: '32px',
                        fontWeight: '700',
                        lineHeight: '1.2',
                        color: '#0f172a',
                      },
                      mobile: {
                        fontSize: '26px',
                      },
                    },
                  },
                  {
                    id: 'txt_feature_body',
                    type: 'Text',
                    props: {
                      content:
                        'Drop registered React components directly alongside primitive layout containers. Every prop and responsive override stays bound to a clean, portable JSON document.',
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
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'sec_pricing',
        type: 'Section',
        props: {
          label: 'Pricing Tiers',
          htmlTag: 'section',
        },
        styles: {
          base: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '40px',
            paddingTop: '72px',
            paddingBottom: '72px',
            paddingLeft: '48px',
            paddingRight: '48px',
            backgroundColor: '#ffffff',
          },
          mobile: {
            paddingTop: '48px',
            paddingBottom: '48px',
            paddingLeft: '20px',
            paddingRight: '20px',
            gap: '28px',
          },
        },
        children: [
          {
            id: 'cnt_pricing_header',
            type: 'Container',
            props: {
              label: 'Pricing Header',
              layoutMode: 'flex',
            },
            styles: {
              base: {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
                maxWidth: '640px',
              },
            },
            children: [
              {
                id: 'txt_pricing_h2',
                type: 'Text',
                props: {
                  content: 'Predictable plans for every publishing team',
                  variant: 'h2',
                },
                styles: {
                  base: {
                    fontFamily: 'display',
                    fontSize: '34px',
                    fontWeight: '700',
                    lineHeight: '1.15',
                    textAlign: 'center',
                    color: '#0f172a',
                  },
                  mobile: {
                    fontSize: '26px',
                  },
                },
              },
              {
                id: 'txt_pricing_sub',
                type: 'Text',
                props: {
                  content:
                    'Start with structured landing pages and scale to multi-brand CMS workspaces.',
                  variant: 'p',
                },
                styles: {
                  base: {
                    fontFamily: 'body',
                    fontSize: '16px',
                    lineHeight: '1.5',
                    textAlign: 'center',
                    color: '#475569',
                  },
                },
              },
            ],
          },
          {
            id: 'cnt_pricing_grid',
            type: 'Container',
            props: {
              label: 'Pricing Cards Grid',
              layoutMode: 'grid',
            },
            styles: {
              base: {
                display: 'grid',
                gridColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '24px',
                width: '100%',
                maxWidth: '1120px',
                alignItems: 'stretch',
              },
              tablet: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '20px',
              },
              mobile: {
                gridColumns: 'repeat(1, minmax(0, 1fr))',
                gap: '16px',
              },
            },
            children: [
              {
                id: 'cmp_plan_starter',
                type: 'CustomComponent',
                props: {
                  componentName: 'PricingCard',
                  componentProps: {
                    planName: 'Starter',
                    audience: 'For early-stage teams',
                    price: '$29',
                    cadence: '/ month',
                    features: '5 published pages · 3 custom components · JSON export',
                    ctaLabel: 'Start Starter',
                    highlighted: false,
                  },
                },
                styles: { base: { width: '100%' } },
              },
              {
                id: 'cmp_plan_growth',
                type: 'CustomComponent',
                props: {
                  componentName: 'PricingCard',
                  componentProps: {
                    planName: 'Studio Pro',
                    audience: 'For scaling operations',
                    price: '$79',
                    cadence: '/ month',
                    features: 'Unlimited pages · Live CMS bindings · AI page synthesis',
                    ctaLabel: 'Choose Studio Pro',
                    highlighted: true,
                  },
                },
                styles: { base: { width: '100%' } },
              },
              {
                id: 'cmp_plan_enterprise',
                type: 'CustomComponent',
                props: {
                  componentName: 'PricingCard',
                  componentProps: {
                    planName: 'Enterprise',
                    audience: 'For multi-brand orgs',
                    price: '$199',
                    cadence: '/ month',
                    features: 'Custom registries · Version audit log · Dedicated SLA',
                    ctaLabel: 'Contact Sales',
                    highlighted: false,
                  },
                },
                styles: { base: { width: '100%' } },
              },
            ],
          },
        ],
      },
    ],
  },
};
