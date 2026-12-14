import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PaymentQuestLayout, QuestCard } from '@/features/payments/components/PaymentQuest';
import { serverReadiness } from '@/services/api/serverReadiness';
import { verifyFlutterwave } from '@/services/payments/paymentService';
import { ApiClientError } from '@/services/api/client';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function CallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('Confirming your Flutterwave payment…');
  const token = params.get('token') || sessionStorage.getItem('aairi_invoice_token') || '';
  const transactionId = params.get('transaction_id') || params.get('transactionId') || '';
  const txRef = params.get('tx_ref') || params.get('txRef') || '';

  usePageMeta({
    title: 'Payment confirmation',
    description: 'Confirming a Flutterwave payment for an AAIRI invoice.',
    canonicalPath: '/pay/callback',
    index: false,
  });

  useEffect(() => {
    if (!transactionId) {
      setMessage('Flutterwave did not return a transaction id. If you paid, contact the secretariat with your invoice.');
      return;
    }
    serverReadiness
      .ensureReady()
      .then((ready) => {
        if (!ready) {
          setMessage('Reconnecting to confirm your payment…');
        }
        return verifyFlutterwave(transactionId, txRef || undefined);
      })
      .then((result) => {
        if (token) {
          navigate(`/pay/${token}/status/${result.reference}`, { replace: true });
          return;
        }
        setMessage(
          result.verified
            ? 'Payment verified. Keep your payment reference and contact the secretariat if you need a receipt.'
            : `Flutterwave reported status: ${result.status || 'not successful'}.`,
        );
      })
      .catch((err) => {
        setMessage(err instanceof ApiClientError ? err.message : 'Unable to confirm this payment yet.');
      });
  }, [navigate, token, transactionId, txRef]);

  return (
    <PaymentQuestLayout
      current={4}
      eyebrow="Level 5 · Confirming"
      title="Checking the win"
      hint="Stay on this page. We are matching Flutterwave to your invoice."
    >
      <QuestCard>
        <div className="flex items-center gap-4">
          <motion.span
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-primary"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          >
            <span className="h-3 w-3 rounded-full bg-primary" />
          </motion.span>
          <p className="text-sm text-muted">{message}</p>
        </div>
      </QuestCard>
      {token && (
        <Button to={`/pay/${token}`} variant="outline" size="sm">
          Return to invoice
        </Button>
      )}
    </PaymentQuestLayout>
  );
}
