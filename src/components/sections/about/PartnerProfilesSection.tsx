import { MapPin, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Container } from '@/components/ui/Container';
import { ReadMore } from '@/components/ui/ReadMore';
import { Section } from '@/components/ui/Section';
import { resolvePartnerAsset } from '@/services/partners/partnerService';
import type { PartnerItem } from '@/types/partner';

function PartnerVisual({ partner, index }: { partner: PartnerItem; index: number }) {
  const visual = resolvePartnerAsset(partner.photoPath || partner.logoPath);
  const portrait = Boolean(partner.photoPath);

  if (!visual) {
    return (
      <div className="flex aspect-[4/5] min-h-52 items-center justify-center bg-primary/10 sm:min-h-64">
        <span className="font-display text-5xl font-extrabold text-primary/30">0{index + 1}</span>
      </div>
    );
  }

  if (portrait) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e8ece8]">
        <img src={visual} alt={partner.name} className="h-full w-full object-cover object-top" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f1c16]/80 to-transparent p-4 sm:p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
            0{index + 1} · {partner.category}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex aspect-[4/5] min-h-52 items-center justify-center bg-[#f4f6f3] p-8 sm:min-h-64 sm:p-10">
      <img src={visual} alt={partner.name} className="max-h-28 w-auto max-w-full object-contain sm:max-h-36" />
    </div>
  );
}

function PartnerCard({ partner, index }: { partner: PartnerItem; index: number }) {
  const details = partner.profile;
  const hasLongCopy = Boolean(details?.training || details?.consulting || details?.success);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#dce3df] bg-white shadow-[0_18px_50px_-28px_rgba(36,82,64,0.45)]">
      <PartnerVisual partner={partner} index={index} />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <Badge variant="primary">{partner.status}</Badge>
        <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-fg sm:text-2xl">{partner.name}</h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">{partner.role}</p>
        <p className="mt-4 text-sm leading-relaxed text-muted">{details?.summary || partner.description}</p>

        {(details?.phone || details?.address) && (
          <div className="mt-5 space-y-2 border-t border-hairline pt-4 text-sm text-muted">
            {details.phone ? (
              <a href={`tel:${details.phone.replace(/\s+/g, '')}`} className="flex items-start gap-2 hover:text-primary">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{details.phone}</span>
              </a>
            ) : null}
            {details.address ? (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{details.address}</span>
              </p>
            ) : null}
          </div>
        )}

        {hasLongCopy ? (
          <div className="mt-4">
            <ReadMore
              preview={
                <p className="text-sm leading-relaxed text-muted">
                  {(details?.training || details?.consulting || details?.success || '').slice(0, 140)}
                  {(details?.training || details?.consulting || details?.success || '').length > 140 ? '…' : ''}
                </p>
              }
            >
              <div className="space-y-3 text-sm leading-relaxed text-muted">
                {details?.training ? (
                  <p>
                    <strong className="text-fg">Training. </strong>
                    {details.training}
                  </p>
                ) : null}
                {details?.consulting ? (
                  <p>
                    <strong className="text-fg">Consulting. </strong>
                    {details.consulting}
                  </p>
                ) : null}
                {details?.success ? <p>{details.success}</p> : null}
                {details?.skills ? <p>{details.skills}</p> : null}
                {details?.awards ? (
                  <p>
                    <strong className="text-fg">Awards. </strong>
                    {details.awards}
                  </p>
                ) : null}
                {details?.education ? (
                  <p>
                    <strong className="text-fg">Education. </strong>
                    {details.education}
                  </p>
                ) : null}
              </div>
            </ReadMore>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function PartnerProfilesSection({ partners }: { partners: PartnerItem[] }) {
  if (!partners.length) return null;

  return (
    <Section tone="surface" className="overflow-hidden">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Partner Profiles</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl lg:text-5xl">
              The collaborators shaping AAIRI delivery.
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted sm:text-base">
              Technology, community, trade, and secretariat partners working with Adesewa Concept Ltd
              to take African agribusinesses from readiness to investor engagement.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/80">
            {String(partners.length).padStart(2, '0')} featured partners
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
          {partners.map((partner, index) => (
            <PartnerCard key={partner.id} partner={partner} index={index} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
