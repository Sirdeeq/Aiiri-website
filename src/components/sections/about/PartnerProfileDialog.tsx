import { useEffect, useId, useRef } from 'react';
import { BadgeCheck, ExternalLink, MapPin, Phone, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { resolvePartnerAsset } from '@/services/partners/partnerService';
import type { PartnerItem } from '@/types/partner';

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">{label}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{value}</p>
    </div>
  );
}

export function PartnerProfileDialog({
  partner,
  onClose,
}: {
  partner: PartnerItem;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const visual = resolvePartnerAsset(partner.logoPath || partner.photoPath);
  const portrait = Boolean(partner.photoPath && !partner.logoPath);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-bg/70 backdrop-blur-[2px]"
        aria-label="Close partner profile"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-[var(--shadow-lg)] sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className={
                portrait
                  ? 'h-16 w-16 shrink-0 overflow-hidden rounded-full ring-1 ring-border'
                  : 'flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-border bg-logo-surface p-2'
              }
            >
              {visual ? (
                <img
                  src={visual}
                  alt=""
                  className={
                    portrait
                      ? 'h-full w-full object-cover object-top'
                      : 'max-h-12 w-auto max-w-full object-contain'
                  }
                />
              ) : (
                <span className="font-display text-sm font-extrabold text-primary/40">AAIRI</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{partner.status}</Badge>
                {partner.status === 'Confirmed' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified partner
                  </span>
                ) : null}
              </div>
              <h2 id={titleId} className="mt-2 font-display text-xl font-extrabold tracking-tight text-fg sm:text-2xl">
                {partner.name}
              </h2>
              <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">
                {partner.category}
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-muted transition hover:bg-surface-elevated hover:text-fg"
            aria-label="Close partner profile"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <p className="text-sm font-semibold leading-relaxed text-fg">{partner.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {partner.profile?.summary || partner.description}
          </p>

          <div className="mt-6 space-y-5">
            <Field label="Training" value={partner.profile?.training} />
            <Field label="Consulting" value={partner.profile?.consulting} />
            <Field label="Success" value={partner.profile?.success} />
            <Field label="Skills" value={partner.profile?.skills} />
            <Field label="Awards" value={partner.profile?.awards} />
            <Field label="Education" value={partner.profile?.education} />
          </div>

          {(partner.profile?.phone || partner.profile?.address || partner.website) && (
            <div className="mt-6 space-y-3 border-t border-hairline pt-5 text-sm text-muted">
              {partner.profile?.phone ? (
                <a
                  href={`tel:${partner.profile.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 font-semibold hover:text-primary"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {partner.profile.phone}
                </a>
              ) : null}
              {partner.profile?.address ? (
                <p className="flex items-start gap-2 font-semibold">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{partner.profile.address}</span>
                </p>
              ) : null}
              {partner.website ? (
                <a
                  href={partner.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-primary hover:text-primary-hover"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Visit website
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
