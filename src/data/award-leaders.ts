export type AwardLeaderSlide = {
  id: string;
  src: string;
  name: string;
  caption: string;
  imgClassName?: string;
};

export const AWARD_LEADER_SLIDES: AwardLeaderSlide[] = [
  {
    id: 'ibrahim-traore',
    src: '/images/awards/ibrahim-traore.jpg',
    name: 'Capt. Ibrahim Traoré',
    caption: 'Agricultural policy champion recognised for national food-system leadership.',
    imgClassName: 'object-[center_18%]',
  },
  {
    id: 'princess-adesola',
    src: '/images/leadership/princess-adesola.png',
    name: 'Princess Adesola O. Debbie Daramola',
    caption: 'Initiator and programme lead — ACL, WEFA Nigeria, and Global Chambers.',
    imgClassName: 'object-top',
  },
  {
    id: 'paul-kagame',
    src: '/images/awards/paul-kagame.jpg',
    name: 'H.E. Paul Kagame',
    caption: 'Policy leadership advancing agricultural transformation and investment.',
    imgClassName: 'object-top',
  },
  {
    id: 'impact-investment-leaders',
    src: '/images/awards/impact-investment-leaders.jpg',
    name: 'Impact investment leaders',
    caption: 'Development finance and capital providers advancing African agribusiness.',
    imgClassName: 'object-center',
  },
  {
    id: 'women-agribusiness-leaders',
    src: '/images/awards/women-agribusiness-leaders.jpg',
    name: 'Women in agribusiness champions',
    caption: 'Leaders expanding capital, markets, and enterprise pathways for women.',
    imgClassName: 'object-center',
  },
];
