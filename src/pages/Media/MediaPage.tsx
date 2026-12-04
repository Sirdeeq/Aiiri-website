import { FileText, Image, Newspaper, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { EditorialImageFrame } from '@/components/ui/EditorialImageFrame';
import { editorialImage } from '@/data/editorial-images';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ApiClientError } from '@/services/api/client';
import { listMedia, mediaAssetUrl, mediaTypeQuery, type PublicMediaItem } from '@/services/media/mediaService';

type MediaCategory =
  | 'All'
  | 'Articles'
  | 'Announcements'
  | 'Press Releases'
  | 'Photo Gallery'
  | 'Videos'
  | 'Documents';

const MEDIA_TABS: { label: MediaCategory; icon: typeof Newspaper }[] = [
  { label: 'All', icon: Newspaper },
  { label: 'Articles', icon: Newspaper },
  { label: 'Announcements', icon: Newspaper },
  { label: 'Press Releases', icon: FileText },
  { label: 'Photo Gallery', icon: Image },
  { label: 'Videos', icon: Video },
  { label: 'Documents', icon: FileText },
];

function formatDate(value: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export default function MediaPage({ initialTab = 'All' }: { initialTab?: MediaCategory }) {
  usePageMeta({
    title: initialTab === 'Articles' ? 'Blog' : 'Media & Updates',
    description:
      'Official AAIRI programme announcements, press releases, approved photo and video galleries, and downloadable documents.',
    canonicalPath: initialTab === 'Articles' ? '/blog' : '/media',
  });

  const [activeTab, setActiveTab] = useState<MediaCategory>(initialTab);
  const [items, setItems] = useState<PublicMediaItem[]>([]);
  const [featured, setFeatured] = useState<PublicMediaItem | null>(null);
  const [error, setError] = useState<'empty' | 'unavailable' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [list, featureList] = await Promise.all([
          listMedia({ type: mediaTypeQuery(activeTab), pageSize: 24 }),
          listMedia({ featured: true, pageSize: 1 }),
        ]);
        if (cancelled) return;
        setItems(list.data.items);
        setFeatured(featureList.data.items[0] || null);
        if (list.data.items.length === 0) setError('empty');
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.code === 'BACKEND_NOT_CONFIGURED') setError('unavailable');
        else setError('unavailable');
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

  const featuredCover = mediaAssetUrl(featured?.coverUrl);

  return (
    <>
      <PageHeader
        eyebrow="Media Centre"
        title={initialTab === 'Articles' ? 'Blog' : 'Media & Updates'}
        description="Official programme announcements, press releases, approved event galleries, and downloadable documents appear here only after they are published."
        breadcrumbs={[{ label: initialTab === 'Articles' ? 'Blog' : 'Media & Updates' }]}
      />

      <Section>
        <Container>
          <div className="mb-10 grid items-center gap-8 border-b border-hairline pb-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {featured && featuredCover ? (
                <Link to={`/media/${featured.slug}`} className="block">
                  <img src={featuredCover} alt="" className="aspect-video w-full rounded-lg object-cover" />
                  <p className="mt-3 font-display text-lg font-bold">{featured.title}</p>
                </Link>
              ) : (
                <EditorialImageFrame
                  src={editorialImage('media')}
                  alt="AAIRI 2026–2027 official media and communications archive"
                  label="Featured Media Slot"
                  caption="Approved press photography and programme highlights will appear here."
                  aspect="16/9"
                  tone="green"
                />
              )}
            </div>
            <div className="lg:col-span-5">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Press &amp; Communications
              </p>
              <h2 className="mt-3 text-2xl font-extrabold text-fg sm:text-3xl">
                Official Newsroom &amp; Approved Documents
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                All media releases, event galleries, and downloadable prospectuses published in this centre are
                vetted by Adesewa Concept Ltd and AAIRI’s communications partners.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pb-6">
            {MEDIA_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.label;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setActiveTab(tab.label)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-primary text-primary-fg'
                      : 'border border-border bg-surface text-muted hover:text-fg'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading && <p className="text-sm text-muted">Loading published items…</p>}

          {!loading && error === 'unavailable' && (
            <EmptyState
              icon={Newspaper}
              title="Newsroom is temporarily unavailable"
              description="Published updates could not be loaded from the programme database."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          )}

          {!loading && error === 'empty' && (
            <EmptyState
              icon={Newspaper}
              title={`No approved ${activeTab === 'All' ? 'media items' : activeTab.toLowerCase()} published yet`}
              description="In line with AAIRI’s content governance standards, no placeholder press releases, unapproved photographs, or unconfirmed announcements are displayed."
              ctaLabel="Submit a Media Enquiry"
              ctaTo="/contact?category=Media+enquiry"
            />
          )}

          {!loading && items.length > 0 && (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => {
                const cover = mediaAssetUrl(item.coverUrl);
                return (
                  <li key={item.id} className="overflow-hidden rounded-lg border border-border bg-surface">
                    <Link to={`/media/${item.slug}`} className="block hover:opacity-90">
                      {cover ? (
                        <img src={cover} alt="" className="aspect-video w-full object-cover" />
                      ) : (
                        <div className="aspect-video bg-surface-elevated" />
                      )}
                      <div className="p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                          {item.categoryName || item.contentType.replaceAll('_', ' ')} · {formatDate(item.publishedAt)}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-bold">{item.title}</h3>
                        {item.excerpt ? <p className="mt-2 line-clamp-3 text-sm text-muted">{item.excerpt}</p> : null}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Container>
      </Section>
    </>
  );
}
