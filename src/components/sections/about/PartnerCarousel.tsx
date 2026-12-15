import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { ReactNode } from 'react';

function useVisibleCount() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1200px)');
    const tablet = window.matchMedia('(min-width: 768px)');
    const sync = () => setCount(desktop.matches ? 3 : tablet.matches ? 2 : 1);
    sync();
    desktop.addEventListener('change', sync);
    tablet.addEventListener('change', sync);
    return () => {
      desktop.removeEventListener('change', sync);
      tablet.removeEventListener('change', sync);
    };
  }, []);

  return count;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function PartnerCarousel({
  itemCount,
  label,
  children,
}: {
  itemCount: number;
  label: string;
  children: ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; startScroll: number; dragging: boolean } | null>(
    null,
  );
  const labelId = useId();
  const visibleCount = useVisibleCount();
  const pageCount = Math.max(1, Math.ceil(itemCount / visibleCount));
  const [page, setPage] = useState(0);
  const canNavigate = itemCount > visibleCount;
  const atStart = page <= 0;
  const atEnd = page >= pageCount - 1;

  const scrollToPage = useCallback(
    (next: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const clamped = Math.max(0, Math.min(pageCount - 1, next));
      setPage(clamped);
      viewport.scrollTo({
        left: clamped * viewport.clientWidth,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [pageCount],
  );

  const syncPageFromScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const width = viewport.clientWidth || 1;
    const next = Math.round(viewport.scrollLeft / width);
    setPage(Math.max(0, Math.min(pageCount - 1, next)));
  }, [pageCount]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onScroll = () => syncPageFromScroll();
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => viewport.removeEventListener('scroll', onScroll);
  }, [syncPageFromScroll]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onResize = () => {
      const width = viewport.clientWidth || 1;
      const next = Math.round(viewport.scrollLeft / width);
      const clamped = Math.max(0, Math.min(Math.max(0, Math.ceil(itemCount / visibleCount) - 1), next));
      viewport.scrollTo({ left: clamped * width, behavior: 'auto' });
      setPage(clamped);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [itemCount, visibleCount]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const viewport = viewportRef.current;
    if (!viewport || !canNavigate) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: viewport.scrollLeft,
      dragging: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const viewport = viewportRef.current;
    if (!state || !viewport || event.pointerId !== state.pointerId) return;
    const delta = event.clientX - state.startX;
    if (!state.dragging && Math.abs(delta) < 8) return;
    state.dragging = true;
    viewport.scrollLeft = state.startScroll - delta;
    event.preventDefault();
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const viewport = viewportRef.current;
    if (!state || event.pointerId !== state.pointerId) return;
    drag.current = null;
    if (!viewport || !state.dragging) return;
    const width = viewport.clientWidth || 1;
    scrollToPage(Math.round(viewport.scrollLeft / width));
  };

  if (itemCount === 0) return null;

  return (
    <div
      className="mt-10"
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onKeyDown={(event) => {
        if (!canNavigate) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          scrollToPage(page - 1);
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          scrollToPage(page + 1);
        }
      }}
    >
      <p id={labelId} className="sr-only">
        {label}
      </p>

      <div className="relative">
        <div
          ref={viewportRef}
          className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overscroll-x-contain pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          tabIndex={canNavigate ? 0 : undefined}
          aria-label="Partner profiles"
        >
          {children}
        </div>
      </div>

      {canNavigate ? (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollToPage(page - 1)}
              disabled={atStart}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-fg shadow-[var(--shadow-sm)] transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous partners"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToPage(page + 1)}
              disabled={atEnd}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-fg shadow-[var(--shadow-sm)] transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next partners"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Partner slides">
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => scrollToPage(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === page ? 'w-6 bg-primary' : 'w-1.5 bg-border hover:bg-muted'
                }`}
                aria-label={`Show partner group ${index + 1} of ${pageCount}`}
                aria-current={index === page ? true : undefined}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const partnerSlideClassName =
  'flex min-w-0 shrink-0 grow-0 basis-full snap-start md:basis-[calc((100%-1rem)/2)] min-[1200px]:basis-[calc((100%-2rem)/3)]';
