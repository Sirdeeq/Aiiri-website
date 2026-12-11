import { FormEvent, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { PaymentRoadmap } from '@/features/payments/components/PaymentRoadmap';
import { ServerReadinessBanner, submissionButtonLabel } from '@/components/ui/ServerReadinessBanner';
import { useProtectedSubmission } from '@/hooks/useProtectedSubmission';
import { submitBankProof } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

interface BankState {
  reference: string;
  narrationHint: string;
  bank: Record<string, string> | null;
  invoice: {
    invoiceNumber: string;
    amountDue: number | string;
    currency: string;
    enterpriseName: string;
  };
}

export default function BankTransferPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as BankState | null;
  const [error, setError] = useState<string | null>(null);
  const { runProtected, submitting: busy, ready, status, retry } = useProtectedSubmission();

  usePageMeta({
    title: 'International bank transfer',
    description: 'Complete a SWIFT transfer to AAIRI using the official Polaris Bank details.',
    canonicalPath: `/pay/${token}/bank-transfer`,
  });

  const bank = useMemo(() => state?.bank || {}, [state]);

  if (!state?.reference) {
    return (
      <Section>
        <Container className="max-w-2xl space-y-4">
          <p className="text-sm text-muted">Start this transfer from your invoice checkout link.</p>
          <Button to={`/pay/${token}`}>Return to checkout</Button>
        </Container>
      </Section>
    );
  }

  const transfer = state;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    form.set('token', token);
    form.set('reference', transfer.reference);
    form.set('declaredAmount', String(transfer.invoice.amountDue));
    form.set('declaredCurrency', transfer.invoice.currency);
    form.set('narration', transfer.narrationHint);
    if (!ready) {
      void retry();
      return;
    }
    try {
      const result = await runProtected(() => submitBankProof(form));
      if (result) navigate(`/pay/${token}/status/${result.reference}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to submit proof of payment.');
    }
  }

  return (
    <Section>
      <Container className="max-w-3xl space-y-8">
        <PaymentRoadmap current={3} />
        <div>
          <h1 className="font-display text-3xl font-extrabold text-fg">International bank transfer</h1>
          <p className="mt-2 text-sm text-muted">
            Transfer the exact invoiced amount. Use the AAIRI payment reference as the SWIFT narration. Do not treat the
            account number as an IBAN.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6 text-sm">
          <p className="font-semibold">Pay to</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-muted">Bank</dt>
              <dd>{bank.bankName}</dd>
            </div>
            <div>
              <dt className="text-muted">Account name</dt>
              <dd>{bank.accountName}</dd>
            </div>
            <div>
              <dt className="text-muted">Account number</dt>
              <dd>{bank.accountNumber}</dd>
            </div>
            <div>
              <dt className="text-muted">Sort code</dt>
              <dd>{bank.sortCode}</dd>
            </div>
            <div>
              <dt className="text-muted">SWIFT / BIC</dt>
              <dd>{bank.swiftBic}</dd>
            </div>
            <div>
              <dt className="text-muted">Narration</dt>
              <dd className="font-medium">{transfer.narrationHint}</dd>
            </div>
          </dl>
          {bank.currencyNote && <p className="mt-3 text-xs text-muted">{bank.currencyNote}</p>}
          <p className="mt-2 text-xs text-muted">
            Invoice {transfer.invoice.invoiceNumber} · {transfer.invoice.currency}{' '}
            {Number(transfer.invoice.amountDue).toFixed(2)}
          </p>
        </div>
        <form className="space-y-4 rounded-xl border border-border bg-surface p-6" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              Sender account name
              <input required name="senderAccountName" className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2" />
            </label>
            <label className="text-sm">
              Sending bank
              <input required name="sendingBank" className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2" />
            </label>
            <label className="text-sm">
              Sending country
              <input required name="sendingCountry" className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2" />
            </label>
            <label className="text-sm">
              Transfer date
              <input required type="date" name="transferDate" className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2" />
            </label>
            <label className="text-sm sm:col-span-2">
              Bank transaction reference (if available)
              <input name="bankTransactionReference" className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2" />
            </label>
            <label className="text-sm sm:col-span-2">
              Proof of payment (PDF, JPG or PNG)
              <input required type="file" name="proof" accept=".pdf,.jpg,.jpeg,.png" className="mt-1 w-full text-sm" />
            </label>
          </div>
          <ServerReadinessBanner readyMessage="Submission service is ready. You can now submit proof of payment." />
          {error && <p className="text-sm text-error">{error}</p>}
          <Button type="submit" disabled={busy}>
            {submissionButtonLabel({
              ready,
              status,
              submitting: busy,
              readyLabel: 'Submit proof of payment',
            })}
          </Button>
        </form>
        <Link className="text-sm text-primary" to={`/pay/${token}`}>
          Back to checkout
        </Link>
      </Container>
    </Section>
  );
}
