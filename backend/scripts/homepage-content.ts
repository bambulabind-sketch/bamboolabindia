import { homepageNavigation } from './navigation-content.js';
import type { HomepageContent } from '../src/modules/storefront/storefront.types.js';
const main = '';
const store = '';
export const initialHomepage: HomepageContent = {
  key: 'homepage',
  navigation: homepageNavigation,
  slides: [
    {
      id: 'p-series',
      eyebrow: 'New Product',
      title: 'Bambu Lab P Series',
      subtitle: 'Xcellence made simple',
      image: '/images/banner-image/home-banner-mo-en_yhy2ljgwc3.jpg',
      imageAlt:
        'Enclosed Bambu Lab printer with multicolor material system on a studio workbench',
      theme: 'light',
      position: '65% 54%',
      buyHref: store + '/categories/3d-printer',
      learnHref: main + '/products/p1s',
    },
    {
      id: 'r1',
      eyebrow: 'Create without limits',
      title: 'Bambu Lab R1',
      subtitle: 'Make room for your imagination',
      image: '/images/banner-image/R1-mo.jpg',
      imageAlt:
        'Bambu Lab desktop laser machine with crafted models in a creative studio',
      theme: 'dark',
      position: '50% 55%',
      buyHref: store + '/search?q=R1',
      learnHref: store + '/search?q=R1',
    },
    {
      id: 'scanner',
      eyebrow: 'Capture every detail',
      title: 'A new dimension of making',
      subtitle: 'From the real world to your next creation',
      image: '/images/banner-image/home-banner-mo-en_vzcivrqf37.jpg',
      imageAlt: 'Handheld Bambu Lab 3D scanner capturing the contours of a car',
      theme: 'light',
      position: '50% 50%',
      buyHref: store + '/search?q=scanner',
      learnHref: store + '/search?q=scanner',
    },
    {
      id: 'a1-mini',
      eyebrow: 'Small printer. Big possibilities.',
      title: 'Bambu Lab A1 mini',
      subtitle: 'Colorful 3D printing for everyone',
      image: '/images/banner-image/a1mini-mo.jpeg',
      imageAlt: 'Bambu Lab A1 mini printing a model on a workshop bench',
      theme: 'dark',
      position: '65% 55%',
      buyHref: store + '/products/a1-mini',
      learnHref: main + '/products/a1-mini',
    },
  ],
};
