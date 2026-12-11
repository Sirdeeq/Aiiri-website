import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { PaymentRoadmap } from '@/features/payments/components/PaymentRoadmap';
import { ServerReadinessBanner, submissionButtonLabel } from '@/components/ui/ServerReadinessBanner';
import { useProtectedSubmission } from '@/hooks/useProtectedSubmission';
import { fetchInvoice, initFlutterwave, initBankTransfer, type InvoicePayload } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function CheckoutPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { runProtected, submitting: busy, ready, status, retry } = useProtectedSubmission();
  const [data, setData] = useState<InvoicePayload | null>(null);
  const [loading, setLoading] = useState(true);

  usePageMeta({
    title: 'Secure checkout',
    description: 'Pay an AAIRI programme invoice through Flutterwave or international bank transfer.',
    canonicalPath: `/pay/${token}`,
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

  return (
    <Section>
      <Container className="max-w-3xl space-y-8">
        <PaymentRoadmap current={invoice?.status === 'paid' ? 5 : 2} />
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">AAIRI checkout</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-fg">Complete your programme payment</h1>
        </div>
        {loading && <p className="text-sm text-muted">Loading invoice…</p>}
        {error && !invoice && <p className="text-sm text-error">{error}</p>}
        {invoice && (
          <div className="space-y-6 rounded-xl border border-border bg-surface p-6">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">Invoice</dt>
                <dd className="font-medium">{invoice.invoiceNumber}</dd>
              </div>
              <div>
                <dt className="text-muted">Application</dt>
                <dd className="font-medium">{invoice.applicationReference}</dd>
              </div>
              <div>
                <dt className="text-muted">Enterprise</dt>
                <dd className="font-medium">{invoice.enterpriseName}</dd>
              </div>
              <div>
                <dt className="text-muted">Amount due</dt>
                <dd className="font-display text-xl font-bold">
                  {invoice.currency} {Number(invoice.amountDue).toFixed(2)}
                </dd>
              </div>
            </dl>
            <p className="text-sm text-muted">{invoice.description}</p>
            {invoice.status === 'paid' ? (
              <div className="space-y-3">
                <p className="text-sm text-primary">This invoice is paid and recorded in AAIRI finance.</p>
                {invoice.receiptNumber ? (
                  <p className="text-sm text-muted">
                    Receipt <strong className="text-fg">{invoice.receiptNumber}</strong>
                  </p>
                ) : null}
                {invoice.paymentReference ? (
                  <Button to={`/pay/${token}/status/${invoice.paymentReference}`} size="sm">
                    View receipt
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="space-y-3">
                <ServerReadinessBanner readyMessage="Submission service is ready. You can now continue to payment." />
                {error && <p className="text-sm text-error">{error}</p>}
                {methods?.flutterwave.enabled && (
                  <Button onClick={payFlutterwave} disabled={busy}>
                    {submissionButtonLabel({
                      ready,
                      status,
                      submitting: busy,
                      readyLabel: methods.flutterwave.label,
                    })}
                  </Button>
                )}
                {methods?.bankTransfer.enabled && (
                  <Button variant="secondary" onClick={payBank} disabled={busy}>
                    {submissionButtonLabel({
                      ready,
                      status,
                      submitting: busy,
                      readyLabel: methods.bankTransfer.label,
                    })}
                  </Button>
                )}
                {!methods?.flutterwave.enabled && !methods?.bankTransfer.enabled && (
                  <p className="text-sm text-muted">
                    Card checkout needs a Flutterwave secret key (FLWSECK). SWIFT appears when bank details are
                    published.
                  </p>
                )}
                {methods?.bankTransfer.enabled && !methods?.flutterwave.enabled && (
                  <p className="text-xs text-muted">
                    Pay by international transfer using the published Polaris Bank details. Card payment stays off
                    until a Flutterwave secret key is set.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
        <p className="text-xs text-muted">
          Card details are collected by Flutterwave, not by AAIRI. SWIFT transfers require finance verification before a
          receipt is issued.{' '}
          <Link className="text-primary" to="/contact">
            Contact the secretariat
          </Link>
        </p>
      </Container>
    </Section>
  );
}
