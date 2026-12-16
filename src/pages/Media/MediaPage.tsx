import { Newspaper } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GalleryFilters } from '@/components/media/GalleryFilters';
import { GalleryFloatingNav } from '@/components/media/GalleryFloatingNav';
import { MEDIA_TABS, mediaListPath, type MediaCategory } from '@/components/media/galleryTypes';
import { MediaGrid, MediaGridSkeleton } from '@/components/media/MediaGrid';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePageMeta } from '@/hooks/usePageMeta';
import { listMedia, mediaTypeQuery, type PublicMediaItem } from '@/services/media/mediaService';

function parseTab(value: string | null, fallback: MediaCategory): MediaCategory {
  if (value && MEDIA_TABS.includes(value as MediaCategory)) return value as MediaCategory;
  return fallback;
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
  const [total, setTotal] = useState(0);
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
        setTotal(list.data.total);
        if (list.data.items.length === 0) setError('empty');
      } catch {
        if (cancelled) return;
        setError('unavailable');
        setItems([]);
        setTotal(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  function selectTab(tab: MediaCategory) {
    navigate(mediaListPath(tab));
  }

  return (
    <div className="bg-bg pb-24 md:pb-12">
      <header className="border-b border-hairline">
        <Container className="py-6 sm:py-8">
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em] text-primary">AAIRI Media</p>
          <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">Visual Journal</h1>
              <p className="mt-1 hidden text-xs font-semibold uppercase tracking-[0.14em] text-muted md:block">
                {loading ? 'Loading' : `${total} ${total === 1 ? 'item' : 'items'}`}
                {activeTab !== 'All' ? ` · ${activeTab}` : ''}
              </p>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Events, workshops, field visits, conferences, and community photography from the AAIRI programme. Open any
              card for the full article, gallery, video, or document.
            </p>
          </div>
        </Container>
        <div className="sticky top-20 z-30 hidden border-t border-hairline bg-bg/90 backdrop-blur md:block sm:top-24">
          <Container className="py-2.5">
            <GalleryFilters options={MEDIA_TABS} value={activeTab} onChange={(value) => selectTab(value as MediaCategory)} />
          </Container>
        </div>
      </header>

      <Container className="pt-6">
        {loading ? <MediaGridSkeleton /> : null}

        {!loading && error === 'unavailable' ? (
          <div className="py-16">
            <EmptyState
              icon={Newspaper}
              title="Newsroom is temporarily unavailable"
              description="Published updates could not be loaded from the programme database."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          </div>
        ) : null}

        {!loading && error === 'empty' ? (
          <div className="py-16">
            <EmptyState
              icon={Newspaper}
              title={`No published ${activeTab === 'All' ? 'media' : activeTab.toLowerCase()} yet`}
              description="Approved items appear here after they are published from the AAIRI media desk."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          </div>
        ) : null}

        {!loading && items.length > 0 ? <MediaGrid items={items} /> : null}
      </Container>

      <div className="md:hidden">
        <GalleryFloatingNav
          active={activeTab}
          onSelect={selectTab}
          countLabel={`${total} ${total === 1 ? 'item' : 'items'}`}
        />
      </div>
    </div>
  );
}
