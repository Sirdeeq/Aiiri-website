import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { ABOUT_CONTENT } from '@/content/about';
import type { PartnerItem } from '@/types/partner';
import { PartnerCarousel, partnerSlideClassName } from './PartnerCarousel';
import { PartnerProfileCard } from './PartnerProfileCard';
import { PartnerProfileDialog } from './PartnerProfileDialog';

function orderedPartners(partners: PartnerItem[]) {
  const rank = new Map<string, number>(
    ABOUT_CONTENT.featuredPartnerIds.map((id, index) => [id, index]),
  );
  return [...partners].sort((a, b) => {
    const aRank = rank.has(a.id) ? rank.get(a.id)! : 100 + partners.indexOf(a);
    const bRank = rank.has(b.id) ? rank.get(b.id)! : 100 + partners.indexOf(b);
    return aRank - bRank;
  });
}

export function PartnerProfilesSection({ partners }: { partners: PartnerItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  if (!partners.length) return null;

  const items = orderedPartners(partners);
  const active = items.find((partner) => partner.id === activeId) ?? null;

  return (
    <Section tone="surface">
      <Container>
        <div className="max-w-3xl">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.22em] text-primary">
            Our Partners
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl lg:text-[2.6rem]">
            Partner Profiles
          </h2>
          <p className="mt-3 text-lg font-semibold leading-snug text-fg sm:text-xl">
            The collaborators shaping AAIRI delivery.
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted sm:text-base">
            Technology, community, trade, and secretariat partners working with Adesewa Concept Ltd
            to take African agribusinesses from readiness to investor engagement.
          </p>
        </div>

        <PartnerCarousel itemCount={items.length} label="Partner profiles">
          {items.map((partner) => (
            <div key={partner.id} className={partnerSlideClassName}>
              <PartnerProfileCard partner={partner} onReadMore={() => setActiveId(partner.id)} />
            </div>
          ))}
        </PartnerCarousel>
      </Container>

      {active ? <PartnerProfileDialog partner={active} onClose={() => setActiveId(null)} /> : null}
    </Section>
  );
}
