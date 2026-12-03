import { createId } from '../engine/treeOps.ts';
import { SiteElement, SitePage, SiteProject, ThemeTokens, WebsiteTemplate } from '../types/siteforge.ts';
import {
  COMPONENT_LIBRARY,
  DEFAULT_BREAKPOINTS,
  GENERATED_IMAGES,
  makeButton,
  makeFormField,
  makeHeading,
  makeImage,
  makeParagraph,
  THEME_PRESETS,
} from './components.ts';

function buildNavbar(
  brand: string,
  items: { label: string; href: string; sub?: { label: string; href: string }[] }[],
  ctaLabel: string,
  ctaHref: string
): SiteElement {
  return {
    id: createId('nav'),
    name: 'Navigation Bar',
    type: 'navbar',
    tag: 'header',
    content: brand,
    attributes: {},
    styles: {
      width: '100%',
      padding: '18px 24px',
      backgroundColor: 'var(--sf-bg)',
      borderWidth: '0 0 1px 0',
      borderStyle: 'solid',
      borderColor: 'var(--sf-border)',
      color: 'var(--sf-text)',
    },
    responsiveStyles: {},
    navItems: items.map((item) => ({
      id: createId('ni'),
      label: item.label,
      href: item.href,
      children: item.sub?.map((s) => ({ id: createId('sub'), label: s.label, href: s.href })),
    })),
    settings: { ctaLabel, ctaHref },
    children: [],
  };
}

