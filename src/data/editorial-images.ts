const crop = (photoId: string, extra = '') =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=80${extra}`;

export const EDITORIAL_IMAGES: Record<string, string> = {
  hero: '/images/hero/aairi-hero.jpg',
  aboutPreview: crop('photo-1625246333195-78d9c38ad449'),
  aboutOverview: crop('photo-1500937386664-56d1dfef232f'),
  leadership: '/images/leadership/princess-adesola.png',
  bootcamp: crop('photo-1524178232363-1fb2b075b655'),
  'weeks-1-2': crop('photo-1464226184884-fa280b87c399'),
  'weeks-3-4': crop('photo-1554224155-6726b3ff858f'),
  'weeks-5-6': crop('photo-1556761175-5973dc0f32e7'),
  'weeks-7-8': crop('photo-1574943320219-553eb213f72d'),
  'phase-1': crop('photo-1454165804606-c3d57bc86b40'),
  'phase-2': crop('photo-1524178232363-1fb2b075b655'),
  'phase-3a': '/images/awards/ibrahim-traore.jpg',
  'phase-3b': crop('photo-1489392191049-fc10c97e64b6'),
  'phase-4': crop('photo-1517935706615-2717063c2225'),
  investors: crop('photo-1556761175-4b46a572b786'),
  awards: '/images/awards/ibrahim-traore.jpg',
  'award-policy-champion': '/images/awards/ibrahim-traore.jpg',
  'award-impact-investment-leader': '/images/awards/paul-kagame.jpg',
  'award-innovation-leader': '/images/value-chains/agritech.jpg',
  'award-women-champion': '/images/value-chains/farmers.jpg',
  'award-youth-champion': '/images/value-chains/harvest.jpg',
  'award-and-more': '/images/value-chains/harvest.jpg',
  botswana: crop('photo-1516026672322-bc52d61a55d5'),
  toronto: crop('photo-1517935706615-2717063c2225'),
  partners: '/images/partners/institutional.jpg',
  sponsorship: '/images/partners/sponsorship.jpg',
  media: crop('photo-1495020689067-958852a7765e'),
  contact: crop('photo-1497366216548-37526070297c'),
  'crop-production': crop('photo-1625246333195-78d9c38ad449'),
  'livestock-dairy': crop('photo-1500595046743-cd271d694d30'),
  aquaculture: crop('photo-1544551763-46a013bb70d5'),
  'inputs-agritech': '/images/value-chains/agritech.jpg',
  'cold-chain': crop('photo-1578916171728-46686eac8d58'),
  'agro-processing': crop('photo-1560493676-04071c5f467b'),
  'agri-finance': crop('photo-1554224155-6726b3ff858f'),
  'climate-agriculture': crop('photo-1500382017468-9049fed747ef'),
  'agri-marketing': crop('photo-1488459716781-31db52582fe9'),
  'ecosystem-stakeholders': '/images/value-chains/farmers.jpg',
};

export function editorialImage(key: string): string | undefined {
  return EDITORIAL_IMAGES[key];
}
