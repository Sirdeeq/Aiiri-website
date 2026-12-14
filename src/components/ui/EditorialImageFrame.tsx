import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

type AspectRatio = '16/9' | '4/3' | '4/5' | '21/9' | '1/1';
type VisualTone = 'green' | 'teal' | 'gold';

interface EditorialImageFrameProps {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  label: string;
  caption?: string;
  aspect?: AspectRatio;
  tone?: VisualTone;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

const ASPECT_CLASSES: Record<AspectRatio, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '4/5': 'aspect-[4/5]',
  '21/9': 'aspect-[21/9]',
  '1/1': 'aspect-square',
};

const TONE_ACCENTS: Record<VisualTone, string> = {
  green: 'from-primary/20 via-surface-elevated to-secondary/15',
  teal: 'from-secondary/25 via-surface-elevated to-primary/10',
  gold: 'from-accent/20 via-band-contrast-bg to-secondary/20',
};

export function EditorialImageFrame({
  src,
  fallbackSrc,
  alt,
  label,
  caption,
  aspect = '16/9',
  tone = 'green',
  className = '',
  imgClassName = 'object-center',
  loading = 'lazy',
}: EditorialImageFrameProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(activeSrc) && !imgFailed;

  useEffect(() => {
    setActiveSrc(src);
    setImgFailed(false);
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setImgFailed(true);
  };

  return (
    <figure className={`group relative overflow-hidden rounded-xl border border-border ${className}`}>
      <div className={`relative w-full overflow-hidden ${ASPECT_CLASSES[aspect]}`}>
        {showImage ? (
          <>
            <motion.div
              className="h-full w-full"
              initial={{ scale: 1.04 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={activeSrc}
                alt={alt}
                loading={loading}
                decoding="async"
                onError={handleError}
                className={`h-full w-full object-cover ${imgClassName} transition-transform duration-700 group-hover:scale-[1.04]`}
              />
            </motion.div>
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/20"
              aria-hidden="true"
            />
            <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="inline-block border-b border-white/50 pb-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                  {label}
                </span>
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              </div>
              <div className="max-w-md">
                <p className="font-display text-sm font-semibold text-white drop-shadow-sm sm:text-base">
                  {alt}
                </p>
                {caption && <p className="mt-1 text-xs text-white/85 drop-shadow-sm">{caption}</p>}
              </div>
            </div>
          </>
        ) : (
          <div
            role="img"
            aria-label={alt}
            className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br p-6 sm:p-8 ${TONE_ACCENTS[tone]}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 400 240"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              preserveAspectRatio="none"
            >
              <path
                d="M0 190 Q120 120 230 165 T400 110"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M0 215 Q140 155 260 190 T400 140"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="330" cy="56" r="38" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-block border-b border-primary/50 pb-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {label}
              </span>
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            </div>

            <div className="relative z-10 max-w-md">
              <p className="font-display text-sm font-semibold text-fg sm:text-base">{alt}</p>
              {caption && <p className="mt-1 text-xs text-muted">{caption}</p>}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}
