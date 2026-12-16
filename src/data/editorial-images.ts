const crop = (photoId: string, extra = '') =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=80${extra}`;

const FACTORY_FLOOR = '/images/agriculture/agro-processing-value-chain.jpg';

export const EDITORIAL_IMAGES: Record<string, string> = {
  hero: '/images/hero/aairi-hero.jpg',
  aboutPreview: FACTORY_FLOOR,
  aboutOverview: crop('photo-1605000797499-95a51c5269ae'),
  leadership: '/images/leadership/princess-adesola.png',
  kevinMorrison: '/images/leadership/kevin-morrison.jpg',
  azukaAyiam: '/images/leadership/azuka-ayiam.jpg',
  bootcamp: '/images/bootcamp/investment-readiness.jpg',
  'weeks-1-2': crop('photo-1464226184884-fa280b87c399'),
  'weeks-3-4': crop('photo-1554224155-6726b3ff858f'),
  'weeks-5-6': crop('photo-1556761175-5973dc0f32e7'),
  'weeks-7-8': crop('photo-1574943320219-553eb213f72d'),
  'phase-1': crop('photo-1454165804606-c3d57bc86b40'),
  'phase-2': '/images/bootcamp/investment-readiness.jpg',
  'phase-3a': '/images/leadership/princess-adesola.png',
  'phase-3b': crop('photo-1489392191049-fc10c97e64b6'),
  'phase-4': crop('photo-1486325212027-8081e485255e'),
  investors: crop('photo-1556761175-4b46a572b786'),
  awards: '/images/leadership/princess-adesola.png',
  'award-policy-champion': '/images/awards/ibrahim-traore.jpg',
  'award-impact-investment-leader': '/images/awards/paul-kagame.jpg',
  'award-innovation-leader': '/images/value-chains/agritech.jpg',
  'award-women-champion': '/images/leadership/princess-adesola.png',
  'award-youth-champion': '/images/value-chains/harvest.jpg',
  'award-and-more': crop('photo-1516253593875-bd7ba052fbc5'),
  pennsylvania: '/images/corridor/pennsylvania.jpg',
  botswana: '/images/corridor/botswana.jpg',
  toronto: '/images/corridor/canada.jpg',
  partners: '/images/partners/institutional.jpg',
  sponsorship: '/images/partners/sponsorship.jpg',
  media: crop('photo-1495020689067-958852a7765e'),
  contact: crop('photo-1497366216548-37526070297c'),
  'crop-production': '/images/value-chains/harvest.jpg',
  'livestock-dairy': crop('photo-1500595046743-cd271d694d30'),
  aquaculture: crop('photo-1544551763-46a013bb70d5'),
  'inputs-agritech': crop('photo-1473968512647-3e447244af8f'),
  'cold-chain': '/images/value-chains/cold-chain.jpg',
  'agro-processing': FACTORY_FLOOR,
  'agri-finance': crop('photo-1579621970563-ebec7560ff3e'),
  'climate-agriculture': '/images/value-chains/climate-agriculture.jpg',
  'agri-marketing': crop('photo-1488459716781-31db52582fe9'),
  'ecosystem-stakeholders': '/images/value-chains/farmers.jpg',
};

export const EDITORIAL_IMAGE_FALLBACKS: Record<string, string> = {
  aboutPreview: '/images/about-agro-processing.jpg',
};

export function editorialImage(key: string): string | undefined {
  return EDITORIAL_IMAGES[key];
}

export function editorialImageFallback(key: string): string | undefined {
  return EDITORIAL_IMAGE_FALLBACKS[key];
}
