import { MapPin, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Container } from '@/components/ui/Container';
import { ReadMore } from '@/components/ui/ReadMore';
import { Section } from '@/components/ui/Section';
import { ABOUT_CONTENT } from '@/content/about';
import { resolvePartnerAsset } from '@/services/partners/partnerService';
import type { PartnerItem } from '@/types/partner';

function PartnerMark({ partner, index }: { partner: PartnerItem; index: number }) {
  const visual = resolvePartnerAsset(partner.photoPath || partner.logoPath);
  const portrait = Boolean(partner.photoPath);

  return (
    <div className="flex w-full flex-col items-center gap-3 sm:w-40 sm:items-start lg:w-44">
      <div
        className={
          portrait
            ? 'relative h-36 w-36 overflow-hidden rounded-full ring-1 ring-[#dce3df] sm:h-40 sm:w-40 lg:h-44 lg:w-44'
            : 'flex h-28 w-full items-center justify-center rounded-2xl border border-[#dce3df] bg-white p-5 sm:h-40 sm:w-40 lg:h-44 lg:w-44 lg:p-6'
        }
      >
        {visual ? (
          <img
            src={visual}
            alt={partner.name}
            className={
              portrait
                ? 'h-full w-full object-cover object-top'
                : 'max-h-16 w-auto max-w-full object-contain sm:max-h-20'
            }
          />
        ) : (
          <span className="font-display text-2xl font-extrabold text-primary/35">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>
      <p className="hidden text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary sm:block">
        {String(index + 1).padStart(2, '0')} · {partner.category}
      </p>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <p>
      <strong className="font-extrabold text-fg">{label}</strong>
      <span className="mt-1 block text-muted">{value}</span>
    </p>
  );
}

function PartnerRow({ partner, index }: { partner: PartnerItem; index: number }) {
  const details = partner.profile;
  const hasLongCopy = Boolean(
    details?.training || details?.consulting || details?.success || details?.skills || details?.awards || details?.education,
  );

  return (
    <article className="grid grid-cols-1 items-start gap-6 py-10 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12 lg:py-12">
      <PartnerMark partner={partner} index={index} />

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">{partner.status}</Badge>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted sm:hidden">
            {partner.category}
          </span>
        </div>
        <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-fg sm:text-[1.75rem]">
          {partner.name}
        </h3>
        <p className="mt-1 text-sm font-bold text-primary">{partner.role}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">
          {details?.summary || partner.description}
        </p>

        {(details?.phone || details?.address) && (
          <div className="mt-5 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
            {details.phone ? (
              <a
                href={`tel:${details.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 font-semibold hover:text-primary"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                {details.phone}
              </a>
            ) : null}
            {details.address ? (
              <p className="inline-flex items-start gap-2 font-semibold">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{details.address}</span>
              </p>
            ) : null}
          </div>
        )}

        {hasLongCopy ? (
          <div className="mt-5 max-w-2xl">
            <ReadMore
              preview={
                <p className="text-sm leading-relaxed text-muted">
                  {(details?.training || details?.consulting || '').slice(0, 160)}
                  {(details?.training || details?.consulting || '').length > 160 ? '…' : ''}
                </p>
              }
            >
              <div className="space-y-4 text-sm leading-relaxed">
                <ProfileField label="Training" value={details?.training} />
                <ProfileField label="Consulting" value={details?.consulting} />
                <ProfileField label="Success" value={details?.success} />
                <ProfileField label="Skills" value={details?.skills} />
                <ProfileField label="Awards" value={details?.awards} />
                <ProfileField label="Education" value={details?.education} />
              </div>
            </ReadMore>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function orderedPartners(partners: PartnerItem[]) {
  const rank = new Map(ABOUT_CONTENT.featuredPartnerIds.map((id, index) => [id, index]));
  return [...partners].sort((a, b) => {
    const aRank = rank.has(a.id) ? rank.get(a.id)! : 100 + partners.indexOf(a);
    const bRank = rank.has(b.id) ? rank.get(b.id)! : 100 + partners.indexOf(b);
    return aRank - bRank;
  });
}

export function PartnerProfilesSection({ partners }: { partners: PartnerItem[] }) {
  if (!partners.length) return null;
  const items = orderedPartners(partners);

  return (
    <Section tone="surface">
      <Container>
        <div className="max-w-3xl">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.22em] text-primary">
            Partner Profiles
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            The collaborators shaping AAIRI delivery.
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted sm:text-base">
            Technology, community, trade, and secretariat partners working with Adesewa Concept Ltd
            to take African agribusinesses from readiness to investor engagement.
          </p>
        </div>

        <div className="mt-4 divide-y divide-hairline border-y border-hairline sm:mt-6">
          {items.map((partner, index) => (
            <PartnerRow key={partner.id} partner={partner} index={index} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
