import { useEffect } from 'react';
import { SITE_CONFIG } from '@/config/site';
import {
  SEO_CONFIG,
  absoluteUrl,
  buildWebPageJsonLd,
  buildWebSiteJsonLd,
  defaultOgImage,
} from '@/config/seo';

interface PageMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  image?: string;
  index?: boolean;
  type?: 'website' | 'article';
}

function upsertNamedMeta(name: string, content: string) {
  let el = document.head.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertPropertyMeta(property: string, content: string) {
  let el = document.head.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, extra: Record<string, string> = {}) {
  const extraQuery = Object.entries(extra)
    .map(([key, value]) => `[${key}="${value}"]`)
    .join('');
  let el = document.head.querySelector(`link[rel="${rel}"]${extraQuery}`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    Object.entries(extra).forEach(([key, value]) => el!.setAttribute(key, value));
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, data: unknown) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function usePageMeta({
  title,
  description,
  canonicalPath,
  keywords = [],
  image,
  index = true,
  type = 'website',
}: PageMetaOptions) {
  const keywordKey = keywords.join('|');

  useEffect(() => {
    const fullTitle = title.includes(SITE_CONFIG.shortName)
      ? title
      : `${title} | ${SITE_CONFIG.shortName}`;
    const url = absoluteUrl(canonicalPath || '/');
    const ogImage = image ? absoluteUrl(image) : defaultOgImage();
    const extraKeywords = keywordKey.split('|').filter(Boolean);
    const keywordList = [...new Set([...SEO_CONFIG.keywords, ...extraKeywords])].join(', ');
    const robots = index
      ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      : 'noindex, nofollow';

    document.title = fullTitle;

    upsertNamedMeta('description', description);
    upsertNamedMeta('keywords', keywordList);
    upsertNamedMeta('author', SITE_CONFIG.initiator);
    upsertNamedMeta('application-name', SITE_CONFIG.shortName);
    upsertNamedMeta('apple-mobile-web-app-title', SITE_CONFIG.shortName);
    upsertNamedMeta('theme-color', SEO_CONFIG.themeColor);
    upsertNamedMeta('robots', robots);
    upsertNamedMeta('googlebot', robots);
    upsertNamedMeta('bingbot', robots);

    upsertPropertyMeta('og:locale', SEO_CONFIG.locale);
    upsertPropertyMeta('og:type', type);
    upsertPropertyMeta('og:site_name', SITE_CONFIG.shortName);
    upsertPropertyMeta('og:title', fullTitle);
    upsertPropertyMeta('og:description', description);
    upsertPropertyMeta('og:url', url);
    upsertPropertyMeta('og:image', ogImage);
    upsertPropertyMeta('og:image:alt', `${SITE_CONFIG.shortName} — ${SITE_CONFIG.name}`);

    upsertNamedMeta('twitter:card', 'summary_large_image');
    upsertNamedMeta('twitter:title', fullTitle);
    upsertNamedMeta('twitter:description', description);
    upsertNamedMeta('twitter:image', ogImage);

    upsertLink('canonical', url);
    upsertLink('alternate', url, { hreflang: 'en' });
    upsertLink('alternate', url, { hreflang: 'x-default' });

    upsertJsonLd('aairi-website-jsonld', buildWebSiteJsonLd());
    upsertJsonLd('aairi-webpage-jsonld', buildWebPageJsonLd({ title: fullTitle, description, url }));
  }, [title, description, canonicalPath, keywordKey, image, index, type]);
}
