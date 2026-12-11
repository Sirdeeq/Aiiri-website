import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { PaymentRoadmap } from '@/features/payments/components/PaymentRoadmap';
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
  });

  useEffect(() => {
    if (!transactionId) {
      setMessage('Flutterwave did not return a transaction id. If you paid, contact the secretariat with your invoice.');
      return;
    }
    serverReadiness.ensureReady().then((ready) => {
      if (!ready) {
        setMessage('We are reconnecting to confirm your payment. Please wait a moment.');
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
    <Section>
      <Container className="max-w-2xl space-y-6">
        <PaymentRoadmap current={4} />
        <h1 className="font-display text-3xl font-extrabold">Payment confirmation</h1>
        <p className="text-sm text-muted">{message}</p>
        {token && (
          <Button to={`/pay/${token}`} variant="outline" size="sm">
            Return to invoice
          </Button>
        )}
      </Container>
    </Section>
  );
}
