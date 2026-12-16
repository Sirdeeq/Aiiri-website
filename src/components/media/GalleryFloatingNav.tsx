import { MEDIA_TABS, mediaListPath, type MediaCategory } from './galleryTypes';

export function GalleryFloatingNav({
  active,
  onSelect,
  countLabel,
}: {
  active?: MediaCategory;
  onSelect?: (tab: MediaCategory) => void;
  countLabel?: string;
}) {
  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2 sm:px-3"
      aria-label="Media types"
    >
      <div className="pointer-events-auto flex max-w-[calc(100%-4.75rem)] items-center gap-0.5 overflow-x-auto rounded-full border border-border bg-surface/90 px-1.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted shadow-[var(--shadow-md)] backdrop-blur-md sm:max-w-none sm:gap-1 sm:px-2 sm:text-[11px] sm:tracking-[0.14em]">
        {MEDIA_TABS.map((tab) => {
          const isActive = tab === (active || 'All');
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelect?.(tab)}
              className={`shrink-0 rounded-full px-2.5 py-1.5 whitespace-nowrap transition sm:px-3 ${
                isActive ? 'bg-fg text-bg' : 'hover:text-fg'
              }`}
            >
              {tab}
            </button>
          );
        })}
        {countLabel ? (
          <span className="shrink-0 px-2.5 py-1.5 whitespace-nowrap text-fg sm:px-3">{countLabel}</span>
        ) : null}
      </div>
    </nav>
  );
}

export { mediaListPath };
