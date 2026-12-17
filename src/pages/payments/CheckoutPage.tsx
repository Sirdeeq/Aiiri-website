import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { MethodQuestCard, PaymentQuestLayout, QuestCard } from '@/features/payments/components/PaymentQuest';
import { ServerReadinessBanner } from '@/components/ui/ServerReadinessBanner';
import { useProtectedSubmission } from '@/hooks/useProtectedSubmission';
import { fetchInvoice, initFlutterwave, initBankTransfer, type InvoicePayload } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function CheckoutPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { runProtected, submitting: busy, ready, retry } = useProtectedSubmission();
  const [data, setData] = useState<InvoicePayload | null>(null);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Secure checkout',
    description: 'Pay an AAIRI programme invoice through Flutterwave or bank transfer.',
    canonicalPath: `/pay/${token}`,
    index: false,
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchInvoice(token)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiClientError ? err.message : 'Unable to load this invoice.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function payFlutterwave() {
    if (!ready) {
      void retry();
      return;
    }
    setError(null);
    try {
      sessionStorage.setItem('aairi_invoice_token', token);
      const result = await runProtected((idempotencyKey) => initFlutterwave(token, idempotencyKey));
      if (result?.checkoutUrl) window.location.assign(result.checkoutUrl);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to start Flutterwave checkout.');
    }
  }

  async function payBank() {
    if (!ready) {
      void retry();
      return;
    }
    setError(null);
    try {
      const result = await runProtected((idempotencyKey) => initBankTransfer(token, idempotencyKey));
      if (result) navigate(`/pay/${token}/bank-transfer`, { state: result });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to start bank transfer.');
    }
  }

  const invoice = data?.invoice;
  const methods = data?.methods;
  const paid = invoice?.status === 'paid';

  return (
    <PaymentQuestLayout
      current={paid ? 5 : 2}
      eyebrow="Level 3 · Checkout"
      title={paid ? 'Quest complete' : 'Pick your payment path'}
      hint={
        paid
          ? 'This invoice is already recorded. Open your receipt anytime.'
          : 'Card is instant. Bank transfer needs a proof upload, then finance confirmation.'
      }
    >
      {loading && <p className="text-sm text-muted">Loading invoice…</p>}
      {error && !invoice && <p className="text-sm text-error">{error}</p>}
      {invoice && (
        <>
          <QuestCard>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Amount due</p>
            <p className="mt-1 font-display text-4xl font-extrabold text-fg">
              {invoice.currency} {Number(invoice.amountDue).toFixed(2)}
            </p>
            <p className="mt-2 text-sm text-muted">
              {invoice.feeName} · {invoice.enterpriseName} · {invoice.invoiceNumber}
            </p>
            {invoice.preferredPaymentCurrency && invoice.preferredPaymentCurrency !== invoice.currency ? (
              <p className="mt-2 text-sm text-muted">
                You selected {invoice.preferredPaymentCurrency} on the application. This invoice is billed in{' '}
                {invoice.currency} as published. Flutterwave can still offer local cards and wallets.
              </p>
            ) : null}
          </QuestCard>

          {paid ? (
            <QuestCard delay={0.06}>
              <p className="text-sm text-primary">Funds recorded. Receipt unlocked.</p>
              {invoice.receiptNumber ? (
                <p className="mt-2 text-sm text-muted">
                  Receipt <strong className="text-fg">{invoice.receiptNumber}</strong>
                </p>
              ) : null}
              {invoice.paymentReference ? (
                <Button to={`/pay/${token}/status/${invoice.paymentReference}`} className="mt-4">
                  View receipt
                </Button>
              ) : null}
            </QuestCard>
          ) : (
            <div className="space-y-3">
              <ServerReadinessBanner readyMessage="Ready. Choose a path to pay." />
              {error && <p className="text-sm text-error">{error}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {methods?.flutterwave.enabled && (
                  <MethodQuestCard
                    accent
                    title="Pay online"
                    xp="+60 XP"
                    description="Card or mobile money through Flutterwave. Fastest unlock."
                    label={busy ? 'Opening checkout…' : methods.flutterwave.label}
                    disabled={busy}
                    onClick={() => void payFlutterwave()}
                  />
                )}
                {methods?.bankTransfer.enabled && (
                  <MethodQuestCard
                    title="Bank transfer"
                    xp="+40 XP"
                    description="Copy the account details, send the amount, then upload your receipt."
                    label={busy ? 'Opening transfer…' : methods.bankTransfer.label}
                    disabled={busy}
                    onClick={() => void payBank()}
                  />
                )}
              </div>
              {!methods?.flutterwave.enabled && !methods?.bankTransfer.enabled && (
                <p className="text-sm text-muted">Payment methods are not published on this invoice yet.</p>
              )}
            </div>
          )}
        </>
      )}
      <p className="text-xs leading-relaxed text-muted">
        Checkout is served over HTTPS. Card details stay with Flutterwave (PCI). Bank proofs are reviewed before a
        receipt is issued. By paying you agree to the{' '}
        <Link className="font-semibold text-primary" to="/refunds">
          Refund &amp; Cancellation Policy
        </Link>
        {' '}and{' '}
        <Link className="font-semibold text-primary" to="/privacy">
          Privacy Policy
        </Link>
        . Support:{' '}
        <Link className="text-primary" to="/contact">
          secretariat
        </Link>
        .
      </p>
    </PaymentQuestLayout>
  );
}
