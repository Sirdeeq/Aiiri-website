import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { LEGAL_DOCS } from '@/content/legal';
import { usePageMeta } from '@/hooks/usePageMeta';

const ORDER = ['privacy', 'refunds', 'terms'] as const;

export default function LegalIndexPage() {
  usePageMeta({
    title: 'Legal, privacy and payment terms',
    description:
      'AAIRI published Privacy Policy (NDPA 2023), Refund & Cancellation Policy, and Terms of Use from Adesewa Concept Ltd.',
    canonicalPath: '/legal',
  });

  return (
    <>
      <PageHeader
        eyebrow="Adesewa Concept Ltd · AAIRI"
        title="Legal & payment policies"
        description="Published policies for data protection, programme terms, and how fees, cancellations and refunds work. Flutterwave and applicants can review these pages directly."
        breadcrumbs={[{ label: 'Legal' }]}
        statusLabel="Published for operations"
      />
      <Section>
        <Container>
          <div className="mx-auto max-w-3xl space-y-6">
            <p className="rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-muted">
              These pages are live for operations and payment compliance. If the organisation later issues a signed
              counsel pack, it will be added here. Until then, the text on each page applies.
            </p>
            <ul className="space-y-4">
              {ORDER.map((id) => {
                const doc = LEGAL_DOCS[id];
                return (
                  <li key={id}>
                    <Link
                      to={doc.path}
                      className="block rounded-xl border border-border bg-surface p-5 transition hover:border-primary/40"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">{doc.eyebrow}</p>
                      <h2 className="mt-1 font-display text-xl font-bold text-fg">{doc.title}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{doc.description}</p>
                      <p className="mt-3 text-sm font-semibold text-primary">{doc.path} →</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </Section>
    </>
  );
}
