import { Check, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { ServerReadinessBanner, submissionButtonLabel } from '@/components/ui/ServerReadinessBanner';
import { SubmissionStatus } from '@/components/ui/SubmissionStatus';
import { useProtectedSubmission } from '@/hooks/useProtectedSubmission';
import { ApiClientError } from '@/services/api/client';
import {
  submitPhase1Application,
  type ApplicationDocumentType,
  type Phase1ApplicationPayload,
  type Phase1ApplicationResult,
} from '@/services/applications/applicationService';
import { listPublishedPlans } from '@/services/payments/planService';
import { listCountriesWithStates } from '@/services/geo/countryStateService';
import { AVC_WHATSAPP, openWhatsAppJoin } from '@/config/community';
import { CURRENCY_GROUPS, currencyForCountry, formatRevenueSummary } from '@/data/currencies';

const STEPS = [
  { step: 1, title: 'Founder Profile' },
  { step: 2, title: 'Your Entrepreneurial Story' },
  { step: 3, title: 'Your Business' },
  { step: 4, title: 'Business Health Check' },
  { step: 5, title: 'Your Vision' },
  { step: 6, title: 'Resources and Partnerships' },
  { step: 7, title: 'Climate & Community' },
  { step: 8, title: 'Growing Across Africa and Beyond' },
  { step: 9, title: 'Export and Investment Readiness' },
  { step: 10, title: 'Supporting Documents' },
  { step: 11, title: 'Commitment' },
  { step: 12, title: 'Declaration and Data Protection' },
];

const TITLE_OPTIONS = [
  'Mr.',
  'Mrs.',
  'Ms.',
  'Miss',
  'Dr.',
  'Prof.',
  'Engr.',
  'Chief',
  'Prince',
  'Princess',
  'Hon.',
  'Other',
];
const GENDER_OPTIONS = ['Female', 'Male', 'Non-binary', 'Prefer not to say', 'Other'];
const EDUCATION_OPTIONS = [
  'No formal education',
  'Primary',
  'Secondary / High school',
  'Vocational / Technical',
  'Diploma / Certificate',
  "Bachelor's degree",
  "Master's degree",
  'Doctorate / PhD',
  'Other',
];
const LANGUAGE_OPTIONS = [
  'English',
  'French',
  'Portuguese',
  'Arabic',
  'Swahili',
  'Yoruba',
  'Hausa',
  'Igbo',
  'Other',
];
const OWNER_OPTIONS = ['Yes, sole owner', 'Yes, co-owner', 'N/A', 'Other'];
const INCLUSION_OPTIONS = ['Yes', 'No', 'Prefer not to say', 'N/A'];
const REGISTRATION_OPTIONS = ['Registered', 'Registration in Progress', 'Not Yet Registered', 'N/A'];
const CUSTOMER_OPTIONS = [
  'Farmers',
  'Consumers',
  'Retailers',
  'Traders',
  'Cooperatives',
  'Schools',
  'Hospitals',
  'Government',
  'Exporters',
  'Manufacturers',
  'N/A (not yet selling)',
  'Other',
];
const INCOME_OPTIONS = ['Yes', 'No', 'N/A'];
const SEEKING_INVESTMENT_OPTIONS = ['Yes', 'Not currently seeking investment', 'N/A'];
const INVESTMENT_USES = [
  'Equipment',
  'Land',
  'Processing facility',
  'Storage',
  'Transport',
  'Working capital',
  'Certification',
  'Marketing',
  'Hiring staff',
  'Technology',
  'N/A',
  'Other',
];
const STRENGTH_OPTIONS = [
  'Product Quality',
  'Customer Relationships',
  'Production',
  'Innovation',
  'Marketing',
  'Sales',
  'Technology',
  'Leadership',
  'Teamwork',
  'Financial Management',
  'N/A (not sure)',
  'Other',
];
const HELP_NEEDED_OPTIONS = [
  'Business Planning',
  'Finance — Debt/Loan Financing',
  'Finance — Equity/Investment Financing',
  'Finance — Both (Debt and Equity)',
  'Marketing',
  'Branding',
  'Exporting',
  'Record Keeping',
  'Technology',
  'Packaging',
  'Product Certification',
  'Access to Equipment',
  'Access to Finance',
  'Hiring Staff',
  'Finding Customers',
  'Finding Partners',
  'Climate-Smart Agriculture Practices',
  'N/A',
  'Other',
];
const RESOURCES_HAVE_OPTIONS = [
  'Farmers',
  'Land',
  'Factory',
  'Processing Equipment',
  'Storage',
  'Transport',
  'Buyers',
  'Retail Network',
  'Export Experience',
  'Technology',
  'Research Partner',
  'Skilled Staff',
  'N/A (none of these)',
  'Other',
];
const RESOURCES_NEED_OPTIONS = [
  'Investors',
  'Buyers',
  'Equipment',
  'Technology',
  'Mentors',
  'Researchers',
  'Manufacturers',
  'Processors',
  'Logistics',
  'Packaging',
  'Government Support',
  'Certification',
  'Market Access',
  'Export Support',
  'N/A',
  'Other',
];
const CONTRIBUTE_OPTIONS = [
  'Technical Knowledge',
  'Equipment',
  'Market Access',
  'Processing Capacity',
  'Export Experience',
  'Transport',
  'Finance',
  'Mentorship',
  'Distribution',
  'Research',
  'Digital Skills',
  'N/A',
  'Other',
];
const PARTNER_TYPE_OPTIONS = [
  'Investor',
  'Distributor',
  'Manufacturer',
  'Research Institution',
  'University',
  'Government',
  'NGO',
  'Mentor',
  'Technology Company',
  'Another Entrepreneur',
  'N/A (not looking for a partner)',
  'Other',
];
const CLIMATE_SMART_OPTIONS = [
  'Water conservation',
  'Soil health management',
  'Crop rotation',
  'Agroforestry',
  'N/A (not sure)',
  'Other',
];
const COLLABORATION_OPTIONS = ['Yes', 'No', 'N/A'];
const YES_NO_NA = ['Yes', 'No', 'N/A'];
const READINESS_SCALE = [
  '1 - Not ready at all',
  '2',
  '3',
  '4',
  '5 - Fully ready',
  'N/A (not sure)',
];
const EXISTING_MATERIALS = [
  'Product certification (e.g., organic, HACCP, GlobalG.A.P.)',
  'Export documentation experience',
  'Financial statements prepared by an accountant',
  'A written business plan',
  'A pitch deck',
  'A company profile',
  'None of the above',
  'N/A (not sure)',
];
const REQUIRED_DOC_CHECKLIST = [
  'I have attached/prepared all required documents',
  'I do not have business registration (N/A)',
  'I have questions about the required documents',
];
const OPTIONAL_DOC_CHECKLIST = [
  'Pitch Deck',
  'Company Profile',
  'Financial Statements',
  'Product Brochure',
  'Website',
  'Product Video',
  'N/A (I do not have any optional documents)',
];

const DOC_TYPES: { value: ApplicationDocumentType; label: string }[] = [
  { value: 'business_photos', label: 'Business Photos' },
  { value: 'founder_photo', label: 'Founder Photo' },
  { value: 'national_id', label: 'National ID / Passport' },
  { value: 'business_registration', label: 'Business Registration' },
  { value: 'pitch_deck', label: 'Pitch Deck' },
  { value: 'company_profile', label: 'Company Profile' },
  { value: 'financial_statements', label: 'Financial Statements' },
  { value: 'product_brochure', label: 'Product Brochure' },
  { value: 'website', label: 'Website' },
  { value: 'product_video', label: 'Product Video' },
  { value: 'supporting_document', label: 'Other Supporting Document' },
];

const FIELD =
  'mt-1.5 w-full min-h-11 rounded-lg border border-border bg-input-bg px-3 py-2.5 text-sm text-fg outline-none transition-colors focus:border-primary';
const CHOICE =
  'inline-flex max-w-full min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-input-bg px-3 py-2 text-sm leading-tight text-fg transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/15';

const INITIAL_STATE: Phase1ApplicationPayload = {
  personalInfo: {
    fullName: '',
    title: '',
    gender: '',
    age: '',
    country: '',
    region: '',
    email: '',
    phone: '',
    highestEducation: '',
    preferredLanguage: '',
    ownerStatus: '',
    ownerRoleOther: '',
    inclusiveOwnershipLeadership: '',
  },
  entrepreneurialStory: {
    aboutYourself: '',
    whyStarted: '',
    problemSolving: '',
    motivationWhenDifficult: '',
    challengeOvercome: '',
    biggestLesson: '',
  },
  businessInfo: {
    enterpriseName: '',
    location: '',
    yearStarted: '',
    registrationStatus: '',
    productsOrServices: '',
    customers: [],
    customersOther: '',
    customerCountEstimate: '',
    generatingIncome: '',
    annualRevenueBand: '',
    annualRevenueAmount: '',
    revenueCurrency: '',
    preferredPaymentCurrency: '',
    revenuePreferNotToSay: false,
    seekingInvestment: '',
    investmentUses: [],
    investmentUseOther: '',
  },
  businessHealth: {
    strengths: [],
    strengthsOther: '',
    helpNeeded: [],
    helpNeededOther: '',
  },
  vision: {
    fiveYearGoal: '',
    biggestObstacle: '',
    oneChallengeThisYear: '',
  },
  resourcesAndPartnerships: {
    resourcesHave: [],
    resourcesHaveOther: '',
    resourcesNeed: [],
    resourcesNeedOther: '',
    canContribute: [],
    canContributeOther: '',
    interestedInCollaborating: '',
    partnerTypes: [],
    partnerTypesOther: '',
  },
  climateAndCommunity: {
    improveLives: '',
    protectEnvironment: '',
    climateSmartPractices: [],
    climateSmartOther: '',
  },
  growingAcrossAfrica: {
    soldOutsideCountry: '',
    exportCountries: '',
    wantToSellInOtherAfricanCountries: '',
  },
  readinessSelfAssessment: {
    exportReadiness: '',
    investmentReadiness: '',
    existingMaterials: [],
  },
  commitment: {
    whyJoinBootcamp: '',
    hopeToAchieve: '',
    attendAllSessions: '',
    workWithAfricanEntrepreneurs: '',
    mentoringAndInvestorEngagement: '',
  },
  supportingDocumentsInfo: {
    requiredChecklist: [],
    optionalChecklist: [],
    websiteOrVideoLink: '',
  },
  supportingDocuments: [],
  consent: {
    accurateInformationDeclared: true,
    privacyPolicyAccepted: true,
    bootcampFeeAcknowledged: true,
    declarationFullName: '',
    declarationEmail: '',
    declarationWhatsapp: '',
    declarationSignature: '',
    declarationDate: '',
    consentFullName: '',
    consentEmail: '',
    consentWhatsapp: '',
    consentSignature: '',
    consentDate: '',
  },
  selectedPlanSlug: '',
};

function wordCount(text: string) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

function withinWords(text: string, max: number) {
  const count = wordCount(text);
  return count >= 1 && count <= max;
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="block text-[13px] font-semibold leading-snug text-fg">
        {label}
        {required ? <span className="text-primary"> *</span> : ''}
      </label>
      {hint ? <p className="mt-0.5 text-xs leading-snug text-muted">{hint}</p> : null}
      {children}
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </div>
  );
}

function NativeSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <select
      className={`${FIELD} cursor-pointer appearance-auto disabled:cursor-not-allowed disabled:opacity-60`}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function uniqueOptions(options: string[]) {
  const seen = new Set<string>();
  return options.filter((option) => {
    const key = option.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function rankTypeaheadOptions(options: string[], query: string) {
  const unique = uniqueOptions(options);
  const needle = query.trim().toLowerCase();
  if (!needle) return unique.slice(0, 80);
  return unique
    .map((option) => {
      const lower = option.toLowerCase();
      let score = -1;
      if (lower === needle) score = 0;
      else if (lower.startsWith(needle)) score = 1;
      else if (lower.split(/[\s,()/.-]+/).some((word) => word.startsWith(needle))) score = 2;
      else if (lower.includes(needle)) score = 3;
      return { option, score };
    })
    .filter((item) => item.score >= 0)
    .sort((a, b) => a.score - b.score || a.option.localeCompare(b.option))
    .map((item) => item.option)
    .slice(0, 80);
}

function TypeaheadSelect({
  value,
  onChange,
  options,
  placeholder = 'Search and select',
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const focusedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    if (!focusedRef.current) setQuery(value);
  }, [value]);

  useEffect(() => {
    function handlePointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        focusedRef.current = false;
        setOpen(false);
        setQuery(value);
      }
    }
    document.addEventListener('mousedown', handlePointer);
    return () => document.removeEventListener('mousedown', handlePointer);
  }, [value]);

  const filtered = useMemo(() => rankTypeaheadOptions(options, query), [options, query]);

  function choose(option: string) {
    onChange(option);
    setQuery(option);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <input
        className={`${FIELD} disabled:cursor-not-allowed disabled:opacity-60`}
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        onFocus={() => {
          focusedRef.current = true;
          if (!disabled) setOpen(true);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setHighlight(0);
          setOpen(true);
          if (value) onChange('');
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            setHighlight((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setHighlight((index) => Math.max(index - 1, 0));
          } else if (event.key === 'Enter' && open && filtered[highlight]) {
            event.preventDefault();
            choose(filtered[highlight]);
          } else if (event.key === 'Escape') {
            setOpen(false);
            setQuery(value);
          }
        }}
      />
      {open && !disabled ? (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-border bg-bg py-1 shadow-lg"
        >
          {filtered.length ? (
            filtered.map((option, index) => (
              <li key={`${option}-${index}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option === value}
                  className={`flex w-full px-3 py-2 text-left text-sm ${
                    index === highlight ? 'bg-primary/15 text-fg' : 'text-fg hover:bg-hover'
                  }`}
                  onMouseEnter={() => setHighlight(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  {option}
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-muted">No matches</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}

function RadioGroup({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (option: string) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {options.map((option) => (
        <label key={option} className={CHOICE}>
          <input
            type="radio"
            name={name}
            className="size-4 shrink-0 accent-primary"
            checked={value === option}
            onChange={() => onChange(option)}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

function CheckboxGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {options.map((option) => (
        <label key={option} className={CHOICE}>
          <input
            type="checkbox"
            className="size-4 shrink-0 accent-primary"
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

function WordHint({ value, max }: { value: string; max: number }) {
  const count = wordCount(value);
  return (
    <p className={`mt-1 text-xs ${count > max ? 'text-error' : 'text-muted'}`}>
      {count} / {max} words
    </p>
  );
}

export function Phase1ApplicationForm() {
  const [activeStep, setActiveStep] = useState(1);
  const [countries, setCountries] = useState<{ name: string; states: string[] }[]>([]);
  const [form, setForm] = useState<Phase1ApplicationPayload>(INITIAL_STATE);
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);
  const [dataProtectionAccepted, setDataProtectionAccepted] = useState(false);
  const [newDocType, setNewDocType] = useState<ApplicationDocumentType>('business_photos');
  const [newDocName, setNewDocName] = useState('');
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { runProtected, submitting: isSubmitting, ready, status, retry } = useProtectedSubmission();
  const [submittedResult, setSubmittedResult] = useState<Phase1ApplicationResult | null>(null);
  const formTopRef = useRef<HTMLFormElement>(null);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeStep]);

  useEffect(() => {
    listPublishedPlans()
      .then((schedule) => {
        const plan = schedule.currentPlan;
        if (plan?.slug) {
          setForm((previous) => ({ ...previous, selectedPlanSlug: plan.slug }));
        }
      })
      .catch(() => undefined);
    listCountriesWithStates()
      .then(setCountries)
      .catch(() => setCountries([]));
  }, []);

  useEffect(() => {
    if (activeStep !== 12) return;
    setForm((previous) => {
      const today = new Date().toISOString().slice(0, 10);
      const info = previous.personalInfo;
      const consent = previous.consent;
      return {
        ...previous,
        consent: {
          ...consent,
          declarationFullName: consent.declarationFullName || info.fullName,
          declarationEmail: consent.declarationEmail || info.email,
          declarationWhatsapp: consent.declarationWhatsapp || info.phone,
          declarationSignature: consent.declarationSignature || info.fullName,
          declarationDate: consent.declarationDate || today,
          consentFullName: consent.consentFullName || info.fullName,
          consentEmail: consent.consentEmail || info.email,
          consentWhatsapp: consent.consentWhatsapp || info.phone,
          consentSignature: consent.consentSignature || info.fullName,
          consentDate: consent.consentDate || today,
        },
      };
    });
  }, [activeStep]);

  const countryNames = useMemo(() => countries.map((item) => item.name), [countries]);
  const stateOptions = useMemo(
    () => countries.find((item) => item.name === form.personalInfo.country)?.states || [],
    [countries, form.personalInfo.country],
  );

  const toggleArrayItem = (list: string[], item: string, max?: number) => {
    if (list.includes(item)) return list.filter((entry) => entry !== item);
    if (max && list.length >= max) return list;
    return [...list, item];
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};
    const { personalInfo, entrepreneurialStory, businessInfo } = form;

    if (step === 1) {
      if (personalInfo.fullName.trim().length < 2) errors.fullName = 'Full name is required.';
      if (personalInfo.title.trim().length < 2) errors.title = 'Title is required.';
      if (personalInfo.gender.trim().length < 1) errors.gender = 'Please select your gender.';
      const ageValue = Number(personalInfo.age);
      if (!Number.isInteger(ageValue) || ageValue < 16 || ageValue > 99) {
        errors.age = 'Enter your age as a number between 16 and 99.';
      }
      if (personalInfo.country.trim().length < 2) errors.country = 'Country is required.';
      if (personalInfo.region.trim().length < 2) errors.region = 'County / province / region / state is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email.trim())) {
        errors.email = 'Please enter a valid email address.';
      }
      if (personalInfo.phone.trim().length < 6) errors.phone = 'Phone number is required.';
      if (personalInfo.highestEducation.trim().length < 2) {
        errors.highestEducation = 'Highest level of education is required.';
      }
      if (personalInfo.preferredLanguage.trim().length < 2) {
        errors.preferredLanguage = 'Preferred language is required.';
      }
      if (!personalInfo.ownerStatus) errors.ownerStatus = 'Please select your ownership role.';
      if (personalInfo.ownerStatus === 'Other' && personalInfo.ownerRoleOther.trim().length < 2) {
        errors.ownerRoleOther = 'Please tell us what you do in the business.';
      }
      if (!personalInfo.inclusiveOwnershipLeadership) {
        errors.inclusiveOwnershipLeadership = 'Please answer this inclusion question.';
      }
    } else if (step === 2) {
      if (!withinWords(entrepreneurialStory.aboutYourself, 300)) {
        errors.aboutYourself = 'Tell us about yourself in 1–300 words.';
      }
      if (!withinWords(entrepreneurialStory.whyStarted, 250)) {
        errors.whyStarted = 'Please answer in 1–250 words.';
      }
      if (!withinWords(entrepreneurialStory.problemSolving, 250)) {
        errors.problemSolving = 'Please answer in 1–250 words.';
      }
      if (!withinWords(entrepreneurialStory.motivationWhenDifficult, 200)) {
        errors.motivationWhenDifficult = 'Please answer in 1–200 words.';
      }
      if (!withinWords(entrepreneurialStory.challengeOvercome, 300)) {
        errors.challengeOvercome = 'Please answer in 1–300 words.';
      }
      if (!withinWords(entrepreneurialStory.biggestLesson, 250)) {
        errors.biggestLesson = 'Please answer in 1–250 words.';
      }
    } else if (step === 3) {
      if (businessInfo.enterpriseName.trim().length < 2) errors.enterpriseName = 'Business name is required.';
      if (businessInfo.location.trim().length < 2) errors.location = 'Business location is required.';
      if (businessInfo.yearStarted.trim().length < 2) errors.yearStarted = 'Year started is required.';
      if (!businessInfo.registrationStatus) errors.registrationStatus = 'Please select a registration status.';
      if (businessInfo.productsOrServices.trim().length < 2) {
        errors.productsOrServices = 'Please describe your products or services.';
      }
      if (businessInfo.customers.length === 0) errors.customers = 'Select at least one customer group.';
      if (businessInfo.customers.includes('Other') && businessInfo.customersOther.trim().length < 2) {
        errors.customersOther = 'Please specify the other customer group.';
      }
      if (businessInfo.customerCountEstimate.trim().length < 1) {
        errors.customerCountEstimate = 'Customer estimate is required (use 0 or N/A if pre-revenue).';
      }
      if (!businessInfo.generatingIncome) errors.generatingIncome = 'Please say whether you generate income.';
      if (!businessInfo.revenueCurrency) {
        errors.revenueCurrency = 'Select the currency you use for revenue and payment.';
      }
      if (businessInfo.generatingIncome === 'Yes' && !businessInfo.revenuePreferNotToSay) {
        const amount = Number(String(businessInfo.annualRevenueAmount || '').replace(/,/g, ''));
        if (!Number.isFinite(amount) || amount < 0 || String(businessInfo.annualRevenueAmount || '').trim() === '') {
          errors.annualRevenueAmount = 'Enter last year’s revenue in your selected currency, or 0.';
        }
      }
      if (!businessInfo.seekingInvestment) errors.seekingInvestment = 'Please select an investment status.';
      if (businessInfo.investmentUses.length === 0) {
        errors.investmentUses = 'Select at least one investment use, or N/A.';
      }
      if (businessInfo.investmentUses.includes('Other') && businessInfo.investmentUseOther.trim().length < 2) {
        errors.investmentUseOther = 'Please specify the other investment use.';
      }
    } else if (step === 4) {
      if (form.businessHealth.strengths.length === 0) errors.strengths = 'Select up to 5 strengths, or N/A.';
      if (form.businessHealth.strengths.length > 5) errors.strengths = 'Select no more than 5 strengths.';
      if (form.businessHealth.strengths.includes('Other') && form.businessHealth.strengthsOther.trim().length < 2) {
        errors.strengthsOther = 'Please specify the other strength.';
      }
      if (form.businessHealth.helpNeeded.length === 0) errors.helpNeeded = 'Select at least one area, or N/A.';
      if (form.businessHealth.helpNeeded.includes('Other') && form.businessHealth.helpNeededOther.trim().length < 2) {
        errors.helpNeededOther = 'Please specify the other area.';
      }
    } else if (step === 5) {
      if (!withinWords(form.vision.fiveYearGoal, 300)) errors.fiveYearGoal = 'Please answer in 1–300 words.';
      if (!withinWords(form.vision.biggestObstacle, 250)) errors.biggestObstacle = 'Please answer in 1–250 words.';
      if (form.vision.oneChallengeThisYear.trim().length < 5) {
        errors.oneChallengeThisYear = 'Please describe the one challenge you would solve this year.';
      }
    } else if (step === 6) {
      const r = form.resourcesAndPartnerships;
      if (r.resourcesHave.length === 0) errors.resourcesHave = 'Select at least one resource, or N/A.';
      if (r.resourcesHave.includes('Other') && r.resourcesHaveOther.trim().length < 2) {
        errors.resourcesHaveOther = 'Please specify the other resource you have.';
      }
      if (r.resourcesNeed.length === 0) errors.resourcesNeed = 'Select at least one resource you need, or N/A.';
      if (r.resourcesNeed.includes('Other') && r.resourcesNeedOther.trim().length < 2) {
        errors.resourcesNeedOther = 'Please specify the other resource you need.';
      }
      if (r.canContribute.length === 0) errors.canContribute = 'Select at least one contribution, or N/A.';
      if (r.canContribute.includes('Other') && r.canContributeOther.trim().length < 2) {
        errors.canContributeOther = 'Please specify the other contribution.';
      }
      if (!r.interestedInCollaborating) errors.interestedInCollaborating = 'Please answer the collaboration question.';
      if (r.partnerTypes.length === 0) errors.partnerTypes = 'Select at least one partner type, or N/A.';
      if (r.partnerTypes.includes('Other') && r.partnerTypesOther.trim().length < 2) {
        errors.partnerTypesOther = 'Please specify the other partner type.';
      }
    } else if (step === 7) {
      if (!withinWords(form.climateAndCommunity.improveLives, 250)) {
        errors.improveLives = 'Please answer in 1–250 words, or write N/A.';
      }
      if (!withinWords(form.climateAndCommunity.protectEnvironment, 250)) {
        errors.protectEnvironment = 'Please answer in 1–250 words, or write N/A.';
      }
      if (form.climateAndCommunity.climateSmartPractices.length === 0) {
        errors.climateSmartPractices = 'Select at least one practice, or N/A (not sure).';
      }
      if (
        form.climateAndCommunity.climateSmartPractices.includes('Other') &&
        form.climateAndCommunity.climateSmartOther.trim().length < 2
      ) {
        errors.climateSmartOther = 'Please specify the other practice.';
      }
    } else if (step === 8) {
      if (!form.growingAcrossAfrica.soldOutsideCountry) {
        errors.soldOutsideCountry = 'Please answer whether you have sold outside your country.';
      }
      if (
        form.growingAcrossAfrica.soldOutsideCountry === 'Yes' &&
        form.growingAcrossAfrica.exportCountries.trim().length < 2
      ) {
        errors.exportCountries = 'Please list the countries.';
      }
      if (!form.growingAcrossAfrica.wantToSellInOtherAfricanCountries) {
        errors.wantToSellInOtherAfricanCountries = 'Please answer whether you want to sell in other African countries.';
      }
    } else if (step === 9) {
      if (!form.readinessSelfAssessment.exportReadiness) {
        errors.exportReadiness = 'Please rate your export readiness.';
      }
      if (!form.readinessSelfAssessment.investmentReadiness) {
        errors.investmentReadiness = 'Please rate your investment readiness.';
      }
      if (form.readinessSelfAssessment.existingMaterials.length === 0) {
        errors.existingMaterials = 'Select at least one option, or None of the above / N/A.';
      }
    } else if (step === 10) {
      if (form.supportingDocumentsInfo.requiredChecklist.length === 0) {
        errors.requiredChecklist = 'Please complete the required documents checklist.';
      }
    } else if (step === 11) {
      const c = form.commitment;
      if (!withinWords(c.whyJoinBootcamp, 300)) {
        errors.whyJoinBootcamp = 'Please answer in 1–300 words.';
      }
      if (!withinWords(c.hopeToAchieve, 300)) {
        errors.hopeToAchieve = 'Please answer in 1–300 words.';
      }
      if (!c.attendAllSessions) {
        errors.attendAllSessions = 'Please confirm whether you can attend all Bootcamp sessions.';
      }
      if (!c.workWithAfricanEntrepreneurs) {
        errors.workWithAfricanEntrepreneurs =
          'Please confirm whether you are willing to work with entrepreneurs from other African countries.';
      }
      if (!c.mentoringAndInvestorEngagement) {
        errors.mentoringAndInvestorEngagement =
          'Please confirm whether you are willing to participate in mentoring and investor engagement activities.';
      }
    } else if (step === 12) {
      if (!declarationConfirmed) errors.declarationConfirmed = 'Please confirm the declaration.';
      if (form.consent.declarationFullName.trim().length < 2) errors.declarationFullName = 'Declaration full name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.consent.declarationEmail.trim())) {
        errors.declarationEmail = 'Declaration email is required.';
      }
      if (form.consent.declarationWhatsapp.trim().length < 6) {
        errors.declarationWhatsapp = 'WhatsApp number is required.';
      }
      if (form.consent.declarationSignature.trim().length < 2) {
        errors.declarationSignature = 'Please type your full name as a digital signature.';
      }
      if (!form.consent.declarationDate) errors.declarationDate = 'Declaration date is required.';
      if (!dataProtectionAccepted) errors.dataProtectionAccepted = 'Please accept the data protection consent.';
      if (form.consent.consentFullName.trim().length < 2) errors.consentFullName = 'Consent full name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.consent.consentEmail.trim())) {
        errors.consentEmail = 'Consent email is required.';
      }
      if (form.consent.consentWhatsapp.trim().length < 6) errors.consentWhatsapp = 'Consent WhatsApp number is required.';
      if (form.consent.consentSignature.trim().length < 2) errors.consentSignature = 'Please type your full name as a digital signature.';
      if (!form.consent.consentDate) errors.consentDate = 'Consent date is required.';
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const goToStep = (step: number) => {
    setActiveStep(step);
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      goToStep(Math.min(STEPS.length, activeStep + 1));
    }
  };

  const handleAddDocument = () => {
    const trimmed = newDocName.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      supportingDocuments: [
        ...prev.supportingDocuments,
        {
          documentType: newDocType,
          fileKey: `pending-upload/${Date.now()}-${trimmed.replace(/\s+/g, '-')}`,
          fileName: trimmed,
        },
      ],
    }));
    setNewDocName('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateStep(12)) return;
    if (!ready) {
      void retry();
      return;
    }
    setSubmitError(null);
    try {
      const res = await runProtected((idempotencyKey) =>
        submitPhase1Application(
          {
            ...form,
            businessInfo: {
              ...form.businessInfo,
              preferredPaymentCurrency: form.businessInfo.revenueCurrency,
              annualRevenueBand: formatRevenueSummary({
                generatingIncome: form.businessInfo.generatingIncome,
                preferNotToSay: form.businessInfo.revenuePreferNotToSay,
                amount: form.businessInfo.annualRevenueAmount,
                currency: form.businessInfo.revenueCurrency,
              }),
            },
            consent: {
              ...form.consent,
              accurateInformationDeclared: true,
              privacyPolicyAccepted: true,
              bootcampFeeAcknowledged: true,
            },
          },
          { idempotencyKey },
        ),
      );
      if (res) {
        setSubmittedResult(res.data);
        openWhatsAppJoin();
      }
    } catch (err) {
      setSubmitError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit application right now. Please try again.',
      );
    }
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setDeclarationConfirmed(false);
    setDataProtectionAccepted(false);
    setActiveStep(1);
    setStepErrors({});
    setSubmitError(null);
    setSubmittedResult(null);
  };

  if (submittedResult) {
    return (
      <div className="mt-8 rounded-xl border border-border bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="font-display text-2xl font-bold text-fg">Application submitted</h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Your application for <strong className="text-fg">{form.businessInfo.enterpriseName}</strong> has
          been received. Your application number is{' '}
          <strong className="text-fg">{submittedResult.referenceNumber}</strong>
          {' '}(001 is first). A confirmation email is on its way.
          {submittedResult.planName ? (
            <>
              . Selected plan: <strong className="text-fg">{submittedResult.planName}</strong>
            </>
          ) : null}
          .
        </p>
        <div className="mx-auto mt-8 max-w-md overflow-hidden rounded-2xl border border-border text-left">
          <img src={AVC_WHATSAPP.flyerSrc} alt={AVC_WHATSAPP.flyerAlt} className="w-full object-contain" />
          <div className="space-y-3 p-4">
            <p className="text-sm font-semibold text-fg">{AVC_WHATSAPP.title}</p>
            <p className="text-xs leading-relaxed text-muted">{AVC_WHATSAPP.body}</p>
            <a
              href={AVC_WHATSAPP.groupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white hover:bg-[#1ebe5d]"
            >
              Join group
            </a>
            <button
              type="button"
              onClick={openWhatsAppJoin}
              className="w-full text-center text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Open flyer
            </button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {submittedResult.checkoutPath ? (
            <Button to={submittedResult.checkoutPath}>Pay selected plan</Button>
          ) : null}
          <Button type="button" variant="outline" onClick={handleReset}>
            Submit another application
          </Button>
        </div>
      </div>
    );
  }

  const progress = (activeStep / STEPS.length) * 100;

  return (
    <form
      ref={formTopRef}
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_12px_40px_rgba(0,0,0,0.08)]"
    >
      <div className="border-b border-hairline px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Section {activeStep} of {STEPS.length}
          </p>
          <p className="text-[11px] text-muted">{Math.round(progress)}% complete</p>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-hover">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <h3 className="mt-3 font-display text-lg font-bold text-fg sm:text-xl">{STEPS[activeStep - 1].title}</h3>
        <ol className="mt-3 flex gap-1">
          {STEPS.map((item) => {
            const complete = item.step < activeStep;
            const current = item.step === activeStep;
            return (
              <li key={item.step} className="min-w-0 flex-1">
                <button
                  type="button"
                  title={item.title}
                  onClick={() => {
                    if (item.step < activeStep || validateStep(activeStep)) {
                      goToStep(item.step);
                    }
                  }}
                  className={`flex h-7 w-full items-center justify-center rounded-full text-[10px] font-semibold transition-colors sm:text-[11px] ${
                    current
                      ? 'bg-primary text-primary-fg'
                      : complete
                        ? 'bg-primary/15 text-primary'
                        : 'bg-hover text-muted'
                  }`}
                >
                  {complete ? <Check className="h-3 w-3" /> : item.step}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
        {activeStep === 1 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              We need to know who you are, how to contact you, and a little about your background. This
              helps us communicate with you and understand the person behind the business.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full Name" required error={stepErrors.fullName}>
                <input
                  className={FIELD}
                  value={form.personalInfo.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, fullName: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Title" required error={stepErrors.title}>
                <NativeSelect
                  value={form.personalInfo.title}
                  options={TITLE_OPTIONS}
                  placeholder="Select title"
                  onChange={(title) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, title } }))
                  }
                />
              </Field>
              <Field label="Gender" required error={stepErrors.gender}>
                <NativeSelect
                  value={form.personalInfo.gender}
                  options={GENDER_OPTIONS}
                  placeholder="Select gender"
                  onChange={(gender) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, gender } }))
                  }
                />
              </Field>
              <Field label="Age" required error={stepErrors.age}>
                <input
                  type="number"
                  inputMode="numeric"
                  min={16}
                  max={99}
                  step={1}
                  className={FIELD}
                  value={form.personalInfo.age}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      personalInfo: {
                        ...p.personalInfo,
                        age: e.target.value.replace(/[^\d]/g, '').slice(0, 2),
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Country" required error={stepErrors.country}>
                <TypeaheadSelect
                  value={form.personalInfo.country}
                  options={countryNames}
                  placeholder={countryNames.length ? 'Search country' : 'Loading countries…'}
                  disabled={!countryNames.length}
                  onChange={(country) =>
                    setForm((p) => {
                      const suggested = currencyForCountry(country);
                      const fillCurrency = !p.businessInfo.revenueCurrency && suggested;
                      return {
                        ...p,
                        personalInfo: { ...p.personalInfo, country, region: '' },
                        businessInfo: fillCurrency
                          ? {
                              ...p.businessInfo,
                              revenueCurrency: suggested,
                              preferredPaymentCurrency: suggested,
                            }
                          : p.businessInfo,
                      };
                    })
                  }
                />
              </Field>
              <Field label="County / Province / Region / State" required error={stepErrors.region}>
                {stateOptions.length ? (
                  <TypeaheadSelect
                    value={form.personalInfo.region}
                    options={stateOptions}
                    placeholder="Search state / region"
                    disabled={!form.personalInfo.country}
                    onChange={(region) =>
                      setForm((p) => ({
                        ...p,
                        personalInfo: { ...p.personalInfo, region },
                      }))
                    }
                  />
                ) : (
                  <input
                    className={`${FIELD} disabled:cursor-not-allowed disabled:opacity-60`}
                    placeholder={form.personalInfo.country ? 'Type state / region' : 'Select a country first'}
                    disabled={!form.personalInfo.country}
                    value={form.personalInfo.region}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, region: e.target.value } }))
                    }
                  />
                )}
              </Field>
              <Field label="Email Address" required error={stepErrors.email}>
                <input
                  type="email"
                  className={FIELD}
                  value={form.personalInfo.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, email: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Phone Number" required error={stepErrors.phone}>
                <input
                  type="tel"
                  className={FIELD}
                  value={form.personalInfo.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, phone: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Highest Level of Education" required error={stepErrors.highestEducation}>
                <NativeSelect
                  value={form.personalInfo.highestEducation}
                  options={EDUCATION_OPTIONS}
                  placeholder="Select education level"
                  onChange={(highestEducation) =>
                    setForm((p) => ({
                      ...p,
                      personalInfo: { ...p.personalInfo, highestEducation },
                    }))
                  }
                />
              </Field>
              <Field label="Preferred Language" required error={stepErrors.preferredLanguage}>
                <NativeSelect
                  value={form.personalInfo.preferredLanguage}
                  options={LANGUAGE_OPTIONS}
                  placeholder="Select language"
                  onChange={(preferredLanguage) =>
                    setForm((p) => ({
                      ...p,
                      personalInfo: { ...p.personalInfo, preferredLanguage },
                    }))
                  }
                />
              </Field>
            </div>
            <Field
              label="Are you the owner or co-owner of this business?"
              required
              hint='We want to understand your role in the business. If you are not an owner, please select "Other" and tell us what you do.'
              error={stepErrors.ownerStatus || stepErrors.ownerRoleOther}
            >
              <RadioGroup
                name="ownerStatus"
                options={OWNER_OPTIONS}
                value={form.personalInfo.ownerStatus}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, ownerStatus: option },
                  }))
                }
              />
              {form.personalInfo.ownerStatus === 'Other' && (
                <input
                  className={FIELD}
                  placeholder="Your role in the business"
                  value={form.personalInfo.ownerRoleOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      personalInfo: { ...p.personalInfo, ownerRoleOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="Does your business have women, youth, or persons with disabilities in ownership or leadership?"
              required
              hint='This helps us understand inclusion in your business. There is no penalty for answering "No" or "N/A."'
              error={stepErrors.inclusiveOwnershipLeadership}
            >
              <RadioGroup
                name="inclusiveOwnershipLeadership"
                options={INCLUSION_OPTIONS}
                value={form.personalInfo.inclusiveOwnershipLeadership}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    personalInfo: { ...p.personalInfo, inclusiveOwnershipLeadership: option },
                  }))
                }
              />
            </Field>
          </>
        )}

        {activeStep === 2 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              This is the most important section. We want to understand your motivation, resilience, and
              ability to learn. These qualities matter more than perfect documents or big revenue. There
              are no right or wrong answers — we want to hear your story in your own words.
            </p>
            {(
              [
                ['aboutYourself', 'Tell us about yourself. (Max 300 words)', 300],
                ['whyStarted', 'Why did you decide to start this business? (Max 250 words)', 250],
                ['problemSolving', 'What problem are you trying to solve? (Max 250 words)', 250],
                [
                  'motivationWhenDifficult',
                  'What keeps you motivated when business becomes difficult? (Max 200 words)',
                  200,
                ],
                [
                  'challengeOvercome',
                  'Tell us about a difficult challenge you have overcome. (Max 300 words)',
                  300,
                  'This measures resilience.',
                ],
                [
                  'biggestLesson',
                  'What is the biggest lesson entrepreneurship has taught you so far? (Max 250 words)',
                  250,
                  'This measures learning ability.',
                ],
              ] as Array<[keyof Phase1ApplicationPayload['entrepreneurialStory'], string, number, string?]>
            ).map(([key, label, max, hint]) => (
              <Field key={key} label={label} required hint={hint} error={stepErrors[key]}>
                <textarea
                  rows={4}
                  className={FIELD}
                  value={form.entrepreneurialStory[key]}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      entrepreneurialStory: { ...p.entrepreneurialStory, [key]: e.target.value },
                    }))
                  }
                />
                <WordHint value={form.entrepreneurialStory[key]} max={max} />
              </Field>
            ))}
          </>
        )}

        {activeStep === 3 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              We need to understand what your business does, how big it is, and what stage it is at. This
              helps us place you in the right cohort and tailor the training to your level.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Business Name" required error={stepErrors.enterpriseName}>
                <input
                  className={FIELD}
                  value={form.businessInfo.enterpriseName}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, enterpriseName: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Business Location" required error={stepErrors.location}>
                <input
                  className={FIELD}
                  value={form.businessInfo.location}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, location: e.target.value },
                    }))
                  }
                />
              </Field>
            </div>
            <Field
              label="Year Started"
              required
              hint="If you are not sure of the exact year, give your best estimate."
              error={stepErrors.yearStarted}
            >
              <input
                className={FIELD}
                value={form.businessInfo.yearStarted}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, yearStarted: e.target.value },
                  }))
                }
              />
            </Field>
            <Field
              label="Business Registration"
              required
              hint="We ask this to understand your formal status. There is no penalty for being unregistered or in progress. The Bootcamp will help you understand why registration matters for export and investment."
              error={stepErrors.registrationStatus}
            >
              <RadioGroup
                name="registrationStatus"
                options={REGISTRATION_OPTIONS}
                value={form.businessInfo.registrationStatus}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, registrationStatus: option },
                  }))
                }
              />
            </Field>
            <Field label="What products or services do you provide?" required error={stepErrors.productsOrServices}>
              <input
                className={FIELD}
                value={form.businessInfo.productsOrServices}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, productsOrServices: e.target.value },
                  }))
                }
              />
            </Field>
            <Field
              label="Who are your main customers? (Select all that apply)"
              required
              hint='Tell us who buys from you. If you are not yet selling, select "N/A (not yet selling)."'
              error={stepErrors.customers || stepErrors.customersOther}
            >
              <CheckboxGroup
                options={CUSTOMER_OPTIONS}
                selected={form.businessInfo.customers}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: {
                      ...p.businessInfo,
                      customers: toggleArrayItem(p.businessInfo.customers, option),
                    },
                  }))
                }
              />
              {form.businessInfo.customers.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other customer group"
                  value={form.businessInfo.customersOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, customersOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="Approximately how many customers do you currently serve?"
              required
              hint='Give your best estimate. If you are pre-revenue, write "0" or "N/A".'
              error={stepErrors.customerCountEstimate}
            >
              <input
                className={FIELD}
                value={form.businessInfo.customerCountEstimate}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, customerCountEstimate: e.target.value },
                  }))
                }
              />
            </Field>
            <Field
              label="Is your business currently generating income?"
              required
              hint="This means: are you making sales? It does not need to be profit — just any income."
              error={stepErrors.generatingIncome}
            >
              <RadioGroup
                name="generatingIncome"
                options={INCOME_OPTIONS}
                value={form.businessInfo.generatingIncome}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: {
                      ...p.businessInfo,
                      generatingIncome: option,
                      annualRevenueAmount:
                        option === 'Yes' ? p.businessInfo.annualRevenueAmount : '0',
                      annualRevenueBand: formatRevenueSummary({
                        generatingIncome: option,
                        preferNotToSay: p.businessInfo.revenuePreferNotToSay,
                        amount: option === 'Yes' ? p.businessInfo.annualRevenueAmount : '0',
                        currency: p.businessInfo.revenueCurrency,
                      }),
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Currency for last year’s revenue and for payment"
              required
              hint="Choose naira, euro, US dollar, Kenyan shilling, or any other listed currency. State your sales in that currency. The same choice is your preferred payment currency."
              error={stepErrors.revenueCurrency}
            >
              <select
                className={`${FIELD} cursor-pointer appearance-auto`}
                value={form.businessInfo.revenueCurrency}
                onChange={(e) => {
                  const code = e.target.value;
                  setForm((p) => ({
                    ...p,
                    businessInfo: {
                      ...p.businessInfo,
                      revenueCurrency: code,
                      preferredPaymentCurrency: code,
                      annualRevenueBand: formatRevenueSummary({
                        generatingIncome: p.businessInfo.generatingIncome,
                        preferNotToSay: p.businessInfo.revenuePreferNotToSay,
                        amount: p.businessInfo.annualRevenueAmount,
                        currency: code,
                      }),
                    },
                  }));
                }}
              >
                <option value="" disabled>
                  Search or select currency
                </option>
                {CURRENCY_GROUPS.map((group) => (
                  <optgroup key={group.region} label={group.region}>
                    {group.items.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.code} — {item.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field
              label="Approximately how much revenue did you generate last year?"
              required={form.businessInfo.generatingIncome === 'Yes'}
              hint="Type the amount in the currency you selected above. Revenue means total sales before expenses. Use 0 if you are pre-revenue. This is used only to tailor training and is not shared publicly."
              error={stepErrors.annualRevenueAmount}
            >
              <input
                className={FIELD}
                inputMode="decimal"
                placeholder="e.g. 2500000"
                value={form.businessInfo.annualRevenueAmount}
                disabled={form.businessInfo.revenuePreferNotToSay || form.businessInfo.generatingIncome === 'No' || form.businessInfo.generatingIncome === 'N/A'}
                onChange={(e) => {
                  const annualRevenueAmount = e.target.value.replace(/[^\d.,]/g, '');
                  setForm((p) => ({
                    ...p,
                    businessInfo: {
                      ...p.businessInfo,
                      annualRevenueAmount,
                      annualRevenueBand: formatRevenueSummary({
                        generatingIncome: p.businessInfo.generatingIncome,
                        preferNotToSay: p.businessInfo.revenuePreferNotToSay,
                        amount: annualRevenueAmount,
                        currency: p.businessInfo.revenueCurrency,
                      }),
                    },
                  }));
                }}
              />
              <label className="mt-2 flex items-start gap-2 text-sm text-fg">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={form.businessInfo.revenuePreferNotToSay}
                  onChange={(e) => {
                    const revenuePreferNotToSay = e.target.checked;
                    setForm((p) => ({
                      ...p,
                      businessInfo: {
                        ...p.businessInfo,
                        revenuePreferNotToSay,
                        annualRevenueAmount: revenuePreferNotToSay ? '' : p.businessInfo.annualRevenueAmount,
                        annualRevenueBand: formatRevenueSummary({
                          generatingIncome: p.businessInfo.generatingIncome,
                          preferNotToSay: revenuePreferNotToSay,
                          amount: revenuePreferNotToSay ? '' : p.businessInfo.annualRevenueAmount,
                          currency: p.businessInfo.revenueCurrency,
                        }),
                      },
                    }));
                  }}
                />
                <span>Prefer not to say the amount</span>
              </label>
            </Field>
            <Field
              label="Are you currently seeking investment?"
              required
              error={stepErrors.seekingInvestment}
            >
              <RadioGroup
                name="seekingInvestment"
                options={SEEKING_INVESTMENT_OPTIONS}
                value={form.businessInfo.seekingInvestment}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, seekingInvestment: option },
                  }))
                }
              />
            </Field>
            <Field
              label="What would you use the investment for? (Select all that apply)"
              required
              hint='If you selected "Not currently seeking investment" or "N/A" above, select N/A.'
              error={stepErrors.investmentUses || stepErrors.investmentUseOther}
            >
              <CheckboxGroup
                options={INVESTMENT_USES}
                selected={form.businessInfo.investmentUses}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: {
                      ...p.businessInfo,
                      investmentUses: toggleArrayItem(p.businessInfo.investmentUses, option),
                    },
                  }))
                }
              />
              {form.businessInfo.investmentUses.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other use of investment"
                  value={form.businessInfo.investmentUseOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, investmentUseOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
          </>
        )}

        {activeStep === 4 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              This helps us understand your strengths and the areas where you need the most help. Your
              answers directly shape what we teach and how we support you. There are no wrong answers —
              honesty helps us help you better.
            </p>
            <Field
              label="Which areas are your biggest strengths? (Select up to 5)"
              required
              hint="Think about what your business does well. If you are unsure, select N/A."
              error={stepErrors.strengths || stepErrors.strengthsOther}
            >
              <CheckboxGroup
                options={STRENGTH_OPTIONS}
                selected={form.businessHealth.strengths}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessHealth: {
                      ...p.businessHealth,
                      strengths: toggleArrayItem(p.businessHealth.strengths, option, 5),
                    },
                  }))
                }
              />
              {form.businessHealth.strengths.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other strength"
                  value={form.businessHealth.strengthsOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessHealth: { ...p.businessHealth, strengthsOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="Which areas do you need the most help with? (Select all that apply)"
              required
              hint="Be honest. This is not a test — it is how we design the training to meet your needs."
              error={stepErrors.helpNeeded || stepErrors.helpNeededOther}
            >
              <CheckboxGroup
                options={HELP_NEEDED_OPTIONS}
                selected={form.businessHealth.helpNeeded}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    businessHealth: {
                      ...p.businessHealth,
                      helpNeeded: toggleArrayItem(p.businessHealth.helpNeeded, option),
                    },
                  }))
                }
              />
              {form.businessHealth.helpNeeded.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other area"
                  value={form.businessHealth.helpNeededOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessHealth: { ...p.businessHealth, helpNeededOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
          </>
        )}

        {activeStep === 5 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              We want to understand where you want your business to go and what is standing in your way.
              This helps us focus the Bootcamp on what matters most to you.
            </p>
            <Field
              label="Where would you like your business to be in five years? (Max 300 words)"
              required
              error={stepErrors.fiveYearGoal}
            >
              <textarea
                rows={4}
                className={FIELD}
                value={form.vision.fiveYearGoal}
                onChange={(e) => setForm((p) => ({ ...p, vision: { ...p.vision, fiveYearGoal: e.target.value } }))}
              />
              <WordHint value={form.vision.fiveYearGoal} max={300} />
            </Field>
            <Field
              label="What is the biggest obstacle preventing you from getting there? (Max 250 words)"
              required
              error={stepErrors.biggestObstacle}
            >
              <textarea
                rows={3}
                className={FIELD}
                value={form.vision.biggestObstacle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, vision: { ...p.vision, biggestObstacle: e.target.value } }))
                }
              />
              <WordHint value={form.vision.biggestObstacle} max={250} />
            </Field>
            <Field
              label="If you could solve only ONE challenge this year, what would it be?"
              required
              hint='Be specific. Examples: "Find a reliable buyer for my processed fruit," "Get my product certified for export," "Raise $50,000 for a cold storage facility."'
              error={stepErrors.oneChallengeThisYear}
            >
              <textarea
                rows={4}
                className={FIELD}
                value={form.vision.oneChallengeThisYear}
                onChange={(e) =>
                  setForm((p) => ({ ...p, vision: { ...p.vision, oneChallengeThisYear: e.target.value } }))
                }
              />
            </Field>
          </>
        )}

        {activeStep === 6 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              This section helps us understand what you already have, what you need, and what you can
              offer to other entrepreneurs. We use this information to match you with the right partners,
              mentors, and opportunities during and after the Bootcamp.
            </p>
            <Field
              label="What resources do you currently have? (Select all that apply)"
              required
              hint="Tell us what you already have in place. If you have none of these, select N/A."
              error={stepErrors.resourcesHave || stepErrors.resourcesHaveOther}
            >
              <CheckboxGroup
                options={RESOURCES_HAVE_OPTIONS}
                selected={form.resourcesAndPartnerships.resourcesHave}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    resourcesAndPartnerships: {
                      ...p.resourcesAndPartnerships,
                      resourcesHave: toggleArrayItem(p.resourcesAndPartnerships.resourcesHave, option),
                    },
                  }))
                }
              />
              {form.resourcesAndPartnerships.resourcesHave.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other resource you have"
                  value={form.resourcesAndPartnerships.resourcesHaveOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      resourcesAndPartnerships: {
                        ...p.resourcesAndPartnerships,
                        resourcesHaveOther: e.target.value,
                      },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="What resources do you need? (Select all that apply)"
              required
              hint="Tell us what would help your business grow. If you are not sure, select N/A."
              error={stepErrors.resourcesNeed || stepErrors.resourcesNeedOther}
            >
              <CheckboxGroup
                options={RESOURCES_NEED_OPTIONS}
                selected={form.resourcesAndPartnerships.resourcesNeed}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    resourcesAndPartnerships: {
                      ...p.resourcesAndPartnerships,
                      resourcesNeed: toggleArrayItem(p.resourcesAndPartnerships.resourcesNeed, option),
                    },
                  }))
                }
              />
              {form.resourcesAndPartnerships.resourcesNeed.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other resource you need"
                  value={form.resourcesAndPartnerships.resourcesNeedOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      resourcesAndPartnerships: {
                        ...p.resourcesAndPartnerships,
                        resourcesNeedOther: e.target.value,
                      },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="What can YOU contribute to another entrepreneur? (Select all that apply)"
              required
              hint="Every entrepreneur has something to offer — even if it is just experience or advice. If you feel you have nothing to offer yet, select N/A."
              error={stepErrors.canContribute || stepErrors.canContributeOther}
            >
              <CheckboxGroup
                options={CONTRIBUTE_OPTIONS}
                selected={form.resourcesAndPartnerships.canContribute}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    resourcesAndPartnerships: {
                      ...p.resourcesAndPartnerships,
                      canContribute: toggleArrayItem(p.resourcesAndPartnerships.canContribute, option),
                    },
                  }))
                }
              />
              {form.resourcesAndPartnerships.canContribute.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other contribution"
                  value={form.resourcesAndPartnerships.canContributeOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      resourcesAndPartnerships: {
                        ...p.resourcesAndPartnerships,
                        canContributeOther: e.target.value,
                      },
                    }))
                  }
                />
              )}
            </Field>
            <Field
              label="Would you be interested in collaborating with other entrepreneurs?"
              required
              hint="Collaboration means working together with other business owners — for example, sharing transport, finding buyers together, or learning from each other. There is no penalty for saying No."
              error={stepErrors.interestedInCollaborating}
            >
              <RadioGroup
                name="interestedInCollaborating"
                options={COLLABORATION_OPTIONS}
                value={form.resourcesAndPartnerships.interestedInCollaborating}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    resourcesAndPartnerships: {
                      ...p.resourcesAndPartnerships,
                      interestedInCollaborating: option,
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="What type of partner are you looking for? (Select all that apply)"
              required
              hint="Tell us who you would like to connect with. If you are not looking for a partner right now, select N/A."
              error={stepErrors.partnerTypes || stepErrors.partnerTypesOther}
            >
              <CheckboxGroup
                options={PARTNER_TYPE_OPTIONS}
                selected={form.resourcesAndPartnerships.partnerTypes}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    resourcesAndPartnerships: {
                      ...p.resourcesAndPartnerships,
                      partnerTypes: toggleArrayItem(p.resourcesAndPartnerships.partnerTypes, option),
                    },
                  }))
                }
              />
              {form.resourcesAndPartnerships.partnerTypes.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other partner type"
                  value={form.resourcesAndPartnerships.partnerTypesOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      resourcesAndPartnerships: {
                        ...p.resourcesAndPartnerships,
                        partnerTypesOther: e.target.value,
                      },
                    }))
                  }
                />
              )}
            </Field>
          </>
        )}

        {activeStep === 7 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              Many investors and buyers now look for businesses that create positive social and
              environmental impact. If your business does not yet have an environmental or community
              component, that is fine — select N/A or write &quot;Not yet.&quot;
            </p>
            <Field
              label="How does your business improve people's lives? (Max 250 words)"
              required
              hint='Examples: creating jobs, supporting farmers, providing affordable food, empowering women. If you are not sure, write "Not sure" or "N/A."'
              error={stepErrors.improveLives}
            >
              <textarea
                rows={3}
                className={FIELD}
                value={form.climateAndCommunity.improveLives}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    climateAndCommunity: { ...p.climateAndCommunity, improveLives: e.target.value },
                  }))
                }
              />
              <WordHint value={form.climateAndCommunity.improveLives} max={250} />
            </Field>
            <Field
              label="How does your business help protect the environment? (Max 250 words)"
              required
              hint='Examples: saving water, reducing waste, using renewable energy, protecting soil. If your business does not currently do this, write "Not yet" or "N/A."'
              error={stepErrors.protectEnvironment}
            >
              <textarea
                rows={3}
                className={FIELD}
                value={form.climateAndCommunity.protectEnvironment}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    climateAndCommunity: { ...p.climateAndCommunity, protectEnvironment: e.target.value },
                  }))
                }
              />
              <WordHint value={form.climateAndCommunity.protectEnvironment} max={250} />
            </Field>
            <Field
              label="Does your business use any climate-smart agriculture practices? (Select all that apply)"
              required
              hint='Climate-smart agriculture means farming in ways that are resilient to climate change and reduce environmental impact. If you are not sure what this means, select "N/A (not sure)."'
              error={stepErrors.climateSmartPractices || stepErrors.climateSmartOther}
            >
              <CheckboxGroup
                options={CLIMATE_SMART_OPTIONS}
                selected={form.climateAndCommunity.climateSmartPractices}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    climateAndCommunity: {
                      ...p.climateAndCommunity,
                      climateSmartPractices: toggleArrayItem(p.climateAndCommunity.climateSmartPractices, option),
                    },
                  }))
                }
              />
              {form.climateAndCommunity.climateSmartPractices.includes('Other') && (
                <input
                  className={FIELD}
                  placeholder="Other practice"
                  value={form.climateAndCommunity.climateSmartOther}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      climateAndCommunity: { ...p.climateAndCommunity, climateSmartOther: e.target.value },
                    }))
                  }
                />
              )}
            </Field>
          </>
        )}

        {activeStep === 8 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              We want to understand your experience with export and your interest in expanding to other
              markets. If you have never exported, that is completely fine — many participants will be in
              the same position. Select N/A where relevant.
            </p>
            <Field
              label="Have you ever sold your products outside your country?"
              required
              hint="This means selling to buyers in another country — not just across a border informally. If you are not sure, select N/A."
              error={stepErrors.soldOutsideCountry}
            >
              <RadioGroup
                name="soldOutsideCountry"
                options={YES_NO_NA}
                value={form.growingAcrossAfrica.soldOutsideCountry}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    growingAcrossAfrica: { ...p.growingAcrossAfrica, soldOutsideCountry: option },
                  }))
                }
              />
            </Field>
            <Field
              label="If yes, which countries?"
              hint="If you answered No or N/A above, you may skip this question."
              error={stepErrors.exportCountries}
            >
              <input
                className={FIELD}
                value={form.growingAcrossAfrica.exportCountries}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    growingAcrossAfrica: { ...p.growingAcrossAfrica, exportCountries: e.target.value },
                  }))
                }
              />
            </Field>
            <Field
              label="Would you like to sell in other African countries?"
              required
              hint="This means expanding to other African markets beyond your home country."
              error={stepErrors.wantToSellInOtherAfricanCountries}
            >
              <RadioGroup
                name="wantToSellInOtherAfricanCountries"
                options={YES_NO_NA}
                value={form.growingAcrossAfrica.wantToSellInOtherAfricanCountries}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    growingAcrossAfrica: {
                      ...p.growingAcrossAfrica,
                      wantToSellInOtherAfricanCountries: option,
                    },
                  }))
                }
              />
            </Field>
          </>
        )}

        {activeStep === 9 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              This helps us understand your starting point. We are not judging you — we simply want to
              know how ready you feel so we can place you in the right cohort and tailor the training. If
              you are not sure what export readiness or investment readiness means, select N/A or 1 (not
              ready at all).
            </p>
            <Field
              label="On a scale of 1 to 5, how ready is your business to export? (1 = Not ready at all, 5 = Fully ready)"
              required
              hint='"Export ready" means your business can meet the requirements to sell products in another country — things like packaging, certification, documentation, and logistics. If you have never thought about this, select 1 or N/A.'
              error={stepErrors.exportReadiness}
            >
              <RadioGroup
                name="exportReadiness"
                options={READINESS_SCALE}
                value={form.readinessSelfAssessment.exportReadiness}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    readinessSelfAssessment: { ...p.readinessSelfAssessment, exportReadiness: option },
                  }))
                }
              />
            </Field>
            <Field
              label="On a scale of 1 to 5, how ready is your business to receive investment? (1 = Not ready at all, 5 = Fully ready)"
              required
              hint='"Investment ready" means your business has the financial records, business plan, and pitch materials that investors expect to see. If you have never prepared for investment, select 1 or N/A.'
              error={stepErrors.investmentReadiness}
            >
              <RadioGroup
                name="investmentReadiness"
                options={READINESS_SCALE}
                value={form.readinessSelfAssessment.investmentReadiness}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    readinessSelfAssessment: { ...p.readinessSelfAssessment, investmentReadiness: option },
                  }))
                }
              />
            </Field>
            <Field
              label="Do you currently have any of the following? (Select all that apply)"
              required
              hint="This tells us what documents and materials you already have. There is no penalty for having none of these — the Bootcamp will help you develop them."
              error={stepErrors.existingMaterials}
            >
              <CheckboxGroup
                options={EXISTING_MATERIALS}
                selected={form.readinessSelfAssessment.existingMaterials}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    readinessSelfAssessment: {
                      ...p.readinessSelfAssessment,
                      existingMaterials: toggleArrayItem(p.readinessSelfAssessment.existingMaterials, option),
                    },
                  }))
                }
              />
            </Field>
          </>
        )}

        {activeStep === 10 && (
          <div className="space-y-4">
            <p className="text-xs leading-snug text-muted sm:text-sm">
              These documents help us verify your application. Required documents are mandatory to
              complete your application. Optional documents strengthen your application but are not
              required. Applicants will not be penalized for lacking investor documents.
            </p>
            <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-fg">
              <p className="font-semibold">Required documents</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
                <li>Business Photos</li>
                <li>Founder Photo</li>
                <li>National ID / Passport</li>
                <li>Business Registration (if available)</li>
              </ul>
              <p className="mt-3 font-semibold">Optional documents</p>
              <p className="mt-1 text-muted">
                Pitch Deck, Company Profile, Financial Statements, Product Brochure, Website, Product Video
              </p>
            </div>
            <Field
              label="Please upload all requested files"
              hint="List each file you have prepared. Maximum 10 MB per file. Native file storage can be connected later."
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={newDocType}
                  onChange={(e) => setNewDocType(e.target.value as ApplicationDocumentType)}
                  className={`${FIELD} mt-0 cursor-pointer appearance-auto`}
                >
                  {DOC_TYPES.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {dt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="e.g. founder-photo.jpg"
                  className="rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                <Button type="button" variant="outline" onClick={handleAddDocument}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add file
                </Button>
              </div>
            </Field>
            {form.supportingDocuments.length > 0 && (
              <ul className="divide-y divide-hairline rounded-lg border border-border bg-surface">
                {form.supportingDocuments.map((doc, idx) => (
                  <li key={`${doc.fileKey}-${idx}`} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="text-fg">
                      <strong>{doc.fileName}</strong> ({doc.documentType})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          supportingDocuments: p.supportingDocuments.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-error hover:underline cursor-pointer"
                      aria-label="Remove document"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Field
              label="Supporting Documents Checklist (Required)"
              required
              hint='If you do not have business registration, you may still apply. Select "I do not have business registration (N/A)" below.'
              error={stepErrors.requiredChecklist}
            >
              <CheckboxGroup
                options={REQUIRED_DOC_CHECKLIST}
                selected={form.supportingDocumentsInfo.requiredChecklist}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    supportingDocumentsInfo: {
                      ...p.supportingDocumentsInfo,
                      requiredChecklist: toggleArrayItem(p.supportingDocumentsInfo.requiredChecklist, option),
                    },
                  }))
                }
              />
            </Field>
            <Field label="Supporting Documents Checklist (Optional)">
              <CheckboxGroup
                options={OPTIONAL_DOC_CHECKLIST}
                selected={form.supportingDocumentsInfo.optionalChecklist}
                onToggle={(option) =>
                  setForm((p) => ({
                    ...p,
                    supportingDocumentsInfo: {
                      ...p.supportingDocumentsInfo,
                      optionalChecklist: toggleArrayItem(p.supportingDocumentsInfo.optionalChecklist, option),
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Website or Product Video Link (if applicable)"
              hint="Paste a link to your website, Google Drive folder of supporting files, or product video if available."
            >
              <input
                className={FIELD}
                value={form.supportingDocumentsInfo.websiteOrVideoLink}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    supportingDocumentsInfo: {
                      ...p.supportingDocumentsInfo,
                      websiteOrVideoLink: e.target.value,
                    },
                  }))
                }
              />
            </Field>
          </div>
        )}

        {activeStep === 11 && (
          <>
            <p className="text-xs leading-snug text-muted sm:text-sm">
              The Bootcamp requires time and effort. We want to make sure you understand the
              commitment and that you are ready to participate fully. There is no penalty for saying
              No — we simply want to be transparent about what is required.
            </p>
            <Field
              label="Why do you want to join this Bootcamp? (Max 300 words)"
              required
              error={stepErrors.whyJoinBootcamp}
            >
              <textarea
                rows={4}
                className={FIELD}
                value={form.commitment.whyJoinBootcamp}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    commitment: { ...p.commitment, whyJoinBootcamp: e.target.value },
                  }))
                }
              />
              <WordHint value={form.commitment.whyJoinBootcamp} max={300} />
            </Field>
            <Field
              label="What do you hope to achieve? (Max 300 words)"
              required
              error={stepErrors.hopeToAchieve}
            >
              <textarea
                rows={4}
                className={FIELD}
                value={form.commitment.hopeToAchieve}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    commitment: { ...p.commitment, hopeToAchieve: e.target.value },
                  }))
                }
              />
              <WordHint value={form.commitment.hopeToAchieve} max={300} />
            </Field>
            <Field
              label="Can you commit to attending all Bootcamp sessions?"
              required
              hint="The Bootcamp runs for 8 weeks with live sessions each week. Attendance is important because each session builds on the previous one."
              error={stepErrors.attendAllSessions}
            >
              <RadioGroup
                name="attendAllSessions"
                options={['Yes', 'No', 'N/A (not sure)']}
                value={form.commitment.attendAllSessions}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    commitment: { ...p.commitment, attendAllSessions: option },
                  }))
                }
              />
            </Field>
            <Field
              label="Are you willing to work with entrepreneurs from other African countries?"
              required
              hint="The Bootcamp brings together entrepreneurs from across Africa. Collaboration is a core part of the programme."
              error={stepErrors.workWithAfricanEntrepreneurs}
            >
              <RadioGroup
                name="workWithAfricanEntrepreneurs"
                options={['Yes', 'No', 'N/A']}
                value={form.commitment.workWithAfricanEntrepreneurs}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    commitment: { ...p.commitment, workWithAfricanEntrepreneurs: option },
                  }))
                }
              />
            </Field>
            <Field
              label="Are you willing to participate in mentoring and investor engagement activities after the Bootcamp?"
              required
              hint="After the Bootcamp, there will be opportunities to meet mentors, investors, and buyers. We want to know if you are interested in these opportunities."
              error={stepErrors.mentoringAndInvestorEngagement}
            >
              <RadioGroup
                name="mentoringAndInvestorEngagement"
                options={['Yes', 'No', 'N/A']}
                value={form.commitment.mentoringAndInvestorEngagement}
                onChange={(option) =>
                  setForm((p) => ({
                    ...p,
                    commitment: { ...p.commitment, mentoringAndInvestorEngagement: option },
                  }))
                }
              />
            </Field>
          </>
        )}

        {activeStep === 12 && (
          <div className="space-y-4">
            <p className="text-xs leading-snug text-muted sm:text-sm">
              We need your confirmation that the information you have provided is true, and your consent
              to use your data for the purposes of the Bootcamp. We also need your email and WhatsApp
              number so we can contact you about your application, interviews, and Bootcamp logistics.
            </p>
            <label className="flex items-start gap-2.5 text-sm text-fg">
              <input
                type="checkbox"
                checked={declarationConfirmed}
                onChange={(e) => setDeclarationConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm that the information provided is true to the best of my knowledge and understand
                that shortlisted applicants may be contacted for further verification.
              </span>
            </label>
            {stepErrors.declarationConfirmed && (
              <p className="text-xs text-error">{stepErrors.declarationConfirmed}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Declaration — Full Name" required error={stepErrors.declarationFullName}>
                <input
                  className={FIELD}
                  value={form.consent.declarationFullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, declarationFullName: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Declaration — Email Address" required error={stepErrors.declarationEmail}>
                <input
                  type="email"
                  className={FIELD}
                  value={form.consent.declarationEmail}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, declarationEmail: e.target.value } }))
                  }
                />
              </Field>
              <Field
                label="Declaration — Mobile Phone Number (WhatsApp)"
                required
                hint="Please provide a mobile number that is active on WhatsApp. We will use this for interview scheduling, document requests, and important Bootcamp updates."
                error={stepErrors.declarationWhatsapp}
              >
                <input
                  type="tel"
                  className={FIELD}
                  value={form.consent.declarationWhatsapp}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, declarationWhatsapp: e.target.value } }))
                  }
                />
              </Field>
              <Field
                label="Declaration — Digital Signature (Type your full name)"
                required
                error={stepErrors.declarationSignature}
              >
                <input
                  className={FIELD}
                  value={form.consent.declarationSignature}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, declarationSignature: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Declaration — Date" required error={stepErrors.declarationDate}>
                <input
                  type="date"
                  className={FIELD}
                  value={form.consent.declarationDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, declarationDate: e.target.value } }))
                  }
                />
              </Field>
            </div>
            <div className="space-y-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
              <p className="font-semibold text-fg">Data Protection and Sharing Consent</p>
              <p>
                To participate in the AAIRI Bootcamp, we need your consent to collect, store, and share
                your information (including photos and videos) for the purposes described below.
              </p>
              <p className="font-semibold text-fg">How we use your data</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>To assess your application and determine your eligibility for the Bootcamp</li>
                <li>To tailor the Bootcamp curriculum to your business needs</li>
                <li>To match you with mentors, investors, buyers, and strategic partners</li>
                <li>To track programme outcomes and report to funders and partners</li>
                <li>To communicate with you about the Bootcamp and related opportunities</li>
              </ul>
              <p className="font-semibold text-fg">Who we share your data with</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Bootcamp co-leads (Morrison Group LLC and Adesewa Concept Ltd.)</li>
                <li>
                  Partner institutions (Penn State University, African Caribbean Business Council of Greater
                  Philadelphia, Commonwealth of Pennsylvania)
                </li>
                <li>Investors, buyers, and strategic partners (for matchmaking purposes, with your consent)</li>
                <li>Programme evaluators and funders (in aggregate or anonymized form where possible)</li>
              </ul>
            </div>
            <label className="flex items-start gap-2.5 text-sm text-fg">
              <input
                type="checkbox"
                checked={dataProtectionAccepted}
                onChange={(e) => setDataProtectionAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>I consent to the collection, storage, and sharing of my data as described above.</span>
            </label>
            {stepErrors.dataProtectionAccepted && (
              <p className="text-xs text-error">{stepErrors.dataProtectionAccepted}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Consent — Full Name" required error={stepErrors.consentFullName}>
                <input
                  className={FIELD}
                  value={form.consent.consentFullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, consentFullName: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Consent — Email Address" required error={stepErrors.consentEmail}>
                <input
                  type="email"
                  className={FIELD}
                  value={form.consent.consentEmail}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, consentEmail: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Consent — Mobile Phone Number (WhatsApp)" required error={stepErrors.consentWhatsapp}>
                <input
                  type="tel"
                  className={FIELD}
                  value={form.consent.consentWhatsapp}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, consentWhatsapp: e.target.value } }))
                  }
                />
              </Field>
              <Field
                label="Consent — Digital Signature (Type your full name)"
                required
                error={stepErrors.consentSignature}
              >
                <input
                  className={FIELD}
                  value={form.consent.consentSignature}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, consentSignature: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Consent — Date" required error={stepErrors.consentDate}>
                <input
                  type="date"
                  className={FIELD}
                  value={form.consent.consentDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, consent: { ...p.consent, consentDate: e.target.value } }))
                  }
                />
              </Field>
            </div>
          </div>
        )}
      </div>

      <div className="mx-5 mb-2 space-y-2 sm:mx-8">
        {(activeStep === STEPS.length || !ready) && <ServerReadinessBanner />}
        <SubmissionStatus visible={isSubmitting} />
        {submitError && (
          <p className="rounded-xl border border-error/40 bg-error/10 p-3 text-sm text-error">{submitError}</p>
        )}
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-hairline bg-surface/95 px-4 py-3 backdrop-blur sm:px-6">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={activeStep === 1 || isSubmitting}
          onClick={() => goToStep(Math.max(1, activeStep - 1))}
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button to="/contact?category=Agribusiness+application" variant="ghost" size="sm">
            Need help?
          </Button>
          {activeStep < STEPS.length ? (
            <Button type="button" size="sm" onClick={handleNext}>
              Continue
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                submissionButtonLabel({
                  ready,
                  status,
                  submitting: isSubmitting,
                  readyLabel: 'Submit Application',
                })
              )}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
