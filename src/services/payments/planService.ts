import { apiRequest } from '@/services/api/client';

export interface PublicPlan {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  features: string[];
  currency: string;
  amount: number | string;
  isRecommended: boolean;
  displayOrder: number;
}

export async function listPublishedPlans() {
  const result = await apiRequest<{ plans: PublicPlan[] }>('/api/v1/payments/plans');
  return result.data.plans;
}
