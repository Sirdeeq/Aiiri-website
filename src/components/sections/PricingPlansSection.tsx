import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CollapsibleItems } from '@/components/ui/ReadMore';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { listPublishedPlans, type PublicPlan } from '@/services/payments/planService';

function formatMoney(currency: string, amount: number | string) {
  return `${currency} ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function PricingPlansSection() {
  const [plans, setPlans] = useState<PublicPlan[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listPublishedPlans()
      .then((items) => {
        if (!cancelled) setPlans(items);
      })
      .catch(() => {
        if (!cancelled) setPlans([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!plans || plans.length === 0) return null;

  return (
    <section id="pricing" className="border-y border-border bg-surface py-16 sm:py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Programme fees</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Choose a published plan</h2>
          <p className="mt-3 text-sm text-muted">
            Amounts below are the live published fees. Payment is collected after selection, through an official invoice
            link.
          </p>
        </div>
        <ul className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <li
              key={plan.id}
              className={`relative flex flex-col rounded-xl border p-6 ${
                plan.isRecommended ? 'border-primary bg-bg shadow-sm' : 'border-border bg-bg'
              }`}
            >
              {plan.isRecommended ? (
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-fg">
                  Recommended
                </span>
              ) : null}
              <h3 className="font-display text-xl font-bold">{plan.name}</h3>
              {plan.description ? <p className="mt-2 text-sm text-muted">{plan.description}</p> : null}
              <p className="mt-5 font-display text-3xl font-extrabold">{formatMoney(plan.currency, plan.amount)}</p>
              <div className="mt-6 flex-1">
                <CollapsibleItems
                  items={plan.features}
                  initialCount={4}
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
                <Button
                  to={`/applications?plan=${encodeURIComponent(plan.slug)}#application-form`}
                  variant={plan.isRecommended ? 'primary' : 'outline'}
                  className="w-full"
                >
                  Apply with this plan
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
