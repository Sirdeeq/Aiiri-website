const STEPS = [
  'Application',
  'Invoice',
  'Payment method',
  'Complete payment',
  'Verification',
  'Receipt',
];

export function PaymentRoadmap({ current }: { current: number }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-6">
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                done || active ? 'bg-primary text-primary-fg' : 'bg-surface-elevated text-muted'
              }`}
            >
              {index + 1}
            </span>
            <span className={`text-xs ${active ? 'font-semibold text-fg' : 'text-muted'}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
