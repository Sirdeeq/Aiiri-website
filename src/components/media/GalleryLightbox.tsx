import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import type { GalleryPhoto } from './galleryTypes';

export function GalleryLightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: GalleryPhoto[];
  index: number | null;
  onClose: () => void;
  onIndex: (next: number) => void;
}) {
  const reduceMotion = useReducedMotion();
  const photo = index === null ? null : photos[index];

  useEffect(() => {
    if (index === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onIndex((index - 1 + photos.length) % photos.length);
      if (event.key === 'ArrowRight') onIndex((index + 1) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, onClose, onIndex, photos.length]);

  return (
    <AnimatePresence>
      {photo ? (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-bg/95 text-fg backdrop-blur-sm"
          initial={{ opacity: reduceMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: reduceMotion ? 1 : 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold">{photo.caption || photo.alt}</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                {[photo.category, photo.year].filter(Boolean).join(' · ')}
                {photos.length > 1 ? ` · ${index! + 1} / ${photos.length}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border p-2 text-fg hover:border-primary hover:text-primary"
              aria-label="Close image viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-10"
            onTouchStart={(event) => {
              (event.currentTarget as HTMLDivElement & { _x?: number })._x = event.touches[0]?.clientX;
            }}
            onTouchEnd={(event) => {
              const start = (event.currentTarget as HTMLDivElement & { _x?: number })._x;
              if (start == null || photos.length < 2) return;
              const delta = event.changedTouches[0].clientX - start;
              if (delta > 50) onIndex((index! - 1 + photos.length) % photos.length);
              if (delta < -50) onIndex((index! + 1) % photos.length);
            }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className="max-h-full max-w-full object-contain"
            />
            {photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => onIndex((index! - 1 + photos.length) % photos.length)}
                  className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/80 text-fg sm:flex"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onIndex((index! + 1) % photos.length)}
                  className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/80 text-fg sm:flex"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
