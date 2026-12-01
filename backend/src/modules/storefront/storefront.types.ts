export interface NavigationLink {
  label: string;
  href: string;
  description?: string;
  image?: string;
  cta?: string;
  group?: string;
}
export interface NavigationItem extends NavigationLink {
  id: string;
  children?: NavigationLink[];
  layout?: 'products' | 'features' | 'editorial' | 'links';
  sectionTitle?: string;
  actions?: NavigationLink[];
}
export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  theme: 'light' | 'dark';
  position: string;
  buyHref: string;
  learnHref: string;
}
export interface HomepageContent {
  key: string;
  navigation: NavigationItem[];
  slides: HeroSlide[];
}
