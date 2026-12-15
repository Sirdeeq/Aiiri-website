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

export async function fetchDirectoryPartners(): Promise<PartnerItem[]> {
  try {
    const result = await apiRequest<{ items: PublicPartner[] }>('/api/v1/partners');
    if (Array.isArray(result.data.items)) return result.data.items.map(toItem);
  } catch {
    // Fall back to the bundled catalogue if the API is offline.
  }
  return PARTNERS.filter((partner) => partner.publicationApproved);
}

export async function fetchAboutPartners(): Promise<PartnerItem[]> {
  try {
    const result = await apiRequest<{ items: PublicPartner[] }>('/api/v1/partners/about');
    if (Array.isArray(result.data.items)) return result.data.items.map(toItem);
  } catch {
    // Fall back to featured static profiles.
  }
  return ABOUT_CONTENT.featuredPartnerIds
    .map((id) => PARTNERS.find((partner) => partner.id === id))
    .filter((partner): partner is PartnerItem => Boolean(partner));
}
