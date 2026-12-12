import { Check } from 'lucide-react';
import { motion } from 'motion/react';

const STEPS = [
  'Application',
  'Invoice',
  'Choose path',
  'Pay',
  'Verify',
  'Receipt',
];

export function paymentXp(current: number) {
  const clamped = Math.max(0, Math.min(STEPS.length - 1, current));
  return Math.round((clamped / (STEPS.length - 1)) * 100);
}

export function PaymentRoadmap({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex flex-col items-center gap-2 text-center">
            <motion.span
              layout
              animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={
                active
                  ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
                  : { type: 'spring', bounce: 0.3, visualDuration: 0.3 }
              }
              className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold ${
                done
                  ? 'bg-primary text-primary-fg'
                  : active
                    ? 'bg-primary text-primary-fg shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary)_22%,transparent)]'
                    : 'bg-surface-elevated text-muted'
              }`}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
            </motion.span>
            <span className={`text-[10px] uppercase tracking-[0.12em] ${active ? 'font-semibold text-fg' : 'text-muted'}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
