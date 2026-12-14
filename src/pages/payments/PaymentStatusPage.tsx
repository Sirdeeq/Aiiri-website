import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PaymentQuestLayout, QuestCard } from '@/features/payments/components/PaymentQuest';
import { paymentStatus, type PaymentReceipt, type PaymentStatus } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

function money(currency: string | undefined, amount: number | string | undefined) {
  if (amount == null || !currency) return '—';
  return `${currency} ${Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function methodLabel(method: string) {
  if (method === 'flutterwave') return 'Pay online';
  if (method === 'bank_transfer') return 'Bank transfer';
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
    index: false,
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
    <PaymentQuestLayout
      current={step}
      eyebrow={paid ? 'Boss fight cleared' : 'Level 5 · Verification'}
      title={paid ? 'Receipt unlocked' : 'Proof in play'}
      hint={
        paid
          ? 'This confirmation is recorded in AAIRI finance. Save the receipt number.'
          : status?.method === 'bank_transfer'
            ? 'Finance is matching your proof to the transfer. Your receipt appears when they confirm.'
            : 'Waiting for Flutterwave to confirm this payment.'
      }
    >
      {paid && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-24 flex justify-center gap-3">
          {['✦', '★', '◆', '●', '✧'].map((mark, index) => (
            <motion.span
              key={mark + index}
              className="text-primary"
              initial={{ y: 12, opacity: 0, scale: 0.6 }}
              animate={{ y: [-8, 6, -8], opacity: [0.2, 1, 0.2], scale: 1 }}
              transition={{ duration: 2.4, delay: index * 0.12, repeat: Infinity, ease: 'easeInOut' }}
            >
              {mark}
            </motion.span>
          ))}
        </div>
      )}

      {error && <p className="rounded-xl border border-error/40 bg-error/10 p-4 text-sm text-error">{error}</p>}

      {status && (
        <QuestCard>
          <div className="flex items-center gap-3">
            <motion.span
              initial={{ scale: 0.7, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', bounce: 0.45, visualDuration: 0.45 }}
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                paid ? 'bg-success/15 text-success' : 'bg-primary/12 text-primary'
              }`}
            >
              {paid ? <CheckCircle2 className="h-7 w-7" /> : <Clock3 className="h-7 w-7" />}
            </motion.span>
            <div>
              <p className="font-display text-lg font-bold">{paid ? '+100 XP · Verified' : methodLabel(status.method)}</p>
              <p className="text-xs text-muted">
                {status.status.replaceAll('_', ' ')} · invoice {status.invoiceStatus.replaceAll('_', ' ')}
              </p>
            </div>
          </div>

          <div className="mt-6">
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
                  <ReceiptRow label="Enterprise" value={receipt.enterpriseName} />
                  {receipt.feeName ? <ReceiptRow label="Plan" value={receipt.feeName} /> : null}
                  <ReceiptRow label="Verified" value={formatWhen(receipt.verifiedAt)} />
                </dl>
              </>
            ) : status.pendingReceipt ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                    {status.pendingReceipt.title}
                  </p>
                  <span className="rounded-full bg-primary/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                    Pending
                  </span>
                </div>
                <p className="mt-1 font-display text-4xl font-extrabold text-fg">
                  {money(status.pendingReceipt.currency, status.pendingReceipt.amount)}
                </p>
                <dl className="mt-6">
                  <ReceiptRow label="Payment reference" value={status.pendingReceipt.paymentReference} />
                  <ReceiptRow label="Invoice" value={status.pendingReceipt.invoiceNumber} />
                  <ReceiptRow label="Enterprise" value={status.pendingReceipt.enterpriseName} />
                  {status.pendingReceipt.proofFileName ? (
                    <ReceiptRow label="Uploaded receipt" value={status.pendingReceipt.proofFileName} />
                  ) : null}
                  <ReceiptRow label="Status" value={status.status.replaceAll('_', ' ')} />
                </dl>
              </>
            ) : (
              <dl>
                <ReceiptRow label="Payment reference" value={status.reference} />
                <ReceiptRow label="Path" value={methodLabel(status.method)} />
                <ReceiptRow label="Status" value={status.status.replaceAll('_', ' ')} />
              </dl>
            )}
          </div>
        </QuestCard>
      )}

      <div className="flex flex-wrap gap-3 print:hidden">
        {paid && (
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print receipt
          </Button>
        )}
        <Button to={`/pay/${token}`} variant="outline" size="sm">
          Back to invoice
        </Button>
        <Button to="/contact" variant="ghost" size="sm">
          Contact the secretariat
        </Button>
      </div>
    </PaymentQuestLayout>
  );
}
