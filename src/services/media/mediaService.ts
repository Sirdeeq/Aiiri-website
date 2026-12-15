import { apiRequest, getApiBaseUrl } from '@/services/api/client';

export interface PublicMediaItem {
  id: number;
  title: string;
  slug: string;
  contentType: string;
  excerpt: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  authorName: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
  coverUrl: string | null;
  readingTimeMinutes?: number;
  payload?: Record<string, unknown>;
  bodyHtml?: string;
  seo?: { title?: string; description?: string };
  tags?: { id: number; name: string; slug: string }[];
  gallery?: { id: number; url: string; alt?: string; caption?: string }[];
  videoAssetUrl?: string | null;
  documentAsset?: { id: number; url: string; filename: string; mimeType: string } | null;
}

export interface MediaListResponse {
  items: PublicMediaItem[];
  total: number;
  page: number;
  pageSize: number;
}

const TYPE_MAP: Record<string, string | undefined> = {
  All: undefined,
  Articles: 'article',
  Announcements: 'announcement',
  'Press Releases': 'press_release',
  'Photo Gallery': 'gallery',
  Videos: 'video',
  Documents: 'document',
};

export function mediaTypeQuery(label: string) {
  return TYPE_MAP[label];
}

export function mediaAssetUrl(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = getApiBaseUrl();
  if (!base) return null;
  const normalisedPath = path.startsWith('/') ? path : `/${path}`;
  const requestPath =
    base.endsWith('/api/v1') && normalisedPath.startsWith('/api/v1/')
      ? normalisedPath.slice('/api/v1'.length)
      : normalisedPath;
  return `${base}${requestPath}`;
}

export async function listMedia(params: {
  type?: string;
  search?: string;
  homepage?: boolean;
  featured?: boolean;
  page?: number;
  pageSize?: number;
}) {
  const query = new URLSearchParams();
  if (params.type) query.set('type', params.type);
  if (params.search) query.set('search', params.search);
  if (params.homepage) query.set('homepage', '1');
  if (params.featured) query.set('featured', '1');
  if (params.page) query.set('page', String(params.page));
  if (params.pageSize) query.set('pageSize', String(params.pageSize));
  return apiRequest<MediaListResponse>(`/api/v1/media?${query.toString()}`);
}

export async function getMediaBySlug(slug: string) {
  return apiRequest<{ item: PublicMediaItem; related: PublicMediaItem[]; redirectTo?: string }>(
    `/api/v1/media/${encodeURIComponent(slug)}`,
  );
}

export async function getMediaPreview(token: string) {
  return apiRequest<{ item: PublicMediaItem }>(`/api/v1/preview/${encodeURIComponent(token)}`);
}
