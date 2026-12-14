import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CollapsibleItems } from '@/components/ui/ReadMore';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { formatFeeWindow, visibleFeeWindows } from '@/data/application-fees';
import { listPublishedPlans, type PublicPlan, type PublicPlanSchedule } from '@/services/payments/planService';

function formatMoney(currency: string, amount: number | string) {
  return `${currency} ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function PricingPlansSection() {
  const [schedule, setSchedule] = useState<PublicPlanSchedule | null>(null);

  useEffect(() => {
    let cancelled = false;
    listPublishedPlans()
      .then((result) => {
        if (!cancelled) setSchedule(result);
      })
      .catch(() => {
        if (!cancelled) setSchedule({ currentPlan: null, windows: [], plans: [] });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = visibleFeeWindows(schedule?.windows || schedule?.plans || []);
  if (!visible.length) return null;

  return (
    <section id="pricing" className="border-y border-border bg-surface py-16 sm:py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Call for Applications</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Application fees</h2>
          <p className="mt-3 text-sm text-muted">
            Early Bird is shown first. The two main fees (Minders and Regular) appear only after Early Bird closes. You
            choose the fee after you submit the application, using the dates that are open then.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visible.map((plan: PublicPlan) => {
            const current = Boolean(plan.isCurrent);
            return (
              <article
                key={plan.slug}
                className={`relative flex flex-col rounded-xl border bg-bg p-6 ${
                  current ? 'border-primary shadow-sm' : 'border-border'
                }`}
              >
                <span
                  className={`absolute -top-3 left-6 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                    current ? 'bg-primary text-primary-fg' : 'bg-surface text-muted ring-1 ring-border'
                  }`}
                >
                  {current ? 'Open now' : 'Upcoming'}
                </span>
                <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                {plan.startsOn && plan.endsOn ? (
                  <p className="mt-2 text-sm font-medium text-primary">{formatFeeWindow(plan.startsOn, plan.endsOn)}</p>
                ) : null}
                {plan.description ? <p className="mt-2 text-sm text-muted">{plan.description}</p> : null}
                <p className="mt-5 font-display text-4xl font-extrabold">{formatMoney(plan.currency, plan.amount)}</p>
                <div className="mt-6 flex-1">
                  <CollapsibleItems
                    items={plan.features}
                    initialCount={5}
                    as="ul"
                    renderItem={(feature) => (
                      <li key={feature} className="mb-2 flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    )}
                  />
                </div>
                <div className="mt-8">
                  {current ? (
                    <Button to="/applications#application-form" className="w-full">
                      Start application
                    </Button>
                  ) : (
                    <p className="text-center text-xs text-muted">This fee applies only during its dates. You cannot select it early.</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
