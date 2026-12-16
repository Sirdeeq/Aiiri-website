import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Download, Newspaper } from 'lucide-react';
import { EditorialMasonry } from '@/components/media/EditorialMasonry';
import { GalleryFloatingNav } from '@/components/media/GalleryFloatingNav';
import { GalleryLightbox } from '@/components/media/GalleryLightbox';
import { mediaListPath, type GalleryPhoto, type MediaCategory } from '@/components/media/galleryTypes';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ApiClientError } from '@/services/api/client';
import { getMediaBySlug, getMediaPreview, mediaAssetUrl, type PublicMediaItem } from '@/services/media/mediaService';
import { LikeButton } from '@/components/content/LikeButton';
import { recordDownload, trackContentView } from '@/services/analytics/tracker';

function yearOf(value: string | null) {
  if (!value) return '';
  return String(new Date(value).getFullYear());
}

function formatDate(value: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

function tabForType(contentType: string): MediaCategory {
  const map: Record<string, MediaCategory> = {
    article: 'Articles',
    announcement: 'Announcements',
    press_release: 'Press Releases',
    gallery: 'Photo Gallery',
    video: 'Videos',
    document: 'Documents',
  };
  return map[contentType] || 'All';
}

function photosFromItem(item: PublicMediaItem): GalleryPhoto[] {
  const year = yearOf(item.publishedAt);
  const category = item.categoryName || item.contentType.replaceAll('_', ' ');
  const gallery: GalleryPhoto[] = [];
  (item.gallery || []).forEach((photo) => {
    const src = mediaAssetUrl(photo.url);
    if (!src) return;
    gallery.push({
      id: photo.id,
      src,
      alt: photo.alt || item.title,
      caption: photo.caption || photo.alt || item.title,
      category,
      year,
    });
  });
  if (gallery.length) return gallery;
  const cover = mediaAssetUrl(item.coverUrl);
  if (!cover) return [];
  return [{ id: 'cover', src: cover, alt: item.title, caption: item.title, category, year }];
}

function JournalHeader({
  item,
  preview,
  compact,
}: {
  item: PublicMediaItem;
  preview?: boolean;
  compact?: boolean;
}) {
  return (
    <header className={`border-b border-hairline bg-bg ${compact ? 'px-4 py-6 sm:px-8 sm:py-8' : 'px-4 py-10 sm:px-8 sm:py-14'}`}>
      <Container>
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          {preview ? 'Private preview' : 'AAIRI Visual Journal'}
        </p>
        <h1
          className={`mt-2 max-w-4xl font-display font-extrabold tracking-tight text-fg ${
            compact ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'
          }`}
        >
          {item.title}
        </h1>
        {item.excerpt ? (
          <p className={`mt-3 max-w-2xl leading-relaxed text-muted ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
            {item.excerpt}
          </p>
        ) : null}
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          {[item.categoryName || item.contentType.replaceAll('_', ' '), formatDate(item.publishedAt)]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </Container>
    </header>
  );
}

function ArticleBody({
  item,
  preview,
  onOpenCover,
}: {
  item: PublicMediaItem;
  preview?: boolean;
  onOpenCover?: () => void;
}) {
  const cover = mediaAssetUrl(item.coverUrl);
  return (
    <article className="px-4 py-10 sm:px-8">
      <Container>
        <div className="mx-auto max-w-3xl">
          {cover ? (
            <button type="button" className="mb-8 block w-full overflow-hidden" onClick={onOpenCover}>
              <img src={cover} alt={item.title} className="w-full object-cover" />
            </button>
          ) : null}
          {item.bodyHtml?.trim() ? (
            <div className="prose-cms" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
          ) : (
            <p className="text-sm text-muted">{item.excerpt}</p>
          )}
          {!preview ? <LikeButton contentId={item.id} /> : null}
        </div>
      </Container>
    </article>
  );
}

export default function MediaDetailPage({ preview = false }: { preview?: boolean }) {
  const { slug, token } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<PublicMediaItem | null>(null);
  const [related, setRelated] = useState<PublicMediaItem[]>([]);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (preview && token) {
          const result = await getMediaPreview(token);
          if (!cancelled) setItem(result.data.item);
          return;
        }
        if (!slug) return;
        const result = await getMediaBySlug(slug);
        if (cancelled) return;
        if (result.data.redirectTo) {
          setRedirectTo(result.data.redirectTo);
          return;
        }
        setItem(result.data.item);
        setRelated(result.data.related || []);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 404) setMissing(true);
        else setUnavailable(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, token, preview]);

  useEffect(() => {
    if (!preview && item?.id) trackContentView(item.id, `/media/${item.slug}`, item.title);
  }, [item?.id, item?.slug, item?.title, preview]);

  usePageMeta({
    title: item?.seo?.title || item?.title || (preview ? 'Preview' : 'Media'),
    description: item?.seo?.description || item?.excerpt || 'Official AAIRI media item.',
    canonicalPath: item ? `/media/${item.slug}` : '/media',
  });

  const photos = useMemo(() => (item ? photosFromItem(item) : []), [item]);

  if (redirectTo) return <Navigate to={`/media/${redirectTo}`} replace />;

  if (missing || unavailable) {
    return (
      <div className="px-4 py-16">
        <Container>
          <EmptyState
            icon={Newspaper}
            title={missing ? 'This item is not published' : 'Newsroom is temporarily unavailable'}
            description={
              missing
                ? 'Drafts and unpublished items are not listed on the public newsroom.'
                : 'Published items could not be loaded. Try again shortly.'
            }
            ctaLabel="Back to Media"
            ctaTo="/media"
          />
        </Container>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="px-4 py-16">
        <Container>
          <p className="text-sm text-muted">Loading…</p>
        </Container>
      </div>
    );
  }

  const type = item.contentType;
  const activeTab = tabForType(type);
  const embed = typeof item.payload?.videoUrl === 'string' ? item.payload.videoUrl : '';
  const uploadedVideo = mediaAssetUrl(item.videoAssetUrl);
  const documentAsset = item.documentAsset;
  const documentUrl = mediaAssetUrl(documentAsset?.url);
  const documentNote = typeof item.payload?.documentNote === 'string' ? item.payload.documentNote : '';
  const isPdf = Boolean(documentAsset?.mimeType?.includes('pdf') || documentUrl?.toLowerCase().includes('.pdf'));
  const isGallery = type === 'gallery';

  return (
    <div className="bg-bg pb-28">
      <JournalHeader item={item} preview={preview} compact={isGallery} />

      {isGallery ? (
        <div className="px-1 pt-1">
          <EditorialMasonry photos={photos} onSelect={setLightbox} />
        </div>
      ) : null}

      {type === 'video' ? (
        <div className="px-4 py-8 sm:px-8">
          <Container>
            <div className="overflow-hidden border border-border bg-black">
              {embed ? (
                <div className="aspect-video">
                  <iframe title={item.title} src={embed} className="h-full w-full" allow="fullscreen" allowFullScreen />
                </div>
              ) : uploadedVideo ? (
                <video src={uploadedVideo} className="aspect-video w-full" controls />
              ) : photos[0] ? (
                <img src={photos[0].src} alt={item.title} className="aspect-video w-full object-cover" />
              ) : null}
            </div>
            {item.bodyHtml?.trim() ? (
              <div className="prose-cms mx-auto mt-8 max-w-3xl" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
            ) : null}
            {!preview ? <LikeButton contentId={item.id} /> : null}
          </Container>
        </div>
      ) : null}

      {type === 'document' ? (
        <div className="px-4 py-8 sm:px-8">
          <Container>
            <div className="border border-border bg-surface p-5 sm:p-8">
              {documentNote ? <p className="mb-4 text-sm text-muted">{documentNote}</p> : null}
              {isPdf && documentUrl ? (
                <iframe title={item.title} src={documentUrl} className="h-[70vh] w-full border border-border bg-bg" />
              ) : photos[0] ? (
                <img src={photos[0].src} alt={item.title} className="w-full object-contain" />
              ) : null}
              {documentUrl ? (
                <a
                  href={documentUrl}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                  download={documentAsset?.filename}
                  onClick={() => {
                    if (item.id) void recordDownload(item.id);
                  }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download {documentAsset?.filename || 'document'}
                </a>
              ) : null}
            </div>
            {!preview ? <LikeButton contentId={item.id} /> : null}
          </Container>
        </div>
      ) : null}

      {type === 'article' || type === 'announcement' || type === 'press_release' ? (
        <ArticleBody item={item} preview={preview} onOpenCover={() => setLightbox(0)} />
      ) : null}

      {isGallery && item.bodyHtml?.trim() ? (
        <Container>
          <div className="prose-cms mx-auto max-w-3xl py-10" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
        </Container>
      ) : null}

      {isGallery && !preview ? (
        <Container>
          <LikeButton contentId={item.id} />
        </Container>
      ) : null}

      {related.length > 0 ? (
        <Container>
          <div className="mt-10 border-t border-hairline py-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">Related</p>
            <ul className="mt-4 grid gap-4 md:grid-cols-3">
              {related.map((entry) => (
                <li key={entry.id}>
                  <Link to={`/media/${entry.slug}`} className="font-display text-lg font-semibold hover:text-primary">
                    {entry.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      ) : null}

      <GalleryFloatingNav
        active={activeTab}
        onSelect={(tab) => navigate(mediaListPath(tab))}
        countLabel={isGallery ? `${photos.length} frames` : undefined}
      />
      {photos.length ? (
        <GalleryLightbox photos={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
      ) : null}
    </div>
  );
}
