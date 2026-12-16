import { motion } from 'motion/react';

export function GalleryFilters({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`relative shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition sm:text-[11px] ${
              active ? 'text-bg' : 'border border-border text-muted hover:text-fg'
            }`}
          >
            {active ? (
              <motion.span
                layoutId="media-type-pill"
                className="absolute inset-0 rounded-full bg-fg"
                transition={{ type: 'spring', bounce: 0.15, visualDuration: 0.35 }}
              />
            ) : null}
            <span className="relative z-10">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
