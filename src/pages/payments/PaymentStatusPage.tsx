import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Printer } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { PaymentRoadmap } from '@/features/payments/components/PaymentRoadmap';
import { paymentStatus, type PaymentReceipt, type PaymentStatus } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

function money(currency: string | undefined, amount: number | string | undefined) {
  if (amount == null || !currency) return '—';
  return `${currency} ${Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function methodLabel(method: string) {
  if (method === 'flutterwave') return 'Pay online (Flutterwave)';
  if (method === 'bank_transfer') return 'International bank transfer';
  return method.replaceAll('_', ' ');
}

function formatWhen(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-hairline py-3 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="text-sm font-medium text-fg sm:text-right">{value}</dd>
    </div>
  );
}

export default function PaymentStatusPage() {
  const { token = '', reference = '' } = useParams();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<PaymentStatus | null>(null);

  usePageMeta({
    title: status?.receiptNumber ? 'Payment receipt' : 'Payment status',
    description: 'Official AAIRI programme payment confirmation.',
    canonicalPath: `/pay/${token}/status/${reference}`,
  });

  useEffect(() => {
    paymentStatus(reference, token)
      .then(setStatus)
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : 'Unable to load payment status.');
      });
  }, [reference, token]);

  const paid = status?.invoiceStatus === 'paid' && Boolean(status.receiptNumber);
  const receipt: PaymentReceipt | null = status?.receipt ?? null;
  const step = paid ? 5 : status?.status === 'awaiting_verification' ? 4 : 3;

  return (
    <Section>
      <Container className="max-w-2xl space-y-8">
        <PaymentRoadmap current={step} />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
              {paid ? 'Official receipt' : 'Payment status'}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-fg">
              {paid ? 'Payment received' : 'Payment in progress'}
            </h1>
            <p className="mt-2 max-w-lg text-sm text-muted">
              {paid
                ? 'This confirmation is recorded in AAIRI finance. Keep the receipt number for the secretariat.'
                : status?.method === 'bank_transfer'
                  ? 'Finance will confirm the Polaris transfer before a receipt is issued.'
                  : 'We are waiting for Flutterwave to confirm this payment.'}
            </p>
          </div>
          {paid && (
            <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print receipt
            </Button>
          )}
        </div>

        {error && (
          <p className="rounded-xl border border-error/40 bg-error/10 p-4 text-sm text-error">{error}</p>
        )}

        {status && (
          <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            <div
              className={`flex items-center gap-3 px-6 py-4 ${
                paid ? 'bg-success/12 text-success' : 'bg-primary/10 text-primary'
              }`}
            >
              {paid ? (
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              ) : (
                <Clock3 className="h-6 w-6 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-semibold">
                  {paid ? 'Verified and recorded' : methodLabel(status.method)}
                </p>
                <p className="text-xs opacity-80">
                  Payment {status.status.replaceAll('_', ' ')} · Invoice {status.invoiceStatus.replaceAll('_', ' ')}
                </p>
              </div>
            </div>

            <div className="px-6 py-6">
              {paid && receipt ? (
                <>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Amount received</p>
                  <p className="mt-1 font-display text-4xl font-extrabold text-fg">
                    {money(receipt.currency, receipt.amountReceived)}
                  </p>
                  <dl className="mt-6">
                    <ReceiptRow label="Receipt" value={receipt.receiptNumber} />
                    <ReceiptRow label="Payment reference" value={receipt.paymentReference || status.reference} />
                    <ReceiptRow label="Invoice" value={receipt.invoiceNumber} />
                    <ReceiptRow label="Application" value={receipt.applicationReference} />
                    <ReceiptRow label="Enterprise" value={receipt.enterpriseName} />
                    {receipt.feeName ? <ReceiptRow label="Plan" value={receipt.feeName} /> : null}
                    <ReceiptRow label="Method" value={methodLabel(receipt.method || status.method)} />
                    <ReceiptRow label="Verified" value={formatWhen(receipt.verifiedAt)} />
                  </dl>
                </>
              ) : (
                <dl>
                  <ReceiptRow label="Payment reference" value={status.reference} />
                  <ReceiptRow label="Method" value={methodLabel(status.method)} />
                  <ReceiptRow label="Payment" value={status.status.replaceAll('_', ' ')} />
                  <ReceiptRow label="Invoice" value={status.invoiceStatus.replaceAll('_', ' ')} />
                </dl>
              )}
            </div>
          </article>
        )}

        <div className="flex flex-wrap gap-3 print:hidden">
          <Button to={`/pay/${token}`} variant="outline" size="sm">
            Back to invoice
          </Button>
          <Button to="/contact" variant="ghost" size="sm">
            Contact the secretariat
          </Button>
        </div>
      </Container>
    </Section>
  );
}
