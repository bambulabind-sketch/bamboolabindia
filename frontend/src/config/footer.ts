const main = '';
const store = '';
export const footerColumns = [
  {
    title: 'Products',
    links: [
      ['3D Printers', store + '/categories/3d-printer'],
      ['Filament', store + '/categories/filament'],
      ['Accessories', store + '/categories/accessories'],
      ['Maker’s Supply', store + '/categories/makers-supply'],
      ['Spare Parts', store + '/categories/spare-parts'],
    ],
  },
  {
    title: 'Software',
    links: [
      ['Bambu Studio', main + '/download/studio'],
      ['Bambu Handy', main + '/download/app'],
      ['Bambu Suite', main + '/download/suite'],
      ['System Status', '/status'],
    ],
  },
  {
    title: 'Support',
    links: [
      ['Support Center', main + '/support'],
      ['Bambu Lab Academy', '/academy'],
      ['Filament Guide', main + '/filament-guide'],
      ['Official Wiki', '/academy'],
      ['Documentation Download', main + '/download'],
    ],
  },
  {
    title: 'Community',
    links: [
      ['MakerWorld', '/community'],
      [
        'Facebook Group',
        'https://www.facebook.com/groups/bambulabofficialusers',
      ],
      ['Reddit', 'https://www.reddit.com/r/BambuLab'],
      ['Forum', '/community'],
      ['Discord', 'https://discord.gg/bambulab'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About Us', main + '/about-us'],
      ['Blog', '/blog'],
      ['Contact Us', main + '/contact-us'],
      ['Careers', main + '/careers'],
      ['Trust Center', main + '/trust-center'],
    ],
  },
  {
    title: 'Cooperation',
    links: [
      ['Authorized Reseller', main + '/dealer'],
      ['Partner with Us', main + '/business'],
    ],
  },
] as const;
export const footerPolicies = [
  ['Privacy Notice', main + '/policies/privacy'],
  ['Terms of Use', main + '/policies/terms'],
  ['Warranty', main + '/policies/warranty'],
  ['Cookie Policy', main + '/policies/cookies'],
] as const;
export const socialLinks = [
  {
    name: 'Facebook',
    icon: 'facebook',
    href: 'https://www.facebook.com/groups/bambulabofficialusers',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    href: 'https://www.instagram.com/bambulab_official',
  },
  {
    name: 'YouTube',
    icon: 'youtube',
    href: 'https://www.youtube.com/channel/UCDF3Sd2LNAsa-nKD17Jq3mw',
  },
  { name: 'Reddit', icon: 'reddit', href: 'https://www.reddit.com/r/BambuLab' },
  { name: 'X', icon: 'x', href: 'https://twitter.com/BambulabGlobal' },
  { name: 'TikTok', icon: 'tiktok', href: 'https://www.tiktok.com/@bambulab' },
] as const;
