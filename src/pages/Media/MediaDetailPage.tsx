import { Link, Navigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Download, Newspaper } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ApiClientError } from '@/services/api/client';
import { getMediaBySlug, getMediaPreview, mediaAssetUrl, type PublicMediaItem } from '@/services/media/mediaService';
import { LikeButton } from '@/components/content/LikeButton';
import { recordDownload, trackContentView } from '@/services/analytics/tracker';

function formatDate(value: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
}

function MediaImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-surface-elevated text-sm text-muted ${className || ''}`}>
        Image unavailable
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}

export default function MediaDetailPage({ preview = false }: { preview?: boolean }) {
  const { slug, token } = useParams();
  const [item, setItem] = useState<PublicMediaItem | null>(null);
  const [related, setRelated] = useState<PublicMediaItem[]>([]);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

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

  const cover = mediaAssetUrl(item.coverUrl);
  const embed = typeof item.payload?.videoUrl === 'string' ? item.payload.videoUrl : '';
  const uploadedVideo = mediaAssetUrl(item.videoAssetUrl);
  const gallery = item.gallery || [];
  const documentAsset = item.documentAsset;
  const documentUrl = mediaAssetUrl(documentAsset?.url);
  const documentNote = typeof item.payload?.documentNote === 'string' ? item.payload.documentNote : '';
  const isPdf = Boolean(documentAsset?.mimeType?.includes('pdf') || documentUrl?.toLowerCase().includes('.pdf'));

  return (
    <>
      <PageHeader
        eyebrow={preview ? 'Private preview' : item.categoryName || 'Media'}
        title={item.title}
        description={item.excerpt || 'Official AAIRI media item.'}
        breadcrumbs={[{ label: 'Media & Updates', to: '/media' }, { label: item.title }]}
      />
      <Section>
        <Container>
          {preview ? (
            <p className="mb-6 rounded-md border border-warning/40 bg-warning/10 px-4 py-2 text-sm">
              This preview is not indexed and expires. Do not share the link publicly.
            </p>
          ) : null}
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{formatDate(item.publishedAt)}</p>
          {cover && gallery.length === 0 ? (
            <MediaImage src={cover} alt={item.title} className="mt-6 w-full rounded-lg border border-border bg-surface object-contain" />
          ) : null}
          {gallery.length > 0 ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((photo) => {
                const src = mediaAssetUrl(photo.url);
                return src ? (
                  <a key={photo.id} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-border bg-surface">
                    <MediaImage
                      src={src}
                      alt={photo.alt || item.title}
                      className="h-64 w-full object-contain"
                    />
                  </a>
                ) : null;
              })}
            </div>
          ) : null}
          {embed ? (
            <div className="mt-6 aspect-video overflow-hidden rounded-lg border border-border">
              <iframe title={item.title} src={embed} className="h-full w-full" allow="fullscreen" allowFullScreen />
            </div>
          ) : null}
          {uploadedVideo ? (
            <video src={uploadedVideo} className="mt-6 w-full rounded-lg border border-border" controls />
          ) : null}
          {documentUrl ? (
            <div className="mt-6 space-y-4 rounded-lg border border-border bg-surface-elevated p-4">
              {documentNote ? <p className="text-sm text-muted">{documentNote}</p> : null}
              {isPdf ? (
                <iframe title={item.title} src={documentUrl} className="h-[70vh] w-full rounded-md border border-border bg-surface" />
              ) : null}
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
          {item.contentType !== 'gallery' && item.bodyHtml?.trim() ? (
            <div className="prose-cms mt-8 max-w-3xl" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
          ) : !gallery.length && !embed && !uploadedVideo && !documentUrl && item.contentType !== 'gallery' ? (
            <p className="mt-8 text-sm text-muted">This item has no public body copy.</p>
          ) : null}
          {!preview ? <LikeButton contentId={item.id} /> : null}
          {related.length > 0 && (
            <div className="mt-16 border-t border-border pt-8">
              <h2 className="font-display text-lg font-bold">Related</h2>
              <ul className="mt-4 grid gap-4 md:grid-cols-3">
                {related.map((entry) => (
                  <li key={entry.id}>
                    <Link to={`/media/${entry.slug}`} className="font-medium hover:text-primary">
                      {entry.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
