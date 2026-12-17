import { apiRequest, ApiClientError, getApiBaseUrl } from '@/services/api/client';

export interface InvoicePayload {
  invoice: {
    invoiceNumber: string;
    status: string;
    amountDue: number | string;
    amountPaid: number | string;
    currency: string;
    preferredPaymentCurrency?: string | null;
    description: string;
    applicationReference: string;
    enterpriseName: string;
    applicantEmail: string;
    feeName: string;
    receiptNumber?: string | null;
    paymentReference?: string | null;
  };
  methods: {
    paymentsEnabled: boolean;
    flutterwave: { enabled: boolean; label: string };
    bankTransfer: {
      enabled: boolean;
      label: string;
      details: Record<string, string> | null;
    };
  };
}

async function unwrap<T>(request: Promise<{ success: true; data: T }>): Promise<T> {
  const payload = await request;
  return payload.data;
}

export function fetchInvoice(token: string) {
  return unwrap(apiRequest<InvoicePayload>(`/api/v1/payments/invoices/${token}`));
}

export function initFlutterwave(token: string, idempotencyKey?: string) {
  return unwrap(
    apiRequest<{ checkoutUrl: string; reference: string }>('/api/v1/payments/flutterwave/initialize', {
      method: 'POST',
      body: { token },
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    }),
  );
}

export function verifyFlutterwave(transactionId: string, txRef?: string) {
  return unwrap(
    apiRequest<{ verified: boolean; status?: string; reference: string }>('/api/v1/payments/flutterwave/verify', {
      method: 'POST',
      body: { transactionId, txRef },
    }),
  );
}

export interface PendingPaymentReceipt {
  receiptNumber: string | null;
  status: string;
  title: string;
  invoiceNumber: string;
  applicationReference?: string;
  enterpriseName: string;
  paymentReference: string;
  amount: number | string;
  currency: string;
  proofFileName: string | null;
  submittedAt: string;
}

export interface BankTransferSession {
  reference: string;
  bank: Record<string, string> | null;
  narrationHint: string;
  invoice: InvoicePayload['invoice'];
  sentAt: string | null;
  proofDueAt: string | null;
  windowMs: number;
  proofSubmitted: boolean;
  proofFileName: string | null;
  attemptStatus: string;
  pendingReceipt: PendingPaymentReceipt | null;
}

export function initBankTransfer(token: string, idempotencyKey?: string) {
  return unwrap(
    apiRequest<BankTransferSession>('/api/v1/payments/bank-transfer/initialize', {
      method: 'POST',
      body: { token },
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    }),
  );
}

export function markBankTransferSent(token: string, reference: string) {
  return unwrap(
    apiRequest<BankTransferSession>('/api/v1/payments/bank-transfer/sent', {
      method: 'POST',
      body: { token, reference },
    }),
  );
}

export interface PaymentReceipt {
  receiptNumber: string;
  invoiceNumber: string;
  applicationReference: string;
  enterpriseName: string;
  applicantEmail?: string | null;
  feeName?: string | null;
  amountReceived: number | string;
  currency: string;
  method: string;
  paymentReference?: string | null;
  verifiedAt?: string | null;
}

export interface PaymentStatus {
  reference: string;
  method: string;
  status: string;
  invoiceStatus: string;
  receiptNumber: string | null;
  receipt?: PaymentReceipt | null;
  pendingReceipt?: PendingPaymentReceipt | null;
  proofFileName?: string | null;
}

export function paymentStatus(reference: string, token: string) {
  return unwrap(
    apiRequest<PaymentStatus>(
      `/api/v1/payments/${encodeURIComponent(reference)}/status?token=${encodeURIComponent(token)}`,
    ),
  );
}

export function paymentReceipt(reference: string, token: string) {
  return unwrap(
    apiRequest<{ receipt_number: string; snapshot: Record<string, unknown> }>(
      `/api/v1/payments/${encodeURIComponent(reference)}/receipt?token=${encodeURIComponent(token)}`,
    ),
  );
}

export async function submitBankProof(form: FormData) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError('Backend API URL is not configured (VITE_API_BASE_URL).', 503, 'BACKEND_NOT_CONFIGURED');
  }
  const response = await fetch(`${baseUrl}/api/v1/payments/bank-transfer/submit`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: form,
  });
  const payload = (await response.json().catch(() => null)) as
    | { success: true; data: { submitted: boolean; reference: string; pendingReceipt: PendingPaymentReceipt | null } }
    | { success: false; error: { message: string; code: string } }
    | null;
  if (!response.ok || !payload || !payload.success) {
    const error = payload && 'error' in payload ? payload.error : null;
    throw new ApiClientError(
      error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      error?.code ?? 'REQUEST_FAILED',
    );
  }
  return payload.data;
}
