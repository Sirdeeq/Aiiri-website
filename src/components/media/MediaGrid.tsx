import { FileText, Images, Newspaper, Play } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { contentTypeLabel } from '@/components/media/galleryTypes';
import { mediaAssetUrl, type PublicMediaItem } from '@/services/media/mediaService';

function coverFor(item: PublicMediaItem) {
  const fromCover = mediaAssetUrl(item.coverUrl);
  if (fromCover) return fromCover;
  return mediaAssetUrl(item.gallery?.[0]?.url);
}

function formatDate(value: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function TypeGlyph({ type }: { type: string }) {
  const className = 'h-7 w-7 text-muted';
  if (type === 'video') return <Play className={className} aria-hidden="true" />;
  if (type === 'gallery') return <Images className={className} aria-hidden="true" />;
  if (type === 'document') return <FileText className={className} aria-hidden="true" />;
  return <Newspaper className={className} aria-hidden="true" />;
}

export function MediaCard({ item }: { item: PublicMediaItem }) {
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const cover = coverFor(item);
  const type = contentTypeLabel(item.contentType, item.categoryName);
  const date = formatDate(item.publishedAt);

  return (
    <Link
      to={`/media/${item.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface text-left shadow-[var(--shadow-sm)] transition hover:border-primary/40 hover:shadow-[var(--shadow-md)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-elevated">
        {cover && !failed ? (
          <motion.img
            src={cover}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
            whileHover={reduceMotion ? undefined : { scale: 1.05 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <TypeGlyph type={item.contentType} />
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-bg/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-fg backdrop-blur-sm">
          {type}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h2 className="font-display text-[0.95rem] font-semibold leading-snug text-fg line-clamp-2 group-hover:text-primary">
          {item.title}
        </h2>
        {item.excerpt ? <p className="text-xs leading-relaxed text-muted line-clamp-2">{item.excerpt}</p> : null}
        {date ? <p className="mt-auto pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{date}</p> : null}
      </div>
    </Link>
  );
}

export function MediaGrid({ items }: { items: PublicMediaItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.id}>
          <MediaCard item={item} />
        </li>
      ))}
    </ul>
  );
}

export function MediaGridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <li key={index} className="overflow-hidden rounded-xl border border-border">
          <div className="aspect-[16/10] animate-pulse bg-surface-elevated" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-4/5 animate-pulse rounded bg-surface-elevated" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-surface-elevated" />
          </div>
        </li>
      ))}
    </ul>
  );
}