function buildFooter(brand: string, note: string): SiteElement {
  return {
    id: createId('ftr'),
    name: 'Footer',
    type: 'footer',
    tag: 'footer',
    attributes: {},
    styles: {
      width: '100%',
      padding: '44px 24px',
      backgroundColor: 'var(--sf-surface)',
      borderWidth: '1px 0 0 0',
      borderStyle: 'solid',
      borderColor: 'var(--sf-border)',
      display: 'flex',
      justifyContent: 'center',
    },
    responsiveStyles: {},
    children: [
      {
        id: createId('con'),
        name: 'Footer Content',
        type: 'container',
        tag: 'div',
        attributes: {},
        styles: {
          width: '100%',
          maxWidth: '1120px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        },
        responsiveStyles: {},
        children: [makeHeading(brand, 'h3', '16px'), makeParagraph(note)],
      },
    ],
  };
}

function buildSection(
  name: string,
  children: SiteElement[],
  surface: 'bg' | 'surface' = 'bg',
  idAttr?: string
): SiteElement {
  return {
    id: createId('sec'),
    name,
    type: 'section',
    tag: 'section',
    attributes: idAttr ? { id: idAttr } : {},
    styles: {
      width: '100%',
      padding: '72px 24px',
      backgroundColor: surface === 'surface' ? 'var(--sf-surface)' : 'var(--sf-bg)',
      display: 'flex',
      justifyContent: 'center',
    },
    responsiveStyles: { mobile: { padding: '44px 16px' } },
    children: [
      {
        id: createId('con'),
        name: `${name} Container`,
        type: 'container',
        tag: 'div',
        attributes: {},
        styles: {
          width: '100%',
          maxWidth: '1120px',
          display: 'flex',
          flexDirection: 'column',
          gap: '28px',
        },
        responsiveStyles: {},
        children,
      },
    ],
  };
}

function buildSplitHero(
  headline: string,
  subcopy: string,
  primaryCta: string,
  secondaryCta: string,
  imageUrl: string,
  imageAlt: string
): SiteElement {
  return {
    id: createId('hro'),
    name: 'Hero Section',
    type: 'hero',
    tag: 'section',
    attributes: {},
    styles: {
      width: '100%',
      padding: '76px 24px',
      backgroundColor: 'var(--sf-bg)',
      display: 'flex',
      justifyContent: 'center',
    },
    responsiveStyles: { mobile: { padding: '44px 16px' } },
    children: [
      {
        id: createId('col'),
        name: 'Hero Split',
        type: 'columns',
        tag: 'div',
        attributes: {},
        styles: {
          width: '100%',
          maxWidth: '1120px',
          display: 'grid',
          gridTemplateColumns: '1.05fr 0.95fr',
          gap: '48px',
          alignItems: 'center',
        },
        responsiveStyles: { tablet: { gridTemplateColumns: '1fr', gap: '28px' } },
        children: [
          {
            id: createId('con'),
            name: 'Hero Copy',
            type: 'container',
            tag: 'div',
            attributes: {},
            styles: { display: 'flex', flexDirection: 'column', gap: '20px' },
            responsiveStyles: {},
            children: [
              makeHeading(headline, 'h1', '48px'),
              makeParagraph(subcopy),
              {
                id: createId('con'),
                name: 'Hero Actions',
                type: 'container',
                tag: 'div',
                attributes: {},
                styles: { display: 'flex', flexWrap: 'wrap', gap: '12px', margin: '6px 0 0 0' },
                responsiveStyles: {},
                children: [
                  makeButton(primaryCta, 'primary', '#contact'),
                  makeButton(secondaryCta, 'secondary', '#work'),
                ],
              },
            ],
          },
          makeImage(imageUrl, imageAlt, '430px'),
        ],
      },
    ],
  };
}

function buildCardsGrid(
  cols: 2 | 3,
  cards: { title: string; body: string; meta?: string }[]
): SiteElement {
  return {
    id: createId('col'),
    name: `${cols}-Column Cards`,
    type: 'columns',
    tag: 'div',
    attributes: {},
    styles: {
      width: '100%',
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      gap: '24px',
    },
    responsiveStyles: { tablet: { gridTemplateColumns: '1fr' } },
    children: cards.map((card) => ({
      id: createId('crd'),
      name: card.title,
      type: 'card',
      tag: 'article',
      attributes: {},
      styles: {
        padding: '28px',
        backgroundColor: 'var(--sf-bg)',
        borderRadius: '14px',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--sf-border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      },
      responsiveStyles: {},
      interaction: { hoverEffect: 'lift', transitionMs: 180 },
      children: [
        ...(card.meta
          ? [
              {
                id: createId('par'),
                name: 'Meta',
                type: 'paragraph' as const,
                tag: 'p',
                content: card.meta,
                attributes: {},
                styles: {
                  fontSize: '13px',
                  fontWeight: '500',
                  color: 'var(--sf-primary)',
                  margin: '0',
                },
                responsiveStyles: {},
                children: [],
              },
            ]
          : []),
        makeHeading(card.title, 'h3', '20px'),
        makeParagraph(card.body),
      ],
    })),
  };
}

function makeProjectShell(
  name: string,
  slug: string,
  description: string,
  templateId: string,
  theme: ThemeTokens,
  pages: SitePage[]
): SiteProject {
  const now = new Date().toISOString();
  return {
    slug,
    name,
    description,
    templateId,
    createdAt: now,
    updatedAt: now,
    theme: { ...theme },
    breakpoints: { ...DEFAULT_BREAKPOINTS },
    pages,
    assets: [],
    customComponents: [],
  };
}

export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
  // 1. Portfolio
  {
    id: 'portfolio',
    name: 'Portfolio',
    category: 'Creative',
    description: 'Editorial portfolio with selected case studies, bio page, and validated inquiry form.',
    previewImage: GENERATED_IMAGES.portfolioHero,
    accentColor: '#6D28D9',
    createProject: (name, slug) => {
      const contact = COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create();
      const nav = buildNavbar(
        name,
        [
          { label: 'Home', href: '#page:index' },
          { label: 'Work', href: '#work' },
          { label: 'About', href: '#page:about' },
          { label: 'Contact', href: '#contact' },
        ],
        'Book Inquiry',
        '#contact'
      );
      const footer = buildFooter(name, '© 2026 Independent Design Practice · Zurich');
      return makeProjectShell(
        name,
        slug,
        'Architectural & digital product design portfolio.',
        'portfolio',
        THEME_PRESETS[0],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Design Portfolio`,
            description: 'Selected brand, spatial, and digital design case studies.',
            elements: [
              nav,
              buildSplitHero(
                'Quiet digital products with architectural clarity',
                'Clara Vance partners with design-led founders to craft cohesive visual identities, editorial websites, and tactile product systems.',
                'Start a Project',
                'Selected Work',
                GENERATED_IMAGES.portfolioHero,
                'Minimalist design studio desk with ceramics and light'
              ),
              buildSection(
                'Selected Works',
                [
                  makeHeading('Selected Works', 'h2', '32px'),
                  buildCardsGrid(2, [
                    {
                      meta: 'Brand & Web · 2026',
                      title: '01. Solis Acoustic Instruments',
                      body: 'Complete e-commerce architecture and tactile packaging system for a Copenhagen audio workshop.',
                    },
                    {
                      meta: 'Editorial Platform · 2025',
                      title: '02. Kunsthalle Archive',
                      body: 'Searchable digital exhibition catalogue designed for effortless reading across desktop and tablet.',
                    },
                    {
                      meta: 'Design System · 2025',
                      title: '03. Vespera Mobility',
                      body: 'Multi-brand token library unifying 42 product screens and marketing surfaces.',
                    },
                    {
                      meta: 'Art Direction · 2025',
                      title: '04. Atelier Nori Ceramics',
                      body: 'Lookbook and wholesale portal highlighting raw stoneware textures and seasonal collections.',
                    },
                  ]),
                ],
                'surface',
                'work'
              ),
              contact,
              footer,
            ],
          },
          {
            id: createId('pg'),
            name: 'About',
            slug: 'about',
            title: `About — ${name}`,
            description: 'Practice philosophy, studio background, and recognition.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Home', href: '#page:index' },
                  { label: 'About', href: '#page:about' },
                ],
                'Get in Touch',
                '#page:index'
              ),
              buildSplitHero(
                'Design grounded in typography and proportion',
                'Over twelve years leading visual direction for cultural institutions and independent technology companies across Europe.',
                'View Home',
                'Download CV',
                GENERATED_IMAGES.avatarDirector,
                'Creative director portrait'
              ),
              buildFooter(name, '© 2026 Independent Design Practice'),
            ],
          },
        ]
      );
    },
  },

  // 2. Business
  {
    id: 'business',
    name: 'Business',
    category: 'Corporate',
    description: 'Modern advisory and B2B company website with services grid, testimonials, and contact.',
    previewImage: GENERATED_IMAGES.businessHero,
    accentColor: '#5B21B6',
    createProject: (name, slug) => {
      const testimonials = COMPONENT_LIBRARY.find((c) => c.id === 'testimonials')!.create();
      const contact = COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create();
      return makeProjectShell(
        name,
        slug,
        'Strategic operations and advisory firm website.',
        'business',
        THEME_PRESETS[3],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Strategic Advisory`,
            description: 'Helping mid-market enterprises modernize operations and scale cleanly.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Home', href: '#page:index' },
                  {
                    label: 'Advisory',
                    href: '#services',
                    sub: [
                      { label: 'Operational Audits', href: '#services' },
                      { label: 'Market Expansion', href: '#services' },
                    ],
                  },
                  { label: 'Clients', href: '#testimonials' },
                  { label: 'Contact', href: '#contact' },
                ],
                'Schedule Briefing',
                '#contact'
              ),
              buildSplitHero(
                'Operational clarity for scaling organizations',
                'Veridian Advisory pairs financial rigor with practical execution across supply chain, digital transformation, and European market expansion.',
                'Request Briefing',
                'Our Practice',
                GENERATED_IMAGES.businessHero,
                'Sunlit limestone corporate atrium'
              ),
              buildSection(
                'Core Capabilities',
                [
                  makeHeading('Core Capabilities', 'h2', '32px'),
                  buildCardsGrid(3, [
                    {
                      meta: '01 · Operations',
                      title: 'Supply Chain Architecture',
                      body: 'End-to-end resilience modeling that reduced lead times by 28% across 14 partner facilities.',
                    },
                    {
                      meta: '02 · Finance',
                      title: 'Capital Planning',
                      body: 'Multi-year scenario modeling and treasury readiness for cross-border expansion.',
                    },
                    {
                      meta: '03 · Leadership',
                      title: 'Executive Alignment',
                      body: 'Quarterly operating rhythms and KPI governance tailored to distributed leadership teams.',
                    },
                  ]),
                ],
                'surface',
                'services'
              ),
              testimonials,
              contact,
              buildFooter(name, '© 2026 Veridian Advisory Group · Frankfurt · Zurich'),
            ],
          },
        ]
      );
    },
  },

  // 3. Agency
  {
    id: 'agency',
    name: 'Agency',
    category: 'Studio',
    description: 'Creative agency showcase featuring studio photography, capabilities, pricing, and inquiry.',
    previewImage: GENERATED_IMAGES.agencyHero,
    accentColor: '#7E22CE',
    createProject: (name, slug) => {
      const pricing = COMPONENT_LIBRARY.find((c) => c.id === 'pricing')!.create();
      const testimonials = COMPONENT_LIBRARY.find((c) => c.id === 'testimonials')!.create();
      return makeProjectShell(
        name,
        slug,
        'Creative brand and web engineering agency.',
        'agency',
        THEME_PRESETS[0],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Creative Studio`,
            description: 'Brand systems, visual direction, and frontend engineering.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Work', href: '#work' },
                  { label: 'Pricing', href: '#pricing' },
                  { label: 'Clients', href: '#testimonials' },
                ],
                'Book Discovery',
                '#pricing'
              ),
              buildSplitHero(
                'We craft digital brands built to outlast trends',
                'Atelier Kova brings brand strategists, visual designers, and frontend engineers into a single dedicated sprint team.',
                'Explore Packages',
                'Recent Launches',
                GENERATED_IMAGES.agencyHero,
                'Creative agency interior with travertine table'
              ),
              buildSection(
                'Studio Services',
                [
                  makeHeading('What We Ship', 'h2', '32px'),
                  buildCardsGrid(3, [
                    {
                      title: 'Identity & Guidelines',
                      body: 'Typography, color architecture, and comprehensive brand manuals ready for print and screen.',
                    },
                    {
                      title: 'Web Design & Code',
                      body: 'Bespoke responsive marketing websites exported as lean, ultra-fast HTML and CSS.',
                    },
                    {
                      title: 'Design Systems',
                      body: 'Reusable component libraries documented cleanly for internal product teams.',
                    },
                  ]),
                ],
                'surface',
                'work'
              ),
              pricing,
              testimonials,
              buildFooter(name, '© 2026 Atelier Kova Studio · Berlin'),
            ],
          },
        ]
      );
    },
  },

  // 4. Product Landing Page
  {
    id: 'product',
    name: 'Product Landing Page',
    category: 'Launch',
    description: 'High-impact hardware/product launch page with hero shot, engineering specs, pricing, and pre-order form.',
    previewImage: GENERATED_IMAGES.productHero,
    accentColor: '#6D28D9',
    createProject: (name, slug) => {
      const pricing = COMPONENT_LIBRARY.find((c) => c.id === 'pricing')!.create();
      const contact = COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create();
      return makeProjectShell(
        name,
        slug,
        'Product launch showcase for Auralis One wireless acoustic speaker.',
        'product',
        THEME_PRESETS[5],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Auralis One`,
            description: 'Precision wireless acoustic architecture machined from aluminum and matte ceramic.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Overview', href: '#page:index' },
                  { label: 'Acoustics', href: '#specs' },
                  { label: 'Editions', href: '#pricing' },
                  { label: 'Reserve', href: '#contact' },
                ],
                'Pre-Order',
                '#contact'
              ),
              buildSplitHero(
                'Pure room-filling sound in machined aluminum',
                'Auralis One combines custom dual-force woofers, room-adaptive acoustic calibration, and zero-compression wireless playback.',
                'Reserve Batch 02',
                'Acoustic Specs',
                GENERATED_IMAGES.productHero,
                'Auralis One matte white wireless speaker on limestone plinth'
              ),
              buildSection(
                'Acoustic Engineering',
                [
                  makeHeading('Engineered Without Compromise', 'h2', '32px'),
                  buildCardsGrid(3, [
                    {
                      meta: '32Hz – 24kHz',
                      title: 'Studio-Grade Range',
                      body: 'Custom waveguides deliver balanced imaging across rooms up to 85 square meters.',
                    },
                    {
                      meta: '24-Hour Battery',
                      title: 'Untethered Listening',
                      body: 'USB-C fast charging reaches 80% capacity in 40 minutes with replaceable battery architecture.',
                    },
                    {
                      meta: 'Anodized Alloy',
                      title: 'Built for Decades',
                      body: 'Bead-blasted aluminum enclosure paired with acoustic mineral composite baffling.',
                    },
                  ]),
                ],
                'surface',
                'specs'
              ),
              pricing,
              contact,
              buildFooter(name, '© 2026 Auralis Acoustics · Stockholm'),
            ],
          },
        ]
      );
    },
  },

  // 5. Restaurant
  {
    id: 'restaurant',
    name: 'Restaurant',
    category: 'Hospitality',
    description: 'Fine dining website with culinary photography, seasonal tasting menu, and reservation inquiry form.',
    previewImage: GENERATED_IMAGES.restaurantHero,
    accentColor: '#BE185D',
    createProject: (name, slug) => {
      const form: SiteElement = {
        id: createId('frm'),
        name: 'Reservation Inquiry Form',
        type: 'form',
        tag: 'form',
        attributes: {},
        styles: {
          width: '100%',
          maxWidth: '580px',
          padding: '28px',
          backgroundColor: 'var(--sf-surface)',
          borderRadius: '14px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--sf-border)',
          display: 'flex',
          flexDirection: 'column',
        },
        responsiveStyles: {},
        children: [
          makeFormField('text', 'Guest Name', 'guestName', 'Julien Moreau', true),
          makeFormField('email', 'Email Address', 'email', 'guest@example.com', true),
          makeFormField('number', 'Party Size', 'guests', '2', true),
          makeFormField('select', 'Seating Preference', 'seating', '', true, [
            'Main Dining Room',
            'Chef Counter',
            'Private Salon',
          ]),
          makeFormField('textarea', 'Dietary Notes', 'notes', 'Allergies or celebration notes...'),
          makeFormField('submit', 'Request Table', 'submit'),
        ],
      };

      return makeProjectShell(
        name,
        slug,
        'Seasonal tasting menu and hospitality showcase.',
        'restaurant',
        THEME_PRESETS[1],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Seasonal Dining`,
            description: 'Contemporary seasonal gastronomy in the heart of Lyon.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Home', href: '#page:index' },
                  { label: 'Menu', href: '#menu' },
                  { label: 'Reservations', href: '#contact' },
                ],
                'Book a Table',
                '#contact'
              ),
              buildSplitHero(
                'Seasonal craft rooted in harvest and fire',
                'Maison Sorel celebrates regional growers with an eight-course autumn tasting menu served Wednesday through Sunday.',
                'Request a Table',
                'View Tasting Menu',
                GENERATED_IMAGES.restaurantHero,
                'Artisan plated seasonal dish on charcoal stoneware'
              ),
              buildSection(
                'Autumn Tasting Menu',
                [
                  makeHeading('Autumn Tasting Menu', 'h2', '32px'),
                  buildCardsGrid(2, [
                    {
                      meta: 'First Course',
                      title: 'Charred Heirloom Carrot & Chanterelle',
                      body: 'Roasted carrot purée, wild forest chanterelles, toasted pumpkin seed praline, nasturtium leaf.',
                    },
                    {
                      meta: 'Main Course',
                      title: 'Dry-Aged Duck Breast & Blackberry Jus',
                      body: 'Fourteen-day aged duck seared crisp over grapevine embers, late-harvest blackberries, thyme oil.',
                    },
                    {
                      meta: 'Cheese Course',
                      title: 'Aged Comté & Buckwheat Brioche',
                      body: '36-month cellar Comté paired with warm laminated buckwheat brioche and orchard pear.',
                    },
                    {
                      meta: 'Dessert',
                      title: 'Smoked Fig & Lavender Honey Tart',
                      body: 'Crisp almond pastry, roasted black figs, cultured cream, and wild Provençal lavender honey.',
                    },
                  ]),
                ],
                'surface',
                'menu'
              ),
              buildSection(
                'Reservations',
                [
                  makeHeading('Reserve Your Evening', 'h2', '32px'),
                  makeParagraph('Dinner service Wednesday – Sunday, 18:30 to 22:30. 14 Rue Saint-Jean, Lyon.'),
                  form,
                ],
                'bg',
                'contact'
              ),
              buildFooter(name, '© 2026 Maison Sorel · Wine Pairing Available'),
            ],
          },
        ]
      );
    },
  },

  // 6. Blog
  {
    id: 'blog',
    name: 'Blog',
    category: 'Editorial',
    description: 'Clean literary & design journal with featured articles grid and newsletter sign-up.',
    previewImage: GENERATED_IMAGES.portfolioHero,
    accentColor: '#4C1D95',
    createProject: (name, slug) =>
      makeProjectShell(
        name,
        slug,
        'Editorial publication and essay archive.',
        'blog',
        THEME_PRESETS[2],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Essays & Notes`,
            description: 'Essays on architecture, typography, and humane software.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Essays', href: '#essays' },
                  { label: 'Archive', href: '#essays' },
                  { label: 'Subscribe', href: '#contact' },
                ],
                'Subscribe',
                '#contact'
              ),
              buildSplitHero(
                'Essays on slow craft, grids, and durable software',
                'Weekly dispatches examining how visual hierarchy, quiet tools, and deliberate constraints shape enduring digital work.',
                'Read Latest Issue',
                'Join Dispatch',
                GENERATED_IMAGES.portfolioHero,
                'Minimalist desk with journal and natural light'
              ),
              buildSection(
                'Recent Essays',
                [
                  makeHeading('Recent Essays', 'h2', '32px'),
                  buildCardsGrid(3, [
                    {
                      meta: 'Typography · 6 min read',
                      title: 'Why Tabular Figures Transform Interfaces',
                      body: 'How small numerical alignment decisions eliminate visual jitter across dense analytical tools.',
                    },
                    {
                      meta: 'Architecture · 8 min read',
                      title: 'Local-First Files and Digital Longevity',
                      body: 'Why storing plain JSON and static HTML on disk outlives proprietary cloud formats.',
                    },
                    {
                      meta: 'Color Theory · 5 min read',
                      title: 'The Quiet Restraint of Lavender Neutrals',
                      body: 'Using subtle tinted grays to establish hierarchy without shouting for attention.',
                    },
                  ]),
                ],
                'surface',
                'essays'
              ),
              COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create(),
              buildFooter(name, '© 2026 The Quiet Form Journal · Published Weekly'),
            ],
          },
        ]
      ),
  },

  // 7. Personal Website
  {
    id: 'personal',
    name: 'Personal Website',
    category: 'Profile',
    description: 'Warm personal homepage featuring editorial portrait, experience highlights, and contact.',
    previewImage: GENERATED_IMAGES.avatarDirector,
    accentColor: '#6D28D9',
    createProject: (name, slug) =>
      makeProjectShell(
        name,
        slug,
        'Personal website, biography, and speaking inquiries.',
        'personal',
        THEME_PRESETS[0],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Personal Site`,
            description: 'Product leader, writer, and advisor based in Oslo.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'About', href: '#page:index' },
                  { label: 'Experience', href: '#work' },
                  { label: 'Speaking', href: '#contact' },
                ],
                'Say Hello',
                '#contact'
              ),
              buildSplitHero(
                'Hello, I am Maren Solberg — design advisor & writer',
                'I help early-stage product teams establish calm design practices, hire founding designers, and ship cohesive systems.',
                'Get in Touch',
                'Read Bio',
                GENERATED_IMAGES.avatarDirector,
                'Studio portrait of Maren Solberg'
              ),
              buildSection(
                'Selected Roles & Talks',
                [
                  makeHeading('Selected Milestones', 'h2', '32px'),
                  buildCardsGrid(2, [
                    {
                      meta: '2022 – Present · Advisor',
                      title: 'Independent Design Partner',
                      body: 'Advising 18 European startups on product craft, executive design reviews, and brand launches.',
                    },
                    {
                      meta: '2018 – 2022 · VP Design',
                      title: 'Fjord Analytics',
                      body: 'Grew the multidisciplinary design and research group from 4 to 26 people across Oslo and London.',
                    },
                  ]),
                ],
                'surface',
                'work'
              ),
              COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create(),
              buildFooter(name, '© 2026 Maren Solberg · Oslo, Norway'),
            ],
          },
        ]
      ),
  },

  // 8. Educational Website
  {
    id: 'educational',
    name: 'Educational Website',
    category: 'Learning',
    description: 'Course & academy website with structured curriculum cards, student proof, and enrollment form.',
    previewImage: GENERATED_IMAGES.agencyHero,
    accentColor: '#7C3AED',
    createProject: (name, slug) => {
      const testimonials = COMPONENT_LIBRARY.find((c) => c.id === 'testimonials')!.create();
      const contact = COMPONENT_LIBRARY.find((c) => c.id === 'contact-section')!.create();
      return makeProjectShell(
        name,
        slug,
        'Cohort-based design engineering school and syllabus.',
        'educational',
        THEME_PRESETS[0],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Visual Systems Academy`,
            description: 'Eight-week hands-on curriculum in layout systems, CSS architecture, and typography.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Curriculum', href: '#curriculum' },
                  { label: 'Alumni', href: '#testimonials' },
                  { label: 'Enroll', href: '#contact' },
                ],
                'Apply for Fall',
                '#contact'
              ),
              buildSplitHero(
                'Master layout systems and modern frontend craft',
                'An eight-week live cohort combining weekly critiques, real-world web engineering labs, and mentored portfolio builds.',
                'Apply Now',
                'View Syllabus',
                GENERATED_IMAGES.agencyHero,
                'Design studio classroom collaboration'
              ),
              buildSection(
                '8-Week Curriculum',
                [
                  makeHeading('Curriculum Modules', 'h2', '32px'),
                  buildCardsGrid(3, [
                    {
                      meta: 'Weeks 1 – 2',
                      title: '01. Typographic Hierarchy & Rhythm',
                      body: 'Master fluid type scales, optical balance, and vertical spacing across viewports.',
                    },
                    {
                      meta: 'Weeks 3 – 5',
                      title: '02. CSS Grid & Component Systems',
                      body: 'Architect maintainable tokens, responsive grids, and accessible interactive patterns.',
                    },
                    {
                      meta: 'Weeks 6 – 8',
                      title: '03. Production Shipping Lab',
                      body: 'Build, audit, and deploy a multi-page capstone site with peer and mentor reviews.',
                    },
                  ]),
                ],
                'surface',
                'curriculum'
              ),
              testimonials,
              contact,
              buildFooter(name, '© 2026 Lumina Design Academy · Live Cohorts'),
            ],
          },
        ]
      );
    },
  },

  // 9. Documentation Website
  {
    id: 'documentation',
    name: 'Documentation Website',
    category: 'Technical',
    description: 'Clean technical documentation hub with guides, API modules, and multi-page navigation.',
    previewImage: GENERATED_IMAGES.businessHero,
    accentColor: '#5B21B6',
    createProject: (name, slug) =>
      makeProjectShell(
        name,
        slug,
        'Technical documentation portal with guides and reference pages.',
        'documentation',
        THEME_PRESETS[5],
        [
          {
            id: createId('pg'),
            name: 'Home',
            slug: 'index',
            title: `${name} — Documentation`,
            description: 'Guides, tokens, and architecture reference.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Overview', href: '#page:index' },
                  { label: 'Guides', href: '#guides' },
                  { label: 'Reference', href: '#page:reference' },
                ],
                'Quickstart',
                '#guides'
              ),
              buildSection(
                'Docs Header',
                [
                  makeHeading('Kinetix UI System Documentation', 'h1', '44px'),
                  makeParagraph(
                    'A zero-dependency CSS and HTML design architecture for fast, accessible web interfaces. Start with tokens, compose layouts, and ship standalone bundles.'
                  ),
                  {
                    id: createId('con'),
                    name: 'Docs Actions',
                    type: 'container',
                    tag: 'div',
                    attributes: {},
                    styles: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
                    responsiveStyles: {},
                    children: [
                      makeButton('Read Installation Guide', 'primary', '#guides'),
                      makeButton('Browse Reference', 'secondary', '#page:reference'),
                    ],
                  },
                ],
                'bg'
              ),
              buildSection(
                'Documentation Guides',
                [
                  makeHeading('Core Guides', 'h2', '28px'),
                  buildCardsGrid(3, [
                    {
                      meta: 'Getting Started',
                      title: '01. Project Structure',
                      body: 'Understand how index.html, style.css, and script.js are linked cleanly with relative paths.',
                    },
                    {
                      meta: 'Theming',
                      title: '02. CSS Custom Properties',
                      body: 'Override --sf-primary, --sf-surface, and typography variables to re-skin every component.',
                    },
                    {
                      meta: 'Layout',
                      title: '03. Responsive Breakpoints',
                      body: 'Configure Desktop, Laptop, Tablet, and Mobile rules using clean media queries.',
                    },
                  ]),
                ],
                'surface',
                'guides'
              ),
              buildFooter(name, '© 2026 Kinetix Open Documentation · MIT License'),
            ],
          },
          {
            id: createId('pg'),
            name: 'Reference',
            slug: 'reference',
            title: `Reference — ${name}`,
            description: 'Complete CSS token and component reference.',
            elements: [
              buildNavbar(
                name,
                [
                  { label: 'Overview', href: '#page:index' },
                  { label: 'Reference', href: '#page:reference' },
                ],
                'Back to Home',
                '#page:index'
              ),
              buildSection(
                'Token Reference',
                [
                  makeHeading('Design Token Reference', 'h1', '38px'),
                  makeParagraph(
                    'Every exported stylesheet exposes standardized CSS variables at :root so external teams can audit or extend styles predictably.'
                  ),
                  buildCardsGrid(2, [
                    {
                      meta: 'Color Tokens',
                      title: '--sf-primary & --sf-surface',
                      body: 'Controls interactive controls, surface contrast, borders, and dark charcoal body text.',
                    },
                    {
                      meta: 'Typography Tokens',
                      title: '--sf-font-heading & --sf-font-body',
                      body: 'Pairs geometric display headings with legible body prose across all viewports.',
                    },
                  ]),
                ],
                'bg'
              ),
              buildFooter(name, '© 2026 Kinetix Open Documentation'),
            ],
          },
        ]
      ),
  },
];
