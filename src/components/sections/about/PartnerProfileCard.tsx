import { ArrowRight, BadgeCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { resolvePartnerAsset } from '@/services/partners/partnerService';
import type { PartnerItem } from '@/types/partner';

function excerpt(value: string, max = 150) {
  const compact = value.trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

export function PartnerProfileCard({
  partner,
  onReadMore,
}: {
  partner: PartnerItem;
  onReadMore: () => void;
}) {
  const visual = resolvePartnerAsset(partner.logoPath || partner.photoPath);
  const portrait = Boolean(partner.photoPath && !partner.logoPath);
  const summary = partner.profile?.summary || partner.description;
  const extra = partner.profile?.training;

  return (
    <article className="flex h-full w-full flex-col rounded-2xl border border-border bg-surface-elevated p-5 shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] hover:border-primary/35 hover:shadow-[var(--shadow-md)] focus-within:border-primary/45">
      <div className="flex items-start justify-between gap-3">
        <div
          className={
            portrait
              ? 'h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full ring-1 ring-border'
              : 'flex h-[4.5rem] w-[7.5rem] items-center justify-center rounded-xl border border-border bg-logo-surface px-3 py-2'
          }
        >
          {visual ? (
            <img
              src={visual}
              alt={`${partner.name} logo`}
              loading="lazy"
              decoding="async"
              className={
                portrait
                  ? 'h-full w-full object-cover object-top'
                  : 'max-h-12 w-auto max-w-full object-contain'
              }
            />
          ) : (
            <span className="font-display text-lg font-extrabold text-primary/35">
              {partner.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>
        {partner.status === 'Confirmed' ? (
          <span
            className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary"
            title="Confirmed partner"
          >
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified
          </span>
        ) : (
          <Badge variant="default" className="text-[10px] uppercase tracking-[0.12em]">
            {partner.status}
          </Badge>
        )}
      </div>

      <h3 className="mt-4 font-display text-lg font-extrabold leading-snug tracking-tight text-fg">
        {partner.name}
      </h3>
      <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">
        {partner.category}
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{excerpt(summary)}</p>
      {extra ? <p className="mt-3 text-xs leading-relaxed text-muted/90">{excerpt(extra, 90)}</p> : null}

      <button
        type="button"
        onClick={onReadMore}
        className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary transition hover:text-primary-hover"
      >
        Read More
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  );
}
