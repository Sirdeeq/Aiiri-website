export const SITE_CONFIG = {
  name: 'African Agribusiness Investment-Readiness & Recognition Initiative',
  shortName: 'AAIRI',
  period: '2026–2027',
  positioning: 'Connecting Capital. Recognising Leadership. Transforming Agriculture.',
  supportingMessage:
    'Connecting African agribusiness SMEs with global capital and recognising leaders who champion agricultural transformation.',
  initiator: 'Adesewa Concept Ltd (ACL)',
  initiatorWebsite: import.meta.env.VITE_ACL_SITE_URL || 'https://adesewaconcept.com',
  applicationStatus: 'interest' as const, // 'interest' | 'open' | 'closed'
  contact: {
    person: '',
    title:
      'Founder & CEO, ADESEWA CONCEPT Ltd | President, Agribusiness & Value Chain, WEFA Nigeria | Global Advisor, Global Chambers',
    emails: ['ibeere@aairi.africa', 'adesewaconcept@gmail.com'],
    phones: ['+234 913 078 3287', '+234 803 492 3516', '+254 704 359254'],
    address: 'SB 5, NNPC Junior Qtrs, Dunukofia Street, Area 11, FCT Abuja',
    website: 'https://www.aairi.africa',
  },
} as const;
