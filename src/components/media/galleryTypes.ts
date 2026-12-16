export type GalleryPhoto = {
  id: number | string;
  src: string;
  alt: string;
  caption?: string;
  category?: string;
  year?: string;
  href?: string;
};

export type MediaCategory =
  | 'All'
  | 'Articles'
  | 'Announcements'
  | 'Press Releases'
  | 'Photo Gallery'
  | 'Videos'
  | 'Documents';

export const MEDIA_TABS: MediaCategory[] = [
  'All',
  'Articles',
  'Announcements',
  'Press Releases',
  'Photo Gallery',
  'Videos',
  'Documents',
];

export function mediaListPath(tab: MediaCategory) {
  if (tab === 'All') return '/media';
  return `/media?type=${encodeURIComponent(tab)}`;
}

export const CONTENT_TYPE_LABELS: Record<string, string> = {
  article: 'Article',
  announcement: 'Announcement',
  press_release: 'Press release',
  gallery: 'Photo gallery',
  video: 'Video',
  document: 'Document',
};

export function contentTypeLabel(contentType: string, fallback?: string | null) {
  return CONTENT_TYPE_LABELS[contentType] || fallback || contentType.replaceAll('_', ' ');
}

export const MASONRY_ASPECTS = [
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[16/10]',
  'aspect-[3/5]',
  'aspect-square',
  'aspect-[4/5]',
  'aspect-[5/4]',
  'aspect-[3/4]',
] as const;
