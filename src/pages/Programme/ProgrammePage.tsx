import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';
import { ProgrammeRoadmap } from '@/components/sections/ProgrammeRoadmap';
import { CollapsibleItems } from '@/components/ui/ReadMore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { EditorialImageFrame } from '@/components/ui/EditorialImageFrame';
import { EditorialSlideshow } from '@/components/ui/EditorialSlideshow';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { AWARD_LEADER_SLIDES } from '@/data/award-leaders';
import { editorialImage } from '@/data/editorial-images';
import { PROGRAMME_PHASES } from '@/data/programme-phases';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function ProgrammePage() {
  usePageMeta({
    title: 'Programme Overview',
    description:
      'Explore AAIRI’s four sequential phases and five components from the continent-wide Call for Applications to the Botswana and Canada Investor Forums.',
    canonicalPath: '/programme',
  });

  const [selectedId, setSelectedId] = useState(PROGRAMME_PHASES[0].id);
  const activePhase = PROGRAMME_PHASES.find((p) => p.id === selectedId) ?? PROGRAMME_PHASES[0];

  return (
    <>
      <PageHeader
        eyebrow="AAIRI 2026–2027"
        title="Programme Overview"
        description="A connected four-phase, five-component journey taking high-potential African agribusiness SMEs from continent-wide selection to international investor engagement."
        breadcrumbs={[{ label: 'Programme Overview' }]}
        statusLabel="Planned Programme"
      />

      {/* Connected Scroll-Animated Roadmap */}
      <Section tone="surface">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Connected Roadmap
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-fg sm:text-3xl">
                Five Milestones Across Four Phases
              </h2>
            </div>
          </div>

          <ProgrammeRoadmap />

          <div className="mt-10 flex items-start gap-3 border-l-2 border-warning pl-4 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <p>
              <strong className="text-fg">Schedule:</strong> Call for Applications runs December
              2026–25 January 2027; the online bootcamp is February–March 2027; the Botswana
              Pre-Investors Forum and Canada Investors Forum are both in June 2027. Shortlist size
              (10–20 vs 10–30 SMEs) remains pending confirmation.
            </p>
          </div>
        </Container>
      </Section>

      {/* Interactive Phase Deep-Dive (Tabbed Editorial View) */}
      <Section>
        <Container>
          <div className="-mx-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:mx-0 sm:px-0">
            <div className="flex min-w-max gap-2 border-b border-hairline pb-4 sm:min-w-0 sm:flex-wrap">
              {PROGRAMME_PHASES.map((phase) => (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setSelectedId(phase.id)}
                  className={`min-h-11 shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                    activePhase.id === phase.id
                      ? 'bg-primary text-primary-fg'
                      : 'border border-border bg-surface text-muted hover:text-fg'
                  }`}
                >
                  {phase.phaseLabel}: {phase.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="primary">{activePhase.phaseLabel}</Badge>
                <span className="text-xs font-semibold text-accent">
                  {activePhase.timelineLabel}
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold text-fg">{activePhase.title}</h2>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">
                {activePhase.overview}
              </p>

              <div className="mt-8 grid gap-8 border-t border-hairline pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-fg">
                    Objectives
                  </h3>
                  <div className="mt-3">
                    <CollapsibleItems
                      items={activePhase.objectives}
                      initialCount={2}
                      as="ul"
                      renderItem={(item) => (
                        <li key={item} className="mb-2.5 flex items-start gap-2 text-sm text-muted">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      )}
                    />
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-fg">
                    Key Activities
                  </h3>
                  <div className="mt-3">
                    <CollapsibleItems
                      items={activePhase.activities}
                      initialCount={2}
                      as="ul"
                      renderItem={(item) => (
                        <li key={item} className="mb-2.5 flex items-start gap-2 text-sm text-muted">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                <p className="text-xs text-muted">
                  <strong className="text-fg">Target:</strong> {activePhase.targetParticipants}
                </p>
                <Button to={activePhase.ctaRoute}>
                  {activePhase.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              {activePhase.id === 'phase-3a' ? (
                <EditorialSlideshow
                  slides={AWARD_LEADER_SLIDES.map((leader) => ({
                    id: leader.id,
                    src: leader.src,
                    title: leader.name,
                    caption: leader.caption,
                    imgClassName: leader.imgClassName,
                  }))}
                  label={activePhase.phaseLabel}
                  aspect="4/3"
                />
              ) : (
                <EditorialImageFrame
                  src={editorialImage(activePhase.id)}
                  alt={activePhase.title}
                  label={activePhase.phaseLabel}
                  caption={activePhase.expectedOutcomes[0]}
                  aspect="4/3"
                  tone="teal"
                  imgClassName={activePhase.id === 'phase-2' ? 'object-center' : undefined}
                />
              )}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
