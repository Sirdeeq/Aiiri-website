import type { PartnerItem } from '@/types/partner';

/**
 * Partner records governed by publicationApprovalStatus.
 * Only partners with `publicationApproved: true` are rendered in public logo grids.
 * All partners from the concept note are currently held as `publicationApproved: false`
 * pending formal logo and publication clearance from ACL / each organisation.
 */
export const PARTNERS: PartnerItem[] = [
  {
    id: 'govt-botswana',
    name: 'Government of Botswana',
    role: 'Host Nation for Pre-Investors Forum; logistics, venue, and visa facilitation',
    category: 'Government institutions',
    description:
      'Identified host nation providing a business-friendly gateway to Southern African markets.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'govt-pennsylvania',
    name: 'Commonwealth of Pennsylvania (USA)',
    role: 'Policy framework support & U.S. Commercial Services trade facilitation',
    category: 'Government institutions',
    description: 'Transatlantic policy and trade facilitation collaborator.',
    logoPath: '/branding/partners/commonwealth-of-pennsylvania.jpg',
    status: 'Confirmed',
    publicationApproved: true,
  },
  {
    id: 'govt-nigeria',
    name: 'Federal & State Ministries, Government of Nigeria',
    role: 'Federal Ministries of Agriculture & Food Security, Livestock Development, Trade & Investment, Foreign Affairs, and State Ministries',
    category: 'Government institutions',
    description: 'To be formally engaged for endorsement.',
    status: 'Pending endorsement',
    publicationApproved: false,
  },
  {
    id: 'penn-state',
    name: 'Penn State University',
    role: 'Training curriculum development, technical mentorship, and agricultural research support',
    category: 'Academic and research institutions',
    description: 'Listed as tentative academic partner in the concept note (cover page also notes UPENN).',
    status: 'Tentative',
    publicationApproved: false,
  },
  {
    id: 'soonghill',
    name: 'SoongHill University',
    role: 'Training curriculum development, technical mentorship, and agricultural research support',
    category: 'Academic and research institutions',
    description: 'Listed as tentative academic partner in the concept note.',
    status: 'Tentative',
    publicationApproved: false,
  },
  {
    id: 'acbc',
    name: 'African & Caribbean Business Council (ACBC)',
    role: 'Pan-African agricultural network, policy advocacy, and sector expertise',
    category: 'International networks',
    description: 'Transatlantic business and policy advocacy collaborator.',
    logoPath: '/branding/partners/acbc.jpg',
    status: 'Confirmed',
    publicationApproved: true,
  },
  {
    id: 'global-chambers',
    name: 'Global Chambers',
    role: 'International business network, investor connections, and global market facilitation',
    category: 'International networks',
    description: 'International chamber network supporting global market access.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'koica',
    name: 'KOICA',
    role: 'International development & Asian agricultural innovation collaboration',
    category: 'International networks',
    description: 'Listed as tentative international partner in the concept note.',
    status: 'Tentative',
    publicationApproved: false,
  },
  {
    id: 'ace-academy',
    name: 'ACE Academy',
    role: 'Capacity building and technical training support',
    category: 'International networks',
    description: 'Listed as tentative partner in the concept note.',
    status: 'Tentative',
    publicationApproved: false,
  },
  {
    id: 'smedan',
    name: 'SMEDAN',
    role: 'SME enterprise development and local ecosystem support',
    category: 'International networks',
    description: 'Listed as tentative local partner in the concept note.',
    status: 'Tentative',
    publicationApproved: false,
  },
  {
    id: 'morrison-group',
    name: 'Morrison Group LLC',
    role: 'Training, Business Consulting & U.S.–Africa Trade Collaborator',
    category: 'Technical collaborators',
    description:
      'Morrison Group LLC is a diversified company with interests in agriculture, training, hair care, and business consulting, forging stronger business and cultural relationships between the United States and African markets.',
    logoPath: '/branding/partners/morrison-group.png',
    status: 'Confirmed',
    publicationApproved: true,
    profile: {
      address: '101 Elizabeth Street, Derby, CT 06418, USA',
      training:
        'Whether you want to hold in-person seminars for new staff or hold online training sessions, the Morrison Group has you covered. Projects have ranged from inner-city youth programs and university engagements to C-level training, delivered on-site or virtually.',
      consulting:
        'Morrison Group LLC is a diversified company with interests in agriculture, training, hair care, and business consulting. Mr. Morrison initially traveled to Ghana, Burkina Faso, and Nigeria as a member of the African & Caribbean Business Council sponsored trade mission starting in 2012, and has since traveled to Kenya, Swaziland, Botswana, and South Africa individually and with sponsored trade groups to forge stronger U.S.–Africa business and cultural relationships.',
      success:
        'Recent successes in Africa include establishing hair care product and bed linen distribution. Morrison Group represents American-based clients seeking to export to African markets across telecommunications, designer footwear, food, and alcoholic beverages, backed by 20+ years of experience in sales, marketing, customer service, leadership, and entrepreneurship.',
      skills:
        'Experienced domestic and international speaker, panel member, and lecturer—including “Africa & Its Emerging Markets” at Colgate University, FHI360 Entrepreneurship and Mentoring Conference (Gaborone, Botswana), Housatonic Community College, The WorkPlace, Inc., Health CareeRx Academy, Manchester Community College, NASAP Conference, Fairfield University, Central Connecticut State University, INROADS, AmeriCorps, The Hotchkiss School, New England Tour of Success, and Kingswood Oxford School.',
      awards:
        'The WorkPlace Inc. (Bridgeport, Connecticut, USA) Program Partner of the Year (2013, 2014, 2015) and African & Caribbean Business Council (Philadelphia, Pennsylvania, USA) Award for Entrepreneurship (2017).',
      education:
        'Bachelor of Arts degree in Economics from Colgate University, USA.',
    },
  },
  {
    id: 'brainstorm-it',
    name: 'Brainstorm IT Solutions Ltd',
    role: 'Digital platform and technology partner',
    category: 'Technical collaborators',
    description: 'Digital infrastructure and programme technology collaborator.',
    logoPath: '/branding/partners/brainstorm-it-solutions.png',
    status: 'Confirmed',
    publicationApproved: true,
  },
  {
    id: 'naldccam',
    name: 'NALDCCAM S.A (Cameroon)',
    role: 'National agricultural and livestock stakeholder representation',
    category: 'Country stakeholders',
    description: 'Country-specific agricultural stakeholder in Cameroon.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'doyllen',
    name: 'Doyllen Global Limited',
    role: 'Administration and social media communications',
    category: 'Media partners',
    description: 'Programme administration and social media support.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'keselash',
    name: 'Keselash Agricom',
    role: 'Development communications and project coordination',
    category: 'Media partners',
    description: 'Development communications collaborator.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'aljazira-media',
    name: 'Aljazira Media',
    role: 'Event media coverage',
    category: 'Media partners',
    description: 'Proposed media coverage collaborator.',
    status: 'Proposed',
    publicationApproved: false,
  },
  {
    id: 'vanguard-online',
    name: 'Vanguard Online',
    role: 'Digital news coverage',
    category: 'Media partners',
    description: 'Proposed media coverage collaborator.',
    status: 'Proposed',
    publicationApproved: false,
  },
];
