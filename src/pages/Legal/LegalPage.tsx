import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { LEGAL_DOCS, type LegalDocId } from '@/content/legal';
import { usePageMeta } from '@/hooks/usePageMeta';

interface LegalPageProps {
  type: LegalDocId;
}

export default function LegalPage({ type }: LegalPageProps) {
  const doc = LEGAL_DOCS[type];

  usePageMeta({
    title: doc.title,
    description: doc.description,
    canonicalPath: doc.path,
  });

  return (
    <>
      <PageHeader
        eyebrow={doc.eyebrow}
        title={doc.title}
        description={doc.description}
        breadcrumbs={[{ label: 'Legal', to: '/legal' }, { label: doc.title }]}
        statusLabel="Published for operations"
      />
      <Section>
        <Container>
          <div className="mx-auto max-w-3xl space-y-10">
            <aside className="rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-muted">
              <p className="font-semibold text-fg">These pages are published and in force for AAIRI and Adesewa Concept Ltd.</p>
              <p className="mt-2">
                They cover Nigeria Data Protection Act 2023 (NDPA), website terms, and payment / cancellation / refund
                rules (including how long a refund takes). If ACL later provides a signed counsel pack, that document
                will replace or sit beside this text. Until then, this published version applies.
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.14em]">Last updated {doc.updated}</p>
            </aside>
            <p className="text-sm text-muted">
              Issued by Adesewa Concept Ltd for AAIRI. Related:{' '}
              <Link className="font-semibold text-primary" to="/privacy">
                Privacy
              </Link>
              {' · '}
              <Link className="font-semibold text-primary" to="/refunds">
                Refunds
              </Link>
              {' · '}
              <Link className="font-semibold text-primary" to="/terms">
                Terms
              </Link>
            </p>
            {doc.sections.map((section) => (
              <article key={section.heading} className="space-y-3">
                <h2 className="font-display text-xl font-bold text-fg">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-muted">
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
