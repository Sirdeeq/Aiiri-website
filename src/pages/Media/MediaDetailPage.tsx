import { Link, Navigate, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Download, Newspaper } from 'lucide-react';
import { EditorialMasonry } from '@/components/media/EditorialMasonry';
import { GalleryFloatingNav } from '@/components/media/GalleryFloatingNav';
import { GalleryLightbox } from '@/components/media/GalleryLightbox';
import type { GalleryPhoto } from '@/components/media/galleryTypes';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { Section } from '@/components/ui/Section';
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

function CompactHeader({ item, preview }: { item: PublicMediaItem; preview?: boolean }) {
  return (
    <div className="border-b border-hairline bg-bg px-4 py-8 sm:px-8 sm:py-10">
      <Container>
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
          {preview ? 'Private preview' : 'AAIRI Visual Journal'}
        </p>
        <h1 className="mt-2 max-w-4xl font-display text-3xl font-extrabold tracking-tight text-fg sm:text-5xl">
          {item.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {item.excerpt || 'Official AAIRI media.'}
        </p>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          {[item.categoryName || item.contentType.replaceAll('_', ' '), formatDate(item.publishedAt)]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </Container>
    </div>
  );
}

export default function MediaDetailPage({ preview = false }: { preview?: boolean }) {
  const { slug, token } = useParams();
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

  if (missing) {
    return (
      <Section>
        <Container>
          <EmptyState
            icon={Newspaper}
            title="This item is not published"
            description="Drafts and unpublished items are not listed on the public newsroom."
            ctaLabel="Back to Media"
            ctaTo="/media"
          />
        </Container>
      </Section>
    );
  }

  if (unavailable) {
    return (
      <Section>
        <Container>
          <EmptyState
            icon={Newspaper}
            title="Newsroom is temporarily unavailable"
            description="Published items could not be loaded. Try again shortly."
            ctaLabel="Contact communications"
            ctaTo="/contact?category=Media+enquiry"
          />
        </Container>
      </Section>
    );
  }

  if (!item) {
    return (
      <Section>
        <Container>
          <p className="text-sm text-muted">Loading…</p>
        </Container>
      </Section>
    );
  }

  const embed = typeof item.payload?.videoUrl === 'string' ? item.payload.videoUrl : '';
  const uploadedVideo = mediaAssetUrl(item.videoAssetUrl);
  const documentAsset = item.documentAsset;
  const documentUrl = mediaAssetUrl(documentAsset?.url);
  const documentNote = typeof item.payload?.documentNote === 'string' ? item.payload.documentNote : '';
  const isPdf = Boolean(documentAsset?.mimeType?.includes('pdf') || documentUrl?.toLowerCase().includes('.pdf'));
  const isVisual = item.contentType === 'gallery' || photos.length > 1;
  const typeLabel = item.contentType.replaceAll('_', ' ');

  return (
    <div className="bg-bg pb-24">
      <CompactHeader item={item} preview={preview} />

      {isVisual ? (
        <div className="px-1 pt-1 sm:px-1">
          <EditorialMasonry photos={photos} onSelect={setLightbox} />
        </div>
      ) : (
        <Section>
          <Container>
            {item.contentType === 'video' && (embed || uploadedVideo) ? (
              <div className="overflow-hidden rounded-sm border border-border">
                {embed ? (
                  <div className="aspect-video">
                    <iframe title={item.title} src={embed} className="h-full w-full" allow="fullscreen" allowFullScreen />
                  </div>
                ) : (
                  <video src={uploadedVideo || undefined} className="w-full" controls />
                )}
              </div>
            ) : null}

            {item.contentType !== 'video' && photos[0] ? (
              <button type="button" className="block w-full" onClick={() => setLightbox(0)}>
                <img src={photos[0].src} alt={photos[0].alt} className="max-h-[70vh] w-full object-cover" />
              </button>
            ) : null}

            {documentUrl ? (
              <div className="mt-8 space-y-4 border border-border bg-surface p-5">
                {documentNote ? <p className="text-sm text-muted">{documentNote}</p> : null}
                {isPdf ? <iframe title={item.title} src={documentUrl} className="h-[70vh] w-full border border-border bg-surface" /> : null}
                <a
                  href={documentUrl}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
                  download={documentAsset?.filename}
                  onClick={() => {
                    if (item.id) void recordDownload(item.id);
                  }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download {documentAsset?.filename || 'document'}
                </a>
              </div>
            ) : null}

            {item.bodyHtml?.trim() ? (
              <div className="prose-cms mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
            ) : null}

            {!preview ? <LikeButton contentId={item.id} /> : null}
          </Container>
        </Section>
      )}

      {isVisual && item.bodyHtml?.trim() ? (
        <Container>
          <div className="prose-cms mx-auto max-w-3xl py-10" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
        </Container>
      ) : null}

      {isVisual && !preview ? (
        <Container>
          <LikeButton contentId={item.id} />
        </Container>
      ) : null}

      {related.length > 0 ? (
        <Container>
          <div className="mt-16 border-t border-hairline py-10">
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

      <GalleryFloatingNav countLabel={`${photos.length || 1} · ${typeLabel}`} />
      <GalleryLightbox photos={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </div>
  );
}
