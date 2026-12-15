export type GalleryPhoto = {
  id: number | string;
  src: string;
  alt: string;
  caption?: string;
  category?: string;
  year?: string;
  href?: string;
};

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
