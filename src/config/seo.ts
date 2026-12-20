import { SITE_CONFIG } from '@/config/site';

export const SEO_CONFIG = {
  siteUrl: SITE_CONFIG.contact.website.replace(/\/+$/, ''),
  locale: 'en_US',
  language: 'en',
  ogImagePath: '/branding/aairi-logo.jpeg',
  themeColor: '#4aa348',
  keywords: [
    'AAIRI',
    'aairi.africa',
    'African Agribusiness Investment-Readiness and Recognition Initiative',
    'African agribusiness SMEs',
    'agribusiness investment readiness Africa',
    'African agriculture investment',
    'agribusiness bootcamp Africa',
    'Call for Applications AAIRI',
    'Adesewa Concept Ltd',
    'Princess Adesola Debbie Daramola',
    'Botswana agribusiness investors forum',
    'Canada agribusiness investors forum',
    'African agribusiness awards',
    'DFI agribusiness Africa',
    'AGOA export readiness',
    'AVC Summit',
    'agricultural transformation Africa',
  ],
} as const;

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return path;
  const normalised = path.startsWith('/') ? path : `/${path}`;
  return `${SEO_CONFIG.siteUrl}${normalised}`;
}

export function defaultOgImage() {
  return absoluteUrl(SEO_CONFIG.ogImagePath);
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SEO_CONFIG.siteUrl}/#organization`,
        name: SITE_CONFIG.shortName,
        legalName: SITE_CONFIG.name,
        alternateName: ['AAIRI Africa', 'aairi.africa'],
        url: `${SEO_CONFIG.siteUrl}/`,
        logo: defaultOgImage(),
        image: defaultOgImage(),
        description: SITE_CONFIG.supportingMessage,
        slogan: SITE_CONFIG.positioning,
        email: SITE_CONFIG.contact.emails[0],
        telephone: SITE_CONFIG.contact.phones,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'SB 5, NNPC Junior Qtrs, Dunukofia Street, Area 11',
          addressLocality: 'Abuja',
          addressRegion: 'FCT',
          addressCountry: 'NG',
        },
        founder: {
          '@type': 'Person',
          name: 'Princess Adesola O. Debbie Daramola',
          jobTitle: SITE_CONFIG.contact.title,
        },
        parentOrganization: {
          '@type': 'Organization',
          name: SITE_CONFIG.initiator,
          url: SITE_CONFIG.initiatorWebsite,
        },
        areaServed: 'Africa',
        knowsAbout: [
          'African agribusiness',
          'investment readiness',
          'SME capacity building',
          'investor matchmaking',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SEO_CONFIG.siteUrl}/#website`,
        url: `${SEO_CONFIG.siteUrl}/`,
        name: SITE_CONFIG.shortName,
        alternateName: SITE_CONFIG.name,
        description: SITE_CONFIG.supportingMessage,
        inLanguage: SEO_CONFIG.language,
        publisher: { '@id': `${SEO_CONFIG.siteUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SEO_CONFIG.siteUrl}/faq?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildWebPageJsonLd({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    inLanguage: SEO_CONFIG.language,
    isPartOf: { '@id': `${SEO_CONFIG.siteUrl}/#website` },
    about: { '@id': `${SEO_CONFIG.siteUrl}/#organization` },
  };
}
