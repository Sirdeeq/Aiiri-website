import { type ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { PaymentRoadmap, paymentXp } from '@/features/payments/components/PaymentRoadmap';

const spring = { type: 'spring' as const, bounce: 0.22, visualDuration: 0.38 };

export function PaymentQuestLayout({
  current,
  eyebrow,
  title,
  hint,
  children,
}: {
  current: number;
  eyebrow: string;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  const xp = paymentXp(current);

  return (
    <Section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_color-mix(in_srgb,var(--color-primary)_18%,transparent),transparent_55%)]"
      />
      <Container className="relative max-w-3xl space-y-8">
        <PaymentRoadmap current={current} />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-fg sm:text-4xl">{title}</h1>
              {hint ? <p className="mt-2 max-w-xl text-sm text-muted">{hint}</p> : null}
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Quest XP</p>
              <p className="font-display text-2xl font-extrabold text-primary">{xp}</p>
            </div>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface-elevated">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${xp}%` }}
              transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.55 }}
            />
          </div>
        </motion.div>
        {children}
      </Container>
    </Section>
  );
}

export function QuestCard({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay }}
      whileHover={{ y: -3 }}
      className={`rounded-2xl border border-border bg-surface p-6 shadow-[0_18px_50px_rgba(0,0,0,0.12)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function CopyAllButton({ text, label = 'Copy all details' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-fg cursor-pointer"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? 'ok' : 'copy'}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          className="inline-flex items-center gap-2"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function CopyChip({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={`group flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-bg px-3.5 py-3 text-left cursor-pointer ${className}`}
    >
      <span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</span>
        <span className="mt-0.5 block font-medium text-fg">{value}</span>
      </span>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/12 text-primary">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? 'ok' : 'copy'}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.4, visualDuration: 0.22 }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

export function MethodQuestCard({
  title,
  xp,
  description,
  onClick,
  disabled,
  label,
  accent = false,
}: {
  title: string;
  xp: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
  label: string;
  accent?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.02, y: -4 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={spring}
      className={`w-full rounded-2xl border p-5 text-left cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        accent
          ? 'border-primary bg-primary text-primary-fg shadow-[0_12px_32px_color-mix(in_srgb,var(--color-primary)_35%,transparent)]'
          : 'border-border bg-surface text-fg'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold">{title}</p>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
            accent ? 'bg-primary-fg/15' : 'bg-primary/12 text-primary'
          }`}
        >
          {xp}
        </span>
      </div>
      <p className={`mt-2 text-sm ${accent ? 'opacity-90' : 'text-muted'}`}>{description}</p>
      <p className="mt-4 text-sm font-semibold">{label} →</p>
    </motion.button>
  );
}
