export interface ApplicationFeeWindow {
  slug: string;
  name: string;
  description: string;
  features: string[];
  currency: string;
  amount: number;
  startsOn: string;
  endsOn: string;
  displayOrder: number;
}

const DIAGNOSTIC_BENEFITS = [
  'Structured Phase 1 application review',
  'Baseline investment-readiness diagnostic',
  'Eligibility screening across value-chain criteria',
  'Written diagnostic summary for the founding team',
  'Online and in-person Call for Applications',
];

export const APPLICATION_FEE_WINDOWS: ApplicationFeeWindow[] = [
  {
    slug: 'early-bird-fee',
    name: 'Early Bird Fee',
    description: 'Call for Applications window with the full Foundation Diagnostic benefits.',
    features: [
      ...DIAGNOSTIC_BENEFITS,
      'Official invoice for Flutterwave or bank transfer',
      'Early Bird window: 6 Dec 2026 to 27 Dec 2026',
    ],
    currency: 'USD',
    amount: 75,
    startsOn: '2026-12-06',
    endsOn: '2026-12-27',
    displayOrder: 1,
  },
  {
    slug: 'minders-fee',
    name: 'Minders Fee',
    description: 'Call for Applications window after Early Bird closes.',
    features: [
      ...DIAGNOSTIC_BENEFITS,
      'Official invoice for Flutterwave or bank transfer',
      'Minders window: 27 Dec 2026 to 11 Jan 2027',
    ],
    currency: 'USD',
    amount: 100,
    startsOn: '2026-12-27',
    endsOn: '2027-01-11',
    displayOrder: 2,
  },
  {
    slug: 'regular-fee',
    name: 'Regular Fee',
    description: 'Call for Applications window after Minders closes.',
    features: [
      ...DIAGNOSTIC_BENEFITS,
      'Official invoice for Flutterwave or bank transfer',
      'Regular window: 11 Jan 2027 to 25 Jan 2027',
    ],
    currency: 'USD',
    amount: 150,
    startsOn: '2027-01-11',
    endsOn: '2027-01-25',
    displayOrder: 3,
  },
];

export function calendarDateInLagos(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(date);
}

export function isoDate(value: string | Date | null | undefined) {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export function formatFeeWindow(startsOn: string, endsOn: string) {
  const format = (value: string) =>
    new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${isoDate(value)}T00:00:00Z`),
    );
  if (!startsOn || !endsOn) return '';
  return `${format(startsOn)} – ${format(endsOn)}`;
}

export function visibleFeeWindows<
  T extends { slug?: string; startsOn?: string | null; endsOn?: string | null },
>(windows: T[], today = calendarDateInLagos()) {
  const unexpired = windows.filter((item) => !item.endsOn || isoDate(item.endsOn) >= today);
  const earlyBird = unexpired.find((item) => item.slug === 'early-bird-fee');
  const earlyBirdOpen = Boolean(
    earlyBird?.startsOn &&
      earlyBird?.endsOn &&
      isoDate(earlyBird.startsOn) <= today &&
      today <= isoDate(earlyBird.endsOn),
  );
  if (earlyBirdOpen && earlyBird) return [earlyBird];
  return unexpired.filter((item) => item.slug !== 'early-bird-fee');
}

export function resolveFeeWindow<T extends { startsOn: string; endsOn: string }>(windows: T[], today = calendarDateInLagos()) {
  const dated = windows.filter((item) => item.startsOn && item.endsOn);
  const matching = dated
    .filter((item) => isoDate(item.startsOn) <= today && today <= isoDate(item.endsOn))
    .sort((a, b) => isoDate(b.startsOn).localeCompare(isoDate(a.startsOn)));
  if (matching[0]) return matching[0];
  const upcoming = dated
    .filter((item) => isoDate(item.startsOn) > today)
    .sort((a, b) => isoDate(a.startsOn).localeCompare(isoDate(b.startsOn)));
  if (upcoming[0]) return upcoming[0];
  const past = dated
    .filter((item) => isoDate(item.endsOn) < today)
    .sort((a, b) => isoDate(b.endsOn).localeCompare(isoDate(a.endsOn)));
  return past[0] || dated[0] || null;
}
