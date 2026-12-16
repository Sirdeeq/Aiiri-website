import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { MASONRY_ASPECTS } from './galleryTypes';

export function GalleryImage({
  src,
  alt,
  caption,
  category,
  year,
  index = 0,
  onSelect,
}: {
  src: string;
  alt: string;
  caption?: string;
  category?: string;
  year?: string;
  index?: number;
  onSelect?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const aspect = MASONRY_ASPECTS[index % MASONRY_ASPECTS.length];

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group relative mb-1 block w-full break-inside-avoid overflow-hidden bg-surface-elevated text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className={`relative ${aspect} w-full overflow-hidden`}>
        {failed ? (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-elevated text-[11px] uppercase tracking-[0.16em] text-muted">
            Unavailable
          </div>
        ) : (
          <motion.img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
            whileHover={reduceMotion || !onSelect ? undefined : { scale: 1.06 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-3 pb-2.5 pt-10 opacity-100 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
          <p className="font-display text-[11px] font-semibold tracking-wide text-white">{caption || alt}</p>
          {(category || year) && (
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/75">
              {[category, year].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}
