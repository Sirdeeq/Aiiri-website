import { Link } from 'react-router-dom';

export function GalleryFloatingNav({
  countLabel,
  onFilter,
}: {
  countLabel: string;
  onFilter?: () => void;
}) {
  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3"
      aria-label="Gallery shortcuts"
    >
      <div className="pointer-events-auto flex max-w-[calc(100%-5.5rem)] items-center gap-1 overflow-x-auto rounded-full border border-border bg-surface/85 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted shadow-[var(--shadow-md)] backdrop-blur-md sm:max-w-none">
        <Link to="/about" className="rounded-full px-3 py-1.5 hover:text-fg">
          About
        </Link>
        <Link to="/contact" className="rounded-full px-3 py-1.5 hover:text-fg">
          Contact
        </Link>
        {onFilter ? (
          <button type="button" onClick={onFilter} className="rounded-full px-3 py-1.5 hover:text-fg">
            Filter
          </button>
        ) : null}
        <span className="hidden px-3 py-1.5 text-fg sm:inline">{countLabel}</span>
      </div>
    </nav>
  );
}
