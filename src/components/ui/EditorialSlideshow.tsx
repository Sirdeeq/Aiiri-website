import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

export type EditorialSlide = {
  id: string;
  src: string;
  title: string;
  caption?: string;
  imgClassName?: string;
};

type AspectRatio = '16/9' | '4/3' | '4/5' | '21/9' | '1/1';

interface EditorialSlideshowProps {
  slides: EditorialSlide[];
  label: string;
  aspect?: AspectRatio;
  intervalMs?: number;
  className?: string;
}

const ASPECT_CLASSES: Record<AspectRatio, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '4/5': 'aspect-[4/5]',
  '21/9': 'aspect-[21/9]',
  '1/1': 'aspect-square',
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function EditorialSlideshow({
  slides,
  label,
  aspect = '4/5',
  intervalMs = 5200,
  className = '',
}: EditorialSlideshowProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const slide = slides[index] ?? slides[0];

  useEffect(() => {
    if (reduceMotion || paused || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((current) => (current + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, paused, reduceMotion, slides.length]);

  const goTo = (next: number, dir: number) => {
    setDirection(dir);
    setIndex((next + slides.length) % slides.length);
    setPaused(true);
  };

  if (!slide) return null;

  return (
    <figure
      className={`group relative overflow-hidden rounded-xl border border-border ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setPaused(false);
        }
      }}
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className={`relative w-full overflow-hidden ${ASPECT_CLASSES[aspect]}`}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={slide.id}
            className="absolute inset-0"
            custom={direction}
            initial={{ opacity: 0, x: reduceMotion ? 0 : 28 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduceMotion ? 0 : -24 * direction }}
            transition={{ duration: reduceMotion ? 0 : 0.38, ease: EASE }}
          >
            <img
              src={slide.src}
              alt={slide.title}
              loading="eager"
              decoding="async"
              className={`h-full w-full object-cover ${slide.imgClassName ?? 'object-center'}`}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25"
              aria-hidden="true"
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 pb-12 sm:p-8 sm:pb-14">
          <div className="flex items-center justify-between">
            <span className="inline-block border-b border-white/50 pb-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              {label}
            </span>
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
              {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>
          <div className="max-w-md">
            <p className="font-display text-sm font-semibold text-white drop-shadow-sm sm:text-base">
              {slide.title}
            </p>
            {slide.caption && (
              <p className="mt-1 text-xs text-white/85 drop-shadow-sm">{slide.caption}</p>
            )}
          </div>
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1, -1)}
              className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
              aria-label="Previous leader"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1, 1)}
              className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
              aria-label="Next leader"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {slides.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(dotIndex, dotIndex > index ? 1 : -1)}
                  className={`h-1.5 rounded-full transition-all ${
                    dotIndex === index ? 'w-6 bg-accent' : 'w-1.5 bg-white/55 hover:bg-white'
                  }`}
                  aria-label={`Show ${item.title}`}
                  aria-current={dotIndex === index ? true : undefined}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </figure>
  );
}
