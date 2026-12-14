import { ArrowDown, Info, ShieldAlert } from 'lucide-react';
import { CollapsibleItems } from '@/components/ui/ReadMore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { VALUE_CHAINS } from '@/data/value-chains';
import { PricingPlansSection } from '@/components/sections/PricingPlansSection';
import { Phase1ApplicationForm } from '@/features/applications/Phase1ApplicationForm';
import { usePageMeta } from '@/hooks/usePageMeta';

const SELECTION_CRITERIA = [
  'Stage of business development',
  'Revenue trajectory',
  'Scalability of business model',
  'Market potential',
  'Bankability',
  'Leadership quality of the founding team',
  'Social impact (women, youth, PWDs, and retirees)',
  'Environmental sustainability',
];

const REGISTRATION_JOURNEY = [
  { step: '01', title: 'Review Eligibility', detail: 'Confirm sector alignment and SME readiness criteria.' },
  { step: '02', title: 'Complete Application', detail: 'Submit enterprise profile once Phase 1 opens.' },
  { step: '03', title: 'Selection Notice', detail: 'Receive cohort selection or registration instructions.' },
  { step: '04', title: 'Approved Payment', detail: 'Pay the fee that is open for today’s date on your official invoice link.' },
  { step: '05', title: 'Confirmation', detail: 'Receive official onboarding credentials and schedule.' },
  { step: '06', title: 'Programme Prep', detail: 'Prepare baseline enterprise data for Weeks 1–2.' },
];

export default function ApplicationsPage() {
  usePageMeta({
    title: 'Call for Applications',
    description:
      'Review AAIRI eligibility, selection criteria, agricultural value chains, and register your interest ahead of the official application window.',
    canonicalPath: '/applications',
  });

  return (
    <>
      <PageHeader
        eyebrow="Phase 01 — Call for Applications"
        title="Take the Next Step Towards Investment Readiness."
        description="Complete the AAIRI Bootcamp Founder Diagnostic & Application Form, covering founder profile through declaration and data protection."
        breadcrumbs={[
          { label: 'Programme', to: '/programme' },
          { label: 'Call for Applications' },
        ]}
        statusLabel="Phase 1 Applications Open"
        actions={
          <a
            href="#application-form"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-fg shadow-sm transition-all hover:bg-primary-hover"
          >
            Start application
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        }
      />

      {/* Proposed 01–06 Registration Journey Strip */}
      <Section tone="surface" className="py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-4">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Phase 1 Registration Journey
            </p>
            <p className="text-xs text-muted">Complete the Founder Diagnostic & Application Form below to receive a reference number</p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-hairline">
            <CollapsibleItems
              items={REGISTRATION_JOURNEY}
              initialCount={3}
              expandAt="md"
              renderItem={(item) => (
                <div key={item.step} className="lg:px-5 lg:first:pl-0 lg:last:pr-0">
                  <span className="font-display text-2xl font-extrabold text-primary">{item.step}</span>
                  <h2 className="mt-2 font-display text-sm font-bold text-fg">{item.title}</h2>
                  <p className="mt-1 text-xs text-muted">{item.detail}</p>
                </div>
              )}
            />
          </div>
        </Container>
      </Section>

      <PricingPlansSection />

      {/* Selection Criteria & Value Chains (Editorial Split, No Cards) */}
      <Section>
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Evaluation Framework
              </p>
              <h2 className="mt-3 text-2xl font-extrabold text-fg sm:text-3xl">
                Eight Selection Criteria
              </h2>
              <div className="mt-6 divide-y divide-hairline border-y border-hairline">
                <CollapsibleItems
                  items={SELECTION_CRITERIA}
                  initialCount={4}
                  as="ul"
                  expandAt="lg"
                  renderItem={(criterion, index) => (
                    <li key={criterion} className="flex min-h-11 items-center gap-3 py-3 text-sm text-fg">
                      <span className="font-display text-xs font-bold text-primary">
                        0{index + 1}
                      </span>
                      <span>{criterion}</span>
                    </li>
                  )}
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <Badge variant="primary">Inclusive Growth Focus</Badge>
              <h2 className="mt-3 text-2xl font-extrabold text-fg sm:text-3xl">
                Who Should Apply?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                Growth-oriented African agribusiness SMEs across all 10+ agricultural value chains,
                with strong emphasis on enterprises led by or empowering{' '}
                <strong className="text-fg">
                  women, youth, persons with disabilities (PWDs), and retirees
                </strong>
                .
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {VALUE_CHAINS.map((vc) => (
                  <span
                    key={vc.id}
                    className="rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-fg"
                  >
                    {vc.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Quick Jump Banner to Registration Form */}
      <Section className="py-6 sm:py-8">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-primary/40 bg-primary/10 px-6 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-sm font-bold text-fg">
                Ready to register your agribusiness?
              </p>
              <p className="text-xs text-muted">
                Jump straight to the Founder Diagnostic & Application Form below.
              </p>
            </div>
            <a
              href="#application-form"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-fg shadow-sm transition-transform hover:translate-y-0.5"
            >
              <span>Go to Registration Form</span>
              <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </Container>
      </Section>

      {/* 7-Step Application Form */}
      <Section id="application-form" tone="elevated" className="scroll-mt-24">
        <Container>
          <div className="max-w-3xl">
            <Badge variant="primary">Phase 1 Intake</Badge>
            <h2 className="mt-3 text-2xl font-extrabold text-fg sm:text-3xl">
              Founder Diagnostic & Application Form
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              One section at a time. Use Continue to move forward. Your answers are reviewed by the
              secretariat after you submit.
            </p>
          </div>

          <Phase1ApplicationForm />

          <div className="mt-6 flex flex-col gap-3 text-xs text-muted sm:flex-row sm:gap-8">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <p>
                Upon submission, your application is stored securely and assigned an official{' '}
                <strong>AAIRI-2026-xxxxx</strong> reference number for secretariat review.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p>
                Explore the{' '}
                <Button to="/bootcamp" variant="ghost" size="sm" className="px-1 py-0 underline">
                  Eight-Week Online Bootcamp
                </Button>
                .
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
