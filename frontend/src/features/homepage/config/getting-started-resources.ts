export interface GettingStartedResource {
  id: string;
  title: readonly string[];
  image: { src: string; alt: string };
  link: { label: string; href: string };
}

export const gettingStartedResources: readonly GettingStartedResource[] = [
  {
    id: 'basics',
    title: ['Learn 3D Printing Basics', 'from Zero to Hero'],
    image: {
      src: '/images/New23d/first.jpg',
      alt: 'Bambu Lab printers, colorful filament spools, and finished 3D printed models',
    },
    link: { label: 'Learn more', href: '/academy' },
  },
  {
    id: 'models',
    title: ['Free Premium Models'],
    image: {
      src: '/images/New23d/2.jpg',
      alt: 'The MakerWorld model library on a phone surrounded by colorful printed birds and a mandrill',
    },
    link: { label: 'Explore', href: '/community' },
  },
  {
    id: 'filament-guide',
    title: ['Choose the Correct', 'Filaments for Your Projects'],
    image: {
      src: '/images/New23d/3.jpg',
      alt: 'A filament spool and printed component in front of a material comparison chart',
    },
    link: {
      label: 'Learn more',
      href: '/filament-guide',
    },
  },
];
