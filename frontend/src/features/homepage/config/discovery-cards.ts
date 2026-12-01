export interface DiscoveryCardData {
  id: string;
  category: string;
  title: string;
  image: { src: string; width: number; height: number; alt: string };
  links: ReadonlyArray<{ label: string; href: string }>;
}

export const discoveryCards: readonly DiscoveryCardData[] = [
  {
    id: 'printers',
    category: '3D Printers',
    title: 'Powerful Tools for Makers',
    image: {
      src: '/images/banner-below/quick-link-1920-en_u34dio4f2z.jpg',
      width: 5072,
      height: 1800,
      alt: 'Bambu Lab enclosed and open-frame 3D printer lineup',
    },
    links: [
      {
        label: 'Buy now',
        href: '/categories/3d-printer',
      },
      { label: 'Compare all', href: '/compare' },
    ],
  },
  {
    id: 'filaments',
    category: 'Filaments',
    title: 'High-Quality 3D Printing Materials',
    image: {
      src: '/images/banner-below/Filament-pc.jpg',
      width: 3804,
      height: 1350,
      alt: 'Orange, white, turquoise, blue, and pink filament spools with blue printed shoes',
    },
    links: [
      {
        label: 'Buy now',
        href: '/categories/filament',
      },
      { label: 'Explore', href: '/filament' },
    ],
  },
  {
    id: 'makerworld',
    category: 'MakerWorld',
    title: 'Download Premium Models',
    image: {
      src: '/images/banner-below/MW_PC-EN-139c8d33e2ed.jpg',
      width: 2536,
      height: 900,
      alt: 'MakerWorld models including a helmet, bird, bicycle saddle, shoes, and a phone showing the model library',
    },
    links: [{ label: 'Learn more', href: '/community' }],
  },
  {
    id: 'makers-supply',
    category: 'Maker’s Supply',
    title: 'Non-Printed Parts to Enrich Your Models',
    image: {
      src: '/images/banner-below/MS-PC.jpg',
      width: 3804,
      height: 1350,
      alt: 'Wireless mouse, electronics, hardware, and components for MakerWorld projects',
    },
    links: [
      {
        label: 'Buy now',
        href: '/categories/makers-supply',
      },
    ],
  },
];
