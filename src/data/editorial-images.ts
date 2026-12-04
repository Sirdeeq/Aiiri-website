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
  'phase-3a': crop('photo-1540575467063-178a50c2df87'),
  'phase-3b': crop('photo-1489392191049-fc10c97e64b6'),
  'phase-4': crop('photo-1517935706615-2717063c2225'),
  investors: crop('photo-1556761175-4b46a572b786'),
  awards: crop('photo-1511578314322-379afb476865'),
  'award-policy-champion': crop('photo-1541872703-74c5e44368f9'),
  'award-impact-investment-leader': crop('photo-1454165804606-c3d57bc86b40'),
  'award-innovation-leader': crop('photo-1581091226825-a6a2a5aee158'),
  'award-women-champion': crop('photo-1595278069441-2cf29f8005a4'),
  'award-youth-champion': crop('photo-1523240795612-9a054b0db644'),
  botswana: crop('photo-1516026672322-bc52d61a55d5'),
  toronto: crop('photo-1517935706615-2717063c2225'),
  partners: crop('photo-1521791136064-7986c2928956'),
  sponsorship: crop('photo-1475721027785-f74eccf877e2'),
  media: crop('photo-1495020689067-958852a7765e'),
  contact: crop('photo-1497366216548-37526070297c'),
  'crop-production': crop('photo-1625246333195-78d9c38ad449'),
  'livestock-dairy': crop('photo-1500595046743-cd271d694d30'),
  aquaculture: crop('photo-1544551763-46a013bb70d5'),
  'inputs-agritech': crop('photo-1574943320219-553eb213f72d'),
  'cold-chain': crop('photo-1586528116311-ad8dd3fc3be8'),
  'agro-processing': crop('photo-1560493676-04071c5f467b'),
  'agri-finance': crop('photo-1554224155-8d04cb21cd6c'),
  'climate-agriculture': crop('photo-1416879595882-3373a0480b5b'),
  'agri-marketing': crop('photo-1553413076-1413670e388b'),
  'ecosystem-stakeholders': crop('photo-1521737711867-e3b97375f902'),
};

export function editorialImage(key: string): string | undefined {
  return EDITORIAL_IMAGES[key];
}
