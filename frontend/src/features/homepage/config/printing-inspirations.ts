export interface PrintingInspiration {
  id: string;
  title: string;
  description: string;
  href: string;
  image: { src: string; width: number; height: number; alt: string };
}

export const printingInspirations: readonly PrintingInspiration[] = [
  {
    id: 'everyday',
    title: 'Everyday 3D Printing',
    description: 'Use 3D printing to make your life better.',
    href: '/explore/inspirations/utility',
    image: {
      src: '/images/wcwd/wcwd1.jpg',
      width: 2484,
      height: 1500,
      alt: 'Custom colorful 3D printed organizers keeping kitchen utensils and lids in place',
    },
  },
  {
    id: 'hobby',
    title: 'Hobby & DIY',
    description: 'Enjoy your hobby more with custom parts and designs!',
    href: '/explore/inspirations/hobby',
    image: {
      src: '/images/wcwd/wcwd2.jpg',
      width: 2484,
      height: 1500,
      alt: 'A maker assembling custom orange parts for a model aircraft on a cutting mat',
    },
  },
  {
    id: 'education',
    title: 'Education & Learning',
    description: 'Bring ideas to life through hands-on learning.',
    href: '/explore/inspirations/education',
    image: {
      src: '/images/wcwd/wcwd3.jpg',
      width: 2484,
      height: 1200,
      alt: 'A student building a working orange and white 3D printed robotic vehicle',
    },
  },
  {
    id: 'art-fashion',
    title: 'Art & Fashion',
    description: 'Express yourself with creations that are uniquely yours.',
    href: '/explore/inspirations/art-fashion',
    image: {
      src: '/images/wcwd/wcwd5.jpg',
      width: 2484,
      height: 1200,
      alt: 'Sculptural wing-shaped 3D printed headphone covers worn outdoors',
    },
  },
];
