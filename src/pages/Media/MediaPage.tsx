import { Newspaper } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EditorialMasonry } from '@/components/media/EditorialMasonry';
import { GalleryFilters } from '@/components/media/GalleryFilters';
import { GalleryFloatingNav } from '@/components/media/GalleryFloatingNav';
import { GalleryLightbox } from '@/components/media/GalleryLightbox';
import type { GalleryPhoto } from '@/components/media/galleryTypes';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePageMeta } from '@/hooks/usePageMeta';
import { listMedia, mediaAssetUrl, mediaTypeQuery, type PublicMediaItem } from '@/services/media/mediaService';

type MediaCategory =
  | 'All'
  | 'Articles'
  | 'Announcements'
  | 'Press Releases'
  | 'Photo Gallery'
  | 'Videos'
  | 'Documents';

const MEDIA_TABS: MediaCategory[] = [
  'All',
  'Articles',
  'Announcements',
  'Press Releases',
  'Photo Gallery',
  'Videos',
  'Documents',
];

function yearOf(value: string | null) {
  if (!value) return '';
  return String(new Date(value).getFullYear());
}

function photosFromItems(items: PublicMediaItem[], flattenGalleries: boolean): GalleryPhoto[] {
  const photos: GalleryPhoto[] = [];
  items.forEach((item) => {
    const year = yearOf(item.publishedAt);
    const category = item.categoryName || item.contentType.replaceAll('_', ' ');
    if (flattenGalleries && item.contentType === 'gallery' && item.gallery?.length) {
      item.gallery.forEach((photo) => {
        const src = mediaAssetUrl(photo.url);
        if (!src) return;
        photos.push({
          id: `${item.id}-${photo.id}`,
          src,
          alt: photo.alt || item.title,
          caption: photo.caption || item.title,
          category,
          year,
          href: `/media/${item.slug}`,
        });
      });
      return;
    }
    const cover = mediaAssetUrl(item.coverUrl);
    if (!cover) return;
    photos.push({
      id: item.id,
      src: cover,
      alt: item.title,
      caption: item.title,
      category,
      year,
      href: `/media/${item.slug}`,
    });
  });
  return photos;
}

export default function MediaPage({ initialTab = 'All' }: { initialTab?: MediaCategory }) {
  usePageMeta({
    title: initialTab === 'Articles' ? 'Blog' : 'Media & Gallery',
    description:
      'AAIRI visual journal — events, workshops, field visits, conferences, and documentary photography from African agribusiness programmes.',
    canonicalPath: initialTab === 'Articles' ? '/blog' : '/media',
  });

  const navigate = useNavigate();
  const filterRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<MediaCategory>(initialTab);
  const [items, setItems] = useState<PublicMediaItem[]>([]);
  const [error, setError] = useState<'empty' | 'unavailable' | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const list = await listMedia({ type: mediaTypeQuery(activeTab), pageSize: 48 });
        if (cancelled) return;
        setItems(list.data.items);
        if (list.data.items.length === 0) setError('empty');
      } catch {
        if (cancelled) return;
        setError('unavailable');
        setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const flatten = activeTab === 'All' || activeTab === 'Photo Gallery';
  const photos = useMemo(() => photosFromItems(items, flatten), [items, flatten]);

  function openPhoto(index: number) {
    const photo = photos[index];
    if (flatten && activeTab === 'Photo Gallery') {
      setLightbox(index);
      return;
    }
    if (photo?.href) navigate(photo.href);
    else setLightbox(index);
  }

  return (
    <div className="bg-bg pb-24">
      <div className="border-b border-hairline px-4 py-8 sm:px-8 sm:py-10">
        <Container>
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-primary">AAIRI Media</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
              Visual Journal
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Events, workshops, field visits, conferences, and community photography from the AAIRI programme.
            </p>
          </div>
          <div ref={filterRef} className="mt-6">
            <GalleryFilters options={MEDIA_TABS} value={activeTab} onChange={(value) => setActiveTab(value as MediaCategory)} />
          </div>
        </Container>
      </div>

      {loading ? (
        <div className="columns-1 gap-1 p-1 sm:columns-2 min-[1100px]:columns-3">
          {Array.from({ length: 9 }, (_, index) => (
            <div key={index} className="mb-1 h-64 animate-pulse bg-surface-elevated" />
          ))}
        </div>
      ) : null}

      {!loading && error === 'unavailable' ? (
        <Container>
          <div className="py-16">
            <EmptyState
              icon={Newspaper}
              title="Newsroom is temporarily unavailable"
              description="Published updates could not be loaded from the programme database."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          </div>
        </Container>
      ) : null}

      {!loading && error === 'empty' ? (
        <Container>
          <div className="py-16">
            <EmptyState
              icon={Newspaper}
              title="No published photographs yet"
              description="Approved galleries appear here after they are published from the AAIRI media desk."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          </div>
        </Container>
      ) : null}

      {!loading && photos.length > 0 ? (
        <div className="px-1 pt-1">
          <EditorialMasonry photos={photos} onSelect={openPhoto} />
        </div>
      ) : null}

      <GalleryFloatingNav
        countLabel={`${photos.length} frames`}
        onFilter={() => filterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
      />
      <GalleryLightbox photos={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </div>
  );
}
