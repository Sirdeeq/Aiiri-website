import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { FileUp, Sparkles, Timer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CopyAllButton, CopyChip, PaymentQuestLayout, QuestCard } from '@/features/payments/components/PaymentQuest';
import { ServerReadinessBanner, submissionButtonLabel } from '@/components/ui/ServerReadinessBanner';
import { useProtectedSubmission } from '@/hooks/useProtectedSubmission';
import {
  initBankTransfer,
  markBankTransferSent,
  submitBankProof,
  type BankTransferSession,
  type PendingPaymentReceipt,
} from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

function money(currency: string, amount: number | string) {
  return `${currency} ${Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatRemain(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function bankRows(session: BankTransferSession) {
  const bank = session.bank || {};
  const amount = money(session.invoice.currency, session.invoice.amountDue);
  return [
    { label: 'Bank', value: bank.bankName || bank.bank || '' },
    { label: 'Account name', value: bank.accountName || '' },
    { label: 'Account number', value: bank.accountNumber || '' },
    { label: 'Sort code', value: bank.sortCode || '' },
    { label: 'SWIFT / BIC', value: bank.swiftBic || bank.swift || '' },
    { label: 'Amount', value: amount },
    { label: 'Narration / SWIFT reference', value: session.narrationHint },
  ].filter((row) => Boolean(row.value));
}

function copyAllText(session: BankTransferSession) {
  const lines = bankRows(session).map((row) => `${row.label}: ${row.value}`);
  lines.push(`Invoice: ${session.invoice.invoiceNumber}`);
  return lines.join('\n');
}

function PendingReceiptCard({ receipt }: { receipt: PendingPaymentReceipt }) {
  return (
    <QuestCard delay={0.04}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{receipt.title}</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-fg">
            {money(receipt.currency, receipt.amount)}
          </p>
        </div>
        <span className="rounded-full bg-primary/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
          Pending
        </span>
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Payment reference</dt>
          <dd className="font-medium text-fg">{receipt.paymentReference}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Invoice</dt>
          <dd className="font-medium text-fg">{receipt.invoiceNumber}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Enterprise</dt>
          <dd className="font-medium text-fg">{receipt.enterpriseName}</dd>
        </div>
        {receipt.proofFileName ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Uploaded receipt</dt>
            <dd className="font-medium text-fg">{receipt.proofFileName}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-4 text-xs text-muted">
        Finance will match this file to the incoming transfer. Your official receipt number appears after confirmation.
      </p>
    </QuestCard>
  );
}

export default function BankTransferPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<BankTransferSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const { runProtected, submitting: busy, ready, status, retry } = useProtectedSubmission();

  usePageMeta({
    title: 'Pay by bank transfer',
    description: 'Copy the account details, send the invoiced amount, then upload your payment receipt.',
    canonicalPath: `/pay/${token}/bank-transfer`,
    index: false,
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    initBankTransfer(token)
      .then((result) => {
        if (!cancelled) setSession(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiClientError ? err.message : 'Unable to load bank transfer details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (!session?.proofDueAt || session.proofSubmitted) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [session?.proofDueAt, session?.proofSubmitted]);

  const remainingMs = session?.proofDueAt ? new Date(session.proofDueAt).getTime() - now : 0;
  const overdue = Boolean(session?.sentAt && remainingMs <= 0);
  const rows = useMemo(() => (session ? bankRows(session) : []), [session]);

  async function onSent() {
    if (!session) return;
    if (!ready) {
      void retry();
      return;
    }
    setError(null);
    try {
      const result = await runProtected(() => markBankTransferSent(token, session.reference));
      if (result) setSession(result);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to start the 30-minute proof window.');
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError(null);
    const form = new FormData(event.currentTarget);
    form.set('token', token);
    form.set('reference', session.reference);
    form.set('declaredAmount', String(session.invoice.amountDue));
    form.set('declaredCurrency', session.invoice.currency);
    form.set('narration', session.narrationHint);
    form.set('senderAccountName', 'Proof of payment');
    form.set('sendingBank', 'Not provided');
    form.set('sendingCountry', 'Not provided');
    form.set('transferDate', new Date().toISOString().slice(0, 10));
    if (!ready) {
      void retry();
      return;
    }
    try {
      const result = await runProtected(() => submitBankProof(form));
      if (result) {
        setSession((current) =>
          current
            ? {
                ...current,
                proofSubmitted: true,
                proofFileName: fileName,
                attemptStatus: 'awaiting_verification',
                pendingReceipt: result.pendingReceipt,
              }
            : current,
        );
        window.setTimeout(() => navigate(`/pay/${token}/status/${result.reference}`), 1600);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to submit proof of payment.');
    }
  }

  if (loading) {
    return (
      <PaymentQuestLayout current={3} eyebrow="Level 4 · Bank transfer" title="Loading pay-in details">
        <p className="text-sm text-muted">Preparing copyable account details…</p>
      </PaymentQuestLayout>
    );
  }

  if (!session) {
    return (
      <PaymentQuestLayout current={2} eyebrow="Payment quest" title="Start from your invoice">
        {error ? <p className="text-sm text-error">{error}</p> : null}
        <Button to={`/pay/${token}`}>Return to checkout</Button>
      </PaymentQuestLayout>
    );
  }

  const amount = money(session.invoice.currency, session.invoice.amountDue);
  const currentStep = session.proofSubmitted ? 4 : session.sentAt ? 3 : 3;

  return (
    <PaymentQuestLayout
      current={currentStep}
      eyebrow="Level 4 · Bank transfer"
      title={session.proofSubmitted ? 'Receipt received' : session.sentAt ? 'Upload your payment receipt' : 'Copy, then send'}
      hint={
        session.proofSubmitted
          ? 'Your payment receipt is on file. Finance will confirm the funds and issue the official number.'
          : session.sentAt
            ? 'You have 30 minutes to upload a PDF or image of the payment receipt / bank reference.'
            : 'Transfer the exact invoiced amount. Use the AAIRI reference as the SWIFT narration. Do not treat the account number as an IBAN.'
      }
    >
      <QuestCard>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Amount due</p>
            <p className="mt-1 font-display text-4xl font-extrabold text-fg">{amount}</p>
            <p className="mt-1 text-xs text-muted">{session.invoice.invoiceNumber}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              +40 XP
            </span>
            <CopyAllButton text={copyAllText(session)} />
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-bg">
          {rows.map((row, index) => (
            <CopyChip
              key={row.label}
              label={row.label}
              value={row.value}
              className={`rounded-none border-0 border-b border-border last:border-b-0 ${
                index === 0 ? 'rounded-t-2xl' : ''
              } ${index === rows.length - 1 ? 'rounded-b-2xl' : ''}`}
            />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Tap any row to copy. Confirm domiciliary currency with your bank before live transfers.</p>
      </QuestCard>

      {session.proofSubmitted && session.pendingReceipt ? <PendingReceiptCard receipt={session.pendingReceipt} /> : null}

      {!session.sentAt && !session.proofSubmitted ? (
        <QuestCard delay={0.08}>
          <p className="font-display text-lg font-bold text-fg">After you send the transfer</p>
          <p className="mt-1 text-sm text-muted">
            Click below when the money has left your bank. A 30-minute timer starts so you can upload the payment receipt.
          </p>
          <ServerReadinessBanner readyMessage="Ready. Confirm when the transfer has been sent." />
          {error && <p className="mt-3 text-sm text-error">{error}</p>}
          <motion.div className="mt-4" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button type="button" disabled={busy} className="w-full" size="lg" onClick={() => void onSent()}>
              {submissionButtonLabel({
                ready,
                status,
                submitting: busy,
                readyLabel: 'I have sent the transfer',
              })}
            </Button>
          </motion.div>
        </QuestCard>
      ) : null}

      {session.sentAt && !session.proofSubmitted ? (
        <form className="space-y-4" onSubmit={onSubmit}>
          <QuestCard delay={0.06}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-primary">
                <Timer className="h-5 w-5" aria-hidden="true" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">Proof window</p>
              </div>
              <p className="font-display text-3xl font-extrabold tabular-nums text-fg">
                {overdue ? '00:00' : formatRemain(remainingMs)}
              </p>
            </div>
            <p className="mt-2 text-sm text-muted">
              {overdue
                ? 'The 30-minute window has elapsed. You can still upload the receipt.'
                : 'Upload a PDF or image of the bank receipt / payment reference before the timer ends.'}
            </p>
          </QuestCard>

          <QuestCard delay={0.1}>
            <label
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
                dragOver || fileName ? 'border-primary bg-primary/8' : 'border-border bg-bg'
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragOver(false);
                const file = event.dataTransfer.files?.[0];
                const input = event.currentTarget.querySelector('input[type="file"]') as HTMLInputElement | null;
                if (file && input) {
                  const data = new DataTransfer();
                  data.items.add(file);
                  input.files = data.files;
                  setFileName(file.name);
                }
              }}
            >
              <motion.span
                animate={fileName ? { scale: 1.08, rotate: -6 } : { scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.4, visualDuration: 0.35 }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-fg"
              >
                <FileUp className="h-6 w-6" aria-hidden="true" />
              </motion.span>
              <p className="mt-4 font-display text-lg font-bold text-fg">
                {fileName ? 'Receipt ready' : 'Upload payment receipt'}
              </p>
              <p className="mt-1 text-sm text-muted">{fileName ?? 'PDF, JPG, PNG or WebP of the transfer receipt'}</p>
              <input
                required
                type="file"
                name="proof"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
                className="sr-only"
                onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
              />
            </label>
            <label className="mt-4 block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Bank transaction reference (optional)
              </span>
              <input
                name="bankTransactionReference"
                maxLength={120}
                placeholder="From your bank receipt"
                className="mt-2 w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-fg"
              />
            </label>
            <AnimatePresence>
              {fileName ? (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: '100%', opacity: 1 }}
                  className="mt-4 h-2 overflow-hidden rounded-full bg-surface-elevated"
                >
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ width: '12%' }}
                    animate={{ width: '92%' }}
                    transition={{ type: 'spring', bounce: 0.18, visualDuration: 0.5 }}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </QuestCard>

          <ServerReadinessBanner readyMessage="Ready. Upload the receipt to add it to this payment." />
          {error && <p className="text-sm text-error">{error}</p>}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button type="submit" disabled={busy} className="w-full" size="lg">
              {submissionButtonLabel({
                ready,
                status,
                submitting: busy,
                readyLabel: fileName ? 'Submit receipt' : 'Submit payment receipt',
              })}
            </Button>
          </motion.div>
        </form>
      ) : null}

      {session.proofSubmitted ? (
        <Button to={`/pay/${token}/status/${session.reference}`}>View payment receipt</Button>
      ) : null}

      <Link className="text-sm text-primary" to={`/pay/${token}`}>
        Back to checkout
      </Link>
    </PaymentQuestLayout>
  );
}
