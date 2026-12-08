import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';

const TOGGLE_CLASS =
  'inline-flex min-h-11 items-center gap-1.5 py-2 text-left text-xs font-bold uppercase tracking-wider text-primary hover:underline';

export function ReadMoreToggle({
  open,
  onToggle,
  hiddenCount,
  moreLabel,
  lessLabel = 'Show less',
  controlsId,
}: {
  open: boolean;
  onToggle: () => void;
  hiddenCount?: number;
  moreLabel?: string;
  lessLabel?: string;
  controlsId?: string;
}) {
  const label =
    moreLabel ??
    (hiddenCount && hiddenCount > 0 ? `Read more · ${hiddenCount} more` : 'Read more');

  return (
    <button
      type="button"
      onClick={onToggle}
      className={TOGGLE_CLASS}
      aria-expanded={open}
      aria-controls={controlsId}
    >
      {open ? lessLabel : label}
      {open ? (
        <ChevronUp className="h-4 w-4 shrink-0" aria-hidden />
      ) : (
        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
      )}
    </button>
  );
}

export function useCollapsedList<T>(
  items: readonly T[],
  initialCount: number,
  expandAt: 'md' | 'lg' | 'never' = 'never',
) {
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (expandAt === 'never') return;
    const query = expandAt === 'lg' ? '(min-width: 1024px)' : '(min-width: 768px)';
    const mq = window.matchMedia(query);
    const apply = () => setWide(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [expandAt]);

  const collapsed = !open && !wide;
  const hiddenCount = collapsed ? Math.max(0, items.length - initialCount) : 0;
  const visible = collapsed ? items.slice(0, initialCount) : items;
  return {
    open: open || wide,
    hiddenCount,
    visible,
    toggle: () => setOpen((value) => !value),
  };
}

export function ReadMore({
  preview,
  children,
  moreLabel = 'Read more',
  lessLabel = 'Show less',
}: {
  preview: ReactNode;
  children: ReactNode;
  moreLabel?: string;
  lessLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      {open ? (
        <div id={panelId}>{children}</div>
      ) : (
        preview
      )}
      <div className="mt-1">
        <ReadMoreToggle
          open={open}
          onToggle={() => setOpen((value) => !value)}
          moreLabel={moreLabel}
          lessLabel={lessLabel}
          controlsId={panelId}
        />
      </div>
    </div>
  );
}

export function ClampText({
  text,
  limit = 110,
  className = 'text-sm leading-relaxed text-muted',
}: {
  text: string;
  limit?: number;
  className?: string;
}) {
  if (text.length <= limit) {
    return <p className={className}>{text}</p>;
  }

  return (
    <ReadMore
      preview={<p className={className}>{`${text.slice(0, limit).trim()}…`}</p>}
    >
      <p className={className}>{text}</p>
    </ReadMore>
  );
}

export function CollapsibleItems<T>({
  items,
  initialCount,
  renderItem,
  as: Tag,
  moreLabel,
  lessLabel,
  expandAt = 'never',
}: {
  items: readonly T[];
  initialCount: number;
  renderItem: (item: T, index: number) => ReactNode;
  as?: 'div' | 'ul';
  moreLabel?: string;
  lessLabel?: string;
  expandAt?: 'md' | 'lg' | 'never';
}) {
  const list = useCollapsedList(items, initialCount, expandAt);
  const nodes = list.visible.map((item, index) => renderItem(item, index));
  const toggle =
    list.hiddenCount > 0 ? (
      <div className="col-span-full mt-1">
        <ReadMoreToggle
          open={list.open}
          onToggle={list.toggle}
          hiddenCount={list.hiddenCount}
          moreLabel={moreLabel}
          lessLabel={lessLabel}
        />
      </div>
    ) : null;

  if (Tag) {
    return (
      <>
        <Tag>{nodes}</Tag>
        {toggle}
      </>
    );
  }

  return (
    <>
      {nodes}
      {toggle}
    </>
  );
}
