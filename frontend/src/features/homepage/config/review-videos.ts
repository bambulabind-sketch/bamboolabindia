export interface ReviewVideo {
  id: string;
  title: string;
  channel: string;
  channelUrl: string;
  thumbnail: string;
  avatar: string;
}

// Public YouTube oEmbed metadata and channel images, verified for the supplied links.
export const reviewVideos: readonly ReviewVideo[] = [
  {
    id: 'dYJNZ4euuFk',
    title: 'I Tested the Bambu Lab H2D â€“ And Itâ€™s More Than I Expectedâ€¦',
    channel: 'CNC Kitchen',
    channelUrl: 'https://www.youtube.com/@CNCKitchen',
    thumbnail: '/images/reviews/dYJNZ4euuFk.jpg',
    avatar: '/images/reviews/channels/dYJNZ4euuFk.jpg',
  },
  {
    id: 'Mrd8yIOS9Sg',
    title: 'My Thoughts on the Bambu Lab H2C After 500 Hours of Testing',
    channel: 'Clough42',
    channelUrl: 'https://www.youtube.com/@Clough42',
    thumbnail: '/images/reviews/Mrd8yIOS9Sg.jpg',
    avatar: '/images/reviews/channels/Mrd8yIOS9Sg.jpg',
  },
  {
    id: 'We26q3k85K0',
    title: 'The Bambu Lab H2C Changes Everything - For Better or Worse',
    channel: "M.M's Prop Shop",
    channelUrl: 'https://www.youtube.com/@MMsPropShop',
    thumbnail: '/images/reviews/We26q3k85K0.jpg',
    avatar: '/images/reviews/channels/We26q3k85K0.jpg',
  },
  {
    id: 'PVdxJm9LcAE',
    title:
      'Bambu Lab P2S | Der beste 3D-Drucker jetzt noch BESSER?! (XXL Test)',
    channel: 'mpoxDE',
    channelUrl: 'https://www.youtube.com/@mpoxDE',
    thumbnail: '/images/reviews/PVdxJm9LcAE.jpg',
    avatar: '/images/reviews/channels/PVdxJm9LcAE.jpg',
  },
  {
    id: 'sbL5FaSFhJM',
    title: "Is Bambu's H2S truly a H2D Lite or just a bigger X1C?",
    channel: 'Made with Layers (Thomas Sanladerer)',
    channelUrl: 'https://www.youtube.com/@MadeWithLayers',
    thumbnail: '/images/reviews/sbL5FaSFhJM.jpg',
    avatar: '/images/reviews/channels/sbL5FaSFhJM.jpg',
  },
  {
    id: 'Lvr6-_GgorA',
    title:
      'BambuLab H2C Full In-Depth Review: Extensive Tests vs SnapMaker U1, Prusa XL & More',
    channel: 'Aurora Tech',
    channelUrl: 'https://www.youtube.com/@AuroraTech',
    thumbnail: '/images/reviews/Lvr6-_GgorA.jpg',
    avatar: '/images/reviews/channels/Lvr6-_GgorA.jpg',
  },
  {
    id: '6UaITOWOLSY',
    title:
      'Bambu CUTTER & PLOTTER Review - The Secret Reason This Upgrade Is Genius!!! (H2S/H2D)',
    channel: 'FauxHammer',
    channelUrl: 'https://www.youtube.com/@FauxHammer',
    thumbnail: '/images/reviews/6UaITOWOLSY.jpg',
    avatar: '/images/reviews/channels/6UaITOWOLSY.jpg',
  },
  {
    id: '_o1HWNui1c8',
    title:
      "Is Bambu's NEW H2C Tool-Changer printer a REAL game-changer? I printed over 350 hours on it to find",
    channel: 'NeedItMakeIt',
    channelUrl: 'https://www.youtube.com/@NeedItMakeIt',
    thumbnail: '/images/reviews/_o1HWNui1c8.jpg',
    avatar: '/images/reviews/channels/_o1HWNui1c8.jpg',
  },
];
