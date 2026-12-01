import type {
  NavigationItem,
  NavigationLink,
} from '../src/modules/storefront/storefront.types.js';

const main = '';
const store = '';
const image = (name: string) => '/images/navigation/' + name + '.webp';
const product = (
  label: string,
  slug: string,
  description: string,
  asset = slug,
): NavigationLink => ({
  label: 'Bambu Lab ' + label,
  href: '/products/' + slug,
  description,
  image: image(asset),
});

export const homepageNavigation: NavigationItem[] = [
  {
    id: 'products',
    label: 'Products',
    href: store + '/categories/3d-printer',
    layout: 'products',
    sectionTitle: 'Consumer 3D Printers',
    actions: [
      { label: 'Shop Now', href: store + '/categories/3d-printer' },
      { label: 'Compare Models', href: main + '/compare' },
    ],
    children: [
      product('P3C', 'p3c', 'Best Value Multi-Material Printer'),
      product('H3C', 'h3c', 'The Flagship for Multi-Material Printing'),
      product('H2 Series', 'h2d', 'Personal Manufacturing Hub'),
      product('X2D', 'x2d', 'The Dual-Nozzle 3D Printer for Everyone'),
      product('P2S', 'p2s', 'The All-Round Best Value Workhorse'),
      product('P1', 'p1', 'The Versatile Workhorse 3D Printer', 'p1s'),
      product('A2L', 'a2l', 'The Mega-Size 3D Printer for Everyone'),
      product('A1', 'a1', 'Full-size Gateway 3D Printer'),
      product(
        'A1 mini',
        'a1-mini',
        'The G.O.A.T of Entry-Level 3D Printers',
        'A1mini',
      ),
      product('X1C', 'x1', 'The Flagship CoreXY 3D Printer', 'X1C'),
    ],
  },
  {
    id: 'filaments',
    label: 'Filaments',
    href: store + '/categories/filament',
    layout: 'features',
    children: [
      {
        label: 'Shop Filaments',
        href: store + '/categories/filament',
        image: image('filaments'),
        description:
          'Get the best deals on premium filaments at the Bambu Official Store',
        cta: 'Buy Now',
      },
      {
        label: 'Filament Guide',
        href: main + '/filament-guide',
        image: image('guide'),
        description:
          'A comprehensive guide to help you choose the right filament for your specific use case',
        cta: 'Learn More',
      },
    ],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    href: store + '/categories/accessories',
  },
  {
    id: 'software',
    label: 'Software',
    href: main + '/download',
    layout: 'features',
    children: [
      {
        label: 'Bambu Studio',
        href: main + '/download/studio',
        image: image('BambuStudio'),
        description:
          'All-in-one PC software for you to browse, edit, slice and print 3D models',
      },
      {
        label: 'Bambu Handy',
        href: main + '/download/app',
        image: image('BambuHandy'),
        description:
          'Powerful mobile APP to access MakerWorld, remote control & monitor your printers',
      },
      {
        label: 'Bambu Suite',
        href: main + '/download/suite',
        image: image('suite'),
        description:
          'Powerful PC software for laser engraving, blade cutting, pen drawing in one workflow',
      },
      {
        label: 'Bambu Scan',
        href: main + '/download/scan',
        image: image('scan'),
        description:
          'All-in-one software for 3D scanning, mesh processing, and measurement.',
      },
      {
        label: 'Bambu Farm Manager',
        href: main + '/download/farm-manager',
        image: '/images/navigation/farm.svg',
        description:
          'Print farm management software designed to optimize and simplify fleet operations',
      },
      {
        label: 'Bambu Connect (Beta)',
        href: main + '/download/bambu-connect',
        image: image('connect'),
        description:
          'An intuitive and efficient tool designed to seamlessly link with Bambu Lab 3D printers.',
      },
      {
        label: 'CyberBrick',
        href: main + '/download/cyberbrick',
        image: image('cyberbrick'),
        description:
          'PC and Mobile Apps for creating & configuring CyberBrick projects',
      },
    ],
  },
  {
    id: 'makerworld',
    label: 'MakerWorld',
    href: '/community',
    layout: 'features',
    children: [
      {
        label: 'MakerWorld',
        href: '/community',
        image: image('makerworld'),
        description: 'Free Premium models at your fingertips',
        cta: 'Explore',
      },
      {
        label: "Maker's Supply",
        href: store + '/categories/makers-supply',
        image: image('supply'),
        description: '1-stop shopping for all your non-printed parts needs',
        cta: 'Buy now',
      },
    ],
  },
  {
    id: 'business',
    label: 'Business & Institution',
    href: main + '/business',
    layout: 'features',
    children: [
      product(
        'H2D Pro',
        'h2d-pro',
        'Professional Dual-Nozzle 3D Printing Solution',
      ),
      product(
        'X1E',
        'x1e',
        'For Professionals and Engineering Applications.',
        'X1E',
      ),
      product(
        'Fleet Hub',
        'fleet-hub',
        'Offline Fleet Command. Seamless Enterprise Workflow.',
        'fleet',
      ),
    ],
  },
  {
    id: 'explore',
    label: 'Explore',
    href: main + '/explore',
    layout: 'editorial',
    children: [
      {
        label: 'Hobby & DIY',
        href: main + '/explore/inspirations/hobby',
        image: '/images/wcwd/wcwd2.jpg',
        group: 'Inspiration',
      },
      {
        label: 'Utility',
        href: main + '/explore/inspirations/utility',
        image: '/images/wcwd/wcwd1.jpg',
        group: 'Inspiration',
      },
      {
        label: 'STEAM Education',
        href: main + '/explore/inspirations/education',
        image: '/images/wcwd/wcwd3.jpg',
        group: 'Inspiration',
      },
      {
        label: 'Art & Fashion',
        href: main + '/explore/inspirations/art-fashion',
        image: '/images/wcwd/wcwd5.jpg',
        group: 'Inspiration',
      },
      {
        label: 'About Us',
        href: main + '/about-us',
        image: image('about'),
        group: 'Company',
      },
      {
        label: 'Contact Us',
        href: main + '/contact-us',
        image: image('contact'),
        group: 'Company',
      },
      {
        label: 'Join Us',
        href: main + '/careers',
        image: image('careers'),
        group: 'Company',
      },
      {
        label: 'Trust Center',
        href: main + '/trust-center',
        image: image('trust'),
        group: 'Company',
      },
      {
        label: "Let's Make It Fund",
        href: '/letsmakeitfund',
        image: image('fund'),
        group: 'Explore',
      },
      {
        label: 'Blog',
        href: '/blog',
        image: image('blog'),
        group: 'Explore',
      },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    href: main + '/support',
    layout: 'links',
    sectionTitle: 'How can we help?',
    children: [
      {
        label: 'Support Center',
        href: main + '/support',
        description: 'Get help with your printer and orders',
      },
      {
        label: 'Bambu Lab Academy',
        href: '/academy',
        description: 'Learn, create, and build your skills',
      },
      {
        label: 'Filament Guide',
        href: main + '/filament-guide',
        description: 'Find the right material for your project',
      },
      {
        label: 'Official Wiki',
        href: '/academy',
        description: 'Setup guides, troubleshooting and documentation',
      },
      {
        label: 'Documentation Download',
        href: main + '/download',
        description: 'Software, manuals and release notes',
      },
      {
        label: 'Community Forum',
        href: '/community',
        description: 'Ask questions and connect with other makers',
      },
    ],
  },
];
