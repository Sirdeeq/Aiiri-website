import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { PaymentRoadmap } from '@/features/payments/components/PaymentRoadmap';
import { paymentReceipt, paymentStatus } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function PaymentStatusPage() {
  const { token = '', reference = '' } = useParams();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<{
    reference: string;
    method: string;
    status: string;
    invoiceStatus: string;
    receiptNumber: string | null;
  } | null>(null);
  const [receipt, setReceipt] = useState<{ receipt_number: string; snapshot: Record<string, unknown> } | null>(null);

  usePageMeta({
    title: 'Payment status',
    description: 'Track verification of an AAIRI programme payment.',
    canonicalPath: `/pay/${token}/status/${reference}`,
  });

  useEffect(() => {
    paymentStatus(reference, token)
      .then(async (result) => {
        setStatus(result);
        if (result.receiptNumber) {
          setReceipt(await paymentReceipt(reference, token));
        }
      })
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : 'Unable to load payment status.');
      });
  }, [reference, token]);

  const step = status?.receiptNumber ? 5 : status?.status === 'awaiting_verification' ? 4 : 3;

  return (
    <Section>
      <Container className="max-w-2xl space-y-6">
        <PaymentRoadmap current={step} />
        <h1 className="font-display text-3xl font-extrabold">Payment status</h1>
        {error && <p className="text-sm text-error">{error}</p>}
        {status && (
          <div className="space-y-3 rounded-xl border border-border bg-surface p-6 text-sm">
            <p>
              <span className="text-muted">Reference:</span> {status.reference}
            </p>
            <p>
              <span className="text-muted">Method:</span> {status.method.replace('_', ' ')}
            </p>
            <p>
              <span className="text-muted">Payment:</span> {status.status.replaceAll('_', ' ')}
            </p>
            <p>
              <span className="text-muted">Invoice:</span> {status.invoiceStatus.replaceAll('_', ' ')}
            </p>
            {status.receiptNumber ? (
              <p className="font-medium">Receipt {status.receiptNumber}</p>
            ) : (
              <p className="text-muted">
                {status.method === 'bank_transfer'
                  ? 'Finance will confirm receipt of funds before a receipt is issued. This is not an automatic confirmation.'
                  : 'Verification is still in progress.'}
              </p>
            )}
            {receipt && (
              <pre className="overflow-auto rounded-lg bg-bg p-3 text-xs">{JSON.stringify(receipt.snapshot, null, 2)}</pre>
            )}
          </div>
        )}
        <Link className="text-sm text-primary" to={`/pay/${token}`}>
          Back to invoice
        </Link>
      </Container>
    </Section>
  );
}
