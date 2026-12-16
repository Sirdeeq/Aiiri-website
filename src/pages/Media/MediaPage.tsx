import { Newspaper } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EditorialMasonry } from '@/components/media/EditorialMasonry';
import { GalleryFilters } from '@/components/media/GalleryFilters';
import { GalleryFloatingNav } from '@/components/media/GalleryFloatingNav';
import { MEDIA_TABS, mediaListPath, type GalleryPhoto, type MediaCategory } from '@/components/media/galleryTypes';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePageMeta } from '@/hooks/usePageMeta';
import { listMedia, mediaAssetUrl, mediaTypeQuery, type PublicMediaItem } from '@/services/media/mediaService';

function yearOf(value: string | null) {
  if (!value) return '';
  return String(new Date(value).getFullYear());
}

function parseTab(value: string | null, fallback: MediaCategory): MediaCategory {
  if (value && MEDIA_TABS.includes(value as MediaCategory)) return value as MediaCategory;
  return fallback;
}

function coverFor(item: PublicMediaItem) {
  const fromCover = mediaAssetUrl(item.coverUrl);
  if (fromCover) return fromCover;
  const first = item.gallery?.[0]?.url;
  return mediaAssetUrl(first);
}

function tilesFromItems(items: PublicMediaItem[]): GalleryPhoto[] {
  return items.flatMap((item) => {
    const src = coverFor(item);
    if (!src) return [];
    return [
      {
        id: item.id,
        src,
        alt: item.title,
        caption: item.title,
        category: item.categoryName || item.contentType.replaceAll('_', ' '),
        year: yearOf(item.publishedAt),
        href: `/media/${item.slug}`,
      },
    ];
  });
}

export default function MediaPage({ initialTab = 'All' }: { initialTab?: MediaCategory }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const activeTab = parseTab(params.get('type'), initialTab);

  usePageMeta({
    title: activeTab === 'Articles' ? 'Blog' : 'Media & Gallery',
    description:
      'AAIRI visual journal — events, workshops, field visits, conferences, and documentary photography from African agribusiness programmes.',
    canonicalPath: activeTab === 'Articles' ? '/blog' : '/media',
  });

  const [items, setItems] = useState<PublicMediaItem[]>([]);
  const [error, setError] = useState<'empty' | 'unavailable' | null>(null);
  const [loading, setLoading] = useState(true);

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

  const photos = useMemo(() => tilesFromItems(items), [items]);

  function selectTab(tab: MediaCategory) {
    navigate(mediaListPath(tab));
  }

  return (
    <div className="bg-bg pb-28">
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
          <div className="mt-6 hidden md:block">
            <GalleryFilters options={MEDIA_TABS} value={activeTab} onChange={(value) => selectTab(value as MediaCategory)} />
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
              title={`No published ${activeTab === 'All' ? 'media' : activeTab.toLowerCase()} yet`}
              description="Approved items appear here after they are published from the AAIRI media desk."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          </div>
        </Container>
      ) : null}

      {!loading && photos.length > 0 ? (
        <div className="px-1 pt-1">
          <EditorialMasonry
            photos={photos}
            onSelect={(index) => {
              const href = photos[index]?.href;
              if (href) navigate(href);
            }}
          />
        </div>
      ) : null}

      <GalleryFloatingNav
        active={activeTab}
        onSelect={selectTab}
        countLabel={`${photos.length} ${photos.length === 1 ? 'item' : 'items'}`}
      />
    </div>
  );
}
