import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { EditorialImageFrame } from '@/components/ui/EditorialImageFrame';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { CollapsibleItems, ReadMore } from '@/components/ui/ReadMore';
import { ABOUT_CONTENT } from '@/content/about';
import { editorialImage } from '@/data/editorial-images';
import { useAboutPartners } from '@/hooks/usePartners';
import { resolvePartnerAsset } from '@/services/partners/partnerService';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function AboutPage() {
  usePageMeta({
    title: 'About AAIRI',
    description:
      'Learn about AAIRI’s objectives, strategic value proposition, leadership by Princess Adesola O. Debbie Daramola, and initiating organisation Adesewa Concept Ltd.',
    canonicalPath: '/about',
  });

  const [bioExpanded, setBioExpanded] = useState(false);
  const { partners: featuredPartners } = useAboutPartners();

  return (
    <>
      <PageHeader
        eyebrow={ABOUT_CONTENT.eyebrow}
        title={ABOUT_CONTENT.title}
        description={ABOUT_CONTENT.description}
        breadcrumbs={[{ label: 'About AAIRI' }]}
        statusLabel="2026–2027 Programme"
        tone="teal"
      />

      {/* Editorial Context Split */}
      <Section>
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <EditorialImageFrame
                src={editorialImage('aboutOverview')}
                alt="African agribusiness leaders and modern agricultural production"
                label="Background & Context"
                caption="Bridging enterprise-level investment readiness and public-sector policy leadership."
                aspect="4/3"
                tone="green"
              />
            </div>

            <div className="space-y-4 lg:col-span-6">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Why AAIRI Was Established
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
                Closing the Twin Gaps in African Agribusiness.
              </h2>
              <ReadMore
                preview={
                  <p className="max-w-prose text-base leading-relaxed text-muted">
                    {ABOUT_CONTENT.context[0]}
                  </p>
                }
              >
                <div className="space-y-4">
                  {ABOUT_CONTENT.context.slice(1).map((paragraph) => (
                    <p key={paragraph} className="max-w-prose text-base leading-relaxed text-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </ReadMore>
            </div>
          </div>
        </Container>
      </Section>

      {/* Hairline-Divided Objectives Ledger (No Cards) */}
      <Section tone="surface">
        <Container>
          <div className="max-w-3xl">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Strategic Mandate
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
              Primary &amp; Secondary Objectives
            </h2>
          </div>

          <div className="mt-10 divide-y divide-hairline border-y border-hairline md:grid md:grid-cols-2 md:divide-x md:divide-y-0 lg:grid-cols-4">
            <CollapsibleItems
              items={ABOUT_CONTENT.primaryObjectives}
              initialCount={2}
              expandAt="md"
              renderItem={(obj, index) => (
                <div key={obj.title} className="py-7 md:px-6 lg:first:pl-0 lg:last:pr-0">
                  <span className="font-display text-3xl font-extrabold text-primary/40">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-fg">{obj.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{obj.text}</p>
                </div>
              )}
            />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-lg font-bold text-fg">Secondary Objectives</h3>
              <p className="mt-2 text-sm text-muted">
                Supporting long-term institutional capacity, replication, and inclusive empowerment.
              </p>
            </div>
            <div className="lg:col-span-8">
              <CollapsibleItems
                items={ABOUT_CONTENT.secondaryObjectives}
                initialCount={2}
                expandAt="md"
                as="ul"
                renderItem={(item) => (
                  <li
                    key={item}
                    className="mb-4 border-l-2 border-primary/40 pl-4 text-sm text-muted"
                  >
                    {item}
                  </li>
                )}
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* Editorial Leadership Spread */}
      <Section>
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <EditorialImageFrame
                src={editorialImage('leadership')}
                alt={ABOUT_CONTENT.leadership.name}
                label="Programme Leadership"
                caption="Programme Lead, Adesewa Concept Ltd"
                aspect="4/5"
                tone="gold"
                imgClassName="object-top"
              />
            </div>

            <div className="lg:col-span-7">
              <Badge variant="accent">Initiator &amp; Programme Lead</Badge>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
                {ABOUT_CONTENT.leadership.name}
              </h2>

              <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
                {ABOUT_CONTENT.leadership.roles.map((role) => (
                  <li key={role} className="py-2.5 text-sm font-medium text-primary">
                    {role}
                  </li>
                ))}
              </ul>

              <p className="mt-6 max-w-prose text-base leading-relaxed text-muted">
                {ABOUT_CONTENT.leadership.bio}
              </p>

              <button
                type="button"
                aria-expanded={bioExpanded}
                onClick={() => setBioExpanded((prev) => !prev)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary hover:underline cursor-pointer"
              >
                {bioExpanded ? 'Hide Vision Statement' : 'Read Broader Vision'}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${bioExpanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {bioExpanded && (
                <p className="mt-3 max-w-prose border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted">
                  Sustainable African agricultural development requires simultaneously building
                  enterprise capacity, mobilising patient capital, and honouring the leaders in
                  government and civil society who create the enabling conditions for both.
                </p>
              )}
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="surface">
        <Container>
          <div className="max-w-3xl">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Partner Profiles
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
              The collaborators shaping AAIRI delivery.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Featured partners appear here in the order set from the AAIRI admin. Hide a profile in
              admin to remove it from this page without deleting the record.
            </p>
          </div>

          <div className="mt-12 space-y-0 divide-y divide-hairline border-y border-hairline">
            {featuredPartners.map((partner, index) => {
              const visual = resolvePartnerAsset(partner.photoPath || partner.logoPath);
              const isPortrait = Boolean(partner.photoPath);
              return (
                <article
                  key={partner.id}
                  className="grid items-start gap-8 py-10 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-4">
                    {visual ? (
                      isPortrait ? (
                        <EditorialImageFrame
                          src={visual}
                          alt={partner.name}
                          label={`0${index + 1}`}
                          caption={partner.category}
                          aspect="4/5"
                          tone={index % 2 === 0 ? 'gold' : 'green'}
                          imgClassName="object-top"
                        />
                      ) : (
                        <div className="flex min-h-44 items-center justify-center rounded-2xl border border-hairline bg-logo-surface p-8">
                          <img src={visual} alt={partner.name} className="max-h-24 w-auto object-contain" />
                        </div>
                      )
                    ) : (
                      <div className="flex min-h-44 items-center justify-center rounded-2xl bg-primary/10">
                        <span className="font-display text-4xl font-extrabold text-primary/40">
                          0{index + 1}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-8">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{partner.role}</p>
                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                      {partner.name}
                    </h3>
                    <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted sm:text-base">
                      {partner.profile?.summary || partner.description}
                    </p>
                    <dl className="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-2">
                      {partner.profile?.phone ? (
                        <div>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-fg">Phone</dt>
                          <dd>
                            <a href={`tel:${partner.profile.phone.replace(/\s+/g, '')}`} className="hover:text-primary">
                              {partner.profile.phone}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      {partner.profile?.address ? (
                        <div>
                          <dt className="text-[11px] font-bold uppercase tracking-wider text-fg">Address</dt>
                          <dd>{partner.profile.address}</dd>
                        </div>
                      ) : null}
                    </dl>
                    {partner.profile?.training || partner.profile?.consulting || partner.profile?.success ? (
                      <div className="mt-5">
                        <ReadMore
                          preview={
                            <p className="text-sm leading-relaxed text-muted">
                              {partner.profile.training ||
                                partner.profile.consulting ||
                                partner.profile.success?.slice(0, 160)}
                            </p>
                          }
                        >
                          <div className="space-y-3 text-sm leading-relaxed text-muted">
                            {partner.profile.training ? (
                              <p>
                                <strong className="text-fg">Training. </strong>
                                {partner.profile.training}
                              </p>
                            ) : null}
                            {partner.profile.consulting ? (
                              <p>
                                <strong className="text-fg">Consulting. </strong>
                                {partner.profile.consulting}
                              </p>
                            ) : null}
                            {partner.profile.success ? <p>{partner.profile.success}</p> : null}
                            {partner.profile.skills ? <p>{partner.profile.skills}</p> : null}
                            {partner.profile.awards ? (
                              <p>
                                <strong className="text-fg">Awards. </strong>
                                {partner.profile.awards}
                              </p>
                            ) : null}
                            {partner.profile.education ? (
                              <p>
                                <strong className="text-fg">Education. </strong>
                                {partner.profile.education}
                              </p>
                            ) : null}
                          </div>
                        </ReadMore>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* Initiating Organisation — ACL (Separated from AAIRI Targets) */}
      <Section tone="elevated">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge variant="default">Initiating Organisation — Prior Track Record</Badge>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-fg">
                {ABOUT_CONTENT.initiator.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {ABOUT_CONTENT.initiator.summary}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/programme">
                  Explore AAIRI Programme
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button to="/contact" variant="outline">
                  Contact Secretariat
                </Button>
              </div>
            </div>

            <div className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
              <CollapsibleItems
                items={ABOUT_CONTENT.initiator.reportedActivities}
                initialCount={2}
                expandAt="md"
                renderItem={(activity) => (
                  <div key={activity} className="flex items-start gap-3 py-4 text-sm text-fg">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{activity}</span>
                  </div>
                )}
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
