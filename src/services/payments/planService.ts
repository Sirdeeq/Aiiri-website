import { apiRequest } from '@/services/api/client';
import {
  APPLICATION_FEE_WINDOWS,
  resolveFeeWindow,
  visibleFeeWindows,
  type ApplicationFeeWindow,
} from '@/data/application-fees';

export interface PublicPlan {
  id?: number;
  slug: string;
  name: string;
  description: string | null;
  features: string[];
  currency: string;
  amount: number | string;
  isRecommended: boolean;
  displayOrder: number;
  startsOn: string | null;
  endsOn: string | null;
  isCurrent?: boolean;
}

export interface PublicPlanSchedule {
  currentPlan: PublicPlan | null;
  windows: PublicPlan[];
  plans: PublicPlan[];
}

function windowToPlan(window: ApplicationFeeWindow, currentSlug: string | null): PublicPlan {
  return {
    slug: window.slug,
    name: window.name,
    description: window.description,
    features: window.features,
    currency: window.currency,
    amount: window.amount,
    isRecommended: window.slug === currentSlug,
    displayOrder: window.displayOrder,
    startsOn: window.startsOn,
    endsOn: window.endsOn,
    isCurrent: window.slug === currentSlug,
  };
}

function offlineSchedule(): PublicPlanSchedule {
  const current = resolveFeeWindow(APPLICATION_FEE_WINDOWS);
  const currentSlug = current?.slug || null;
  const windows = visibleFeeWindows(APPLICATION_FEE_WINDOWS.map((item) => windowToPlan(item, currentSlug)));
  const currentPlan = windows.find((item) => item.isCurrent) || windows[0] || null;
  return { currentPlan, windows, plans: windows };
}

export async function listPublishedPlans(): Promise<PublicPlanSchedule> {
  try {
    const result = await apiRequest<PublicPlanSchedule>('/api/v1/payments/plans');
    const data = result.data;
    if (data?.currentPlan || (data?.plans && data.plans.length)) {
      const windows = visibleFeeWindows(data.windows?.length ? data.windows : data.plans || []);
      const currentPlan =
        windows.find((item) => item.isCurrent) || data.currentPlan || windows[0] || null;
      return {
        currentPlan,
        windows,
        plans: windows,
      };
    }
  } catch {
    // Fall through to the bundled Call for Applications schedule.
  }
  try {
    const response = await fetch('/plans.json', { headers: { Accept: 'application/json' } });
    if (response.ok) {
      const payload = (await response.json()) as { data?: { windows?: ApplicationFeeWindow[] } };
      const source = payload.data?.windows?.length ? payload.data.windows : APPLICATION_FEE_WINDOWS;
      const current = resolveFeeWindow(source);
      const currentSlug = current?.slug || null;
      const windows = visibleFeeWindows(source.map((item) => windowToPlan(item, currentSlug)));
      const currentPlan = windows.find((item) => item.isCurrent) || windows[0] || null;
      return { currentPlan, windows, plans: windows };
    }
  } catch {
    // Bundled constants are the last fallback.
  }
  return offlineSchedule();
}
