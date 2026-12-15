import { PARTNERS } from '@/data/partners';
import { ABOUT_CONTENT } from '@/content/about';
import type { PartnerItem } from '@/types/partner';
import { apiRequest, getApiBaseUrl } from '@/services/api/client';

interface PublicPartner {
  id: string;
  name: string;
  role: string;
  category: PartnerItem['category'];
  description: string;
  website?: string | null;
  logoPath?: string | null;
  photoPath?: string | null;
  status: PartnerItem['status'];
  publicationApproved: boolean;
  featuredOnAbout?: boolean;
  profile?: PartnerItem['profile'];
}

export interface PartnerCatalog {
  directory: PartnerItem[];
  about: PartnerItem[];
  categoryCounts: Record<string, number>;
}

function toItem(item: PublicPartner): PartnerItem {
  return {
    id: item.id,
    name: item.name,
    role: item.role,
    category: item.category,
    description: item.description,
    website: item.website || undefined,
    logoPath: item.logoPath || undefined,
    photoPath: item.photoPath || undefined,
    status: item.status,
    publicationApproved: item.publicationApproved,
    profile: item.profile,
  };
}

function fallbackCatalog(): PartnerCatalog {
  const directory = PARTNERS.filter((partner) => partner.publicationApproved);
  const about = ABOUT_CONTENT.featuredPartnerIds
    .map((id) => PARTNERS.find((partner) => partner.id === id))
    .filter((partner): partner is PartnerItem => Boolean(partner));
  const categoryCounts: Record<string, number> = {};
  PARTNERS.forEach((partner) => {
    categoryCounts[partner.category] = (categoryCounts[partner.category] || 0) + 1;
  });
  return { directory, about, categoryCounts };
}

export function resolvePartnerAsset(path?: string | null) {
  if (!path) return undefined;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/api/v1/')) {
    const base = getApiBaseUrl();
    if (!base) return path;
    return `${base.replace(/\/api\/v1$/, '')}${path}`;
  }
  return path;
}

export async function fetchPartnerCatalog(): Promise<PartnerCatalog> {
  try {
    const result = await apiRequest<{
      directory: PublicPartner[];
      about: PublicPartner[];
      categoryCounts: Record<string, number>;
    }>('/api/v1/partners/catalog');
    return {
      directory: (result.data.directory || []).map(toItem),
      about: (result.data.about || []).map(toItem),
      categoryCounts: result.data.categoryCounts || {},
    };
  } catch {
    return fallbackCatalog();
  }
}

export async function fetchDirectoryPartners(): Promise<PartnerItem[]> {
  const catalog = await fetchPartnerCatalog();
  return catalog.directory;
}

export async function fetchAboutPartners(): Promise<PartnerItem[]> {
  const catalog = await fetchPartnerCatalog();
  return catalog.about;
}
