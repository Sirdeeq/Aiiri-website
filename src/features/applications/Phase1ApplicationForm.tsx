import { CheckCircle2, Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { VALUE_CHAINS } from '@/data/value-chains';
import { ApiClientError } from '@/services/api/client';
import {
  submitPhase1Application,
  type ApplicationDocumentType,
  type Phase1ApplicationPayload,
  type Phase1ApplicationResult,
} from '@/services/applications/applicationService';

const STEPS = [
  { step: 1, title: 'Personal Information' },
  { step: 2, title: 'Business Information' },
  { step: 3, title: 'Agricultural Value Chain' },
  { step: 4, title: 'Business Development & Investment Needs' },
  { step: 5, title: 'Social & Environmental Impact' },
  { step: 6, title: 'Supporting Documentation' },
  { step: 7, title: 'Review & Consent' },
];

const INCLUSIVE_GROUPS = ['Women-led', 'Youth-led', 'PWD-led', 'Retiree-led'];
const BUSINESS_STAGES = [
  'Early-stage / Pre-revenue',
  'Growth / Revenue-generating',
  'Scaling / Export-ready',
];
const REVENUE_BANDS = [
  'Under $50k',
  '$50k – $100k',
  '$100k – $500k',
  '$500k – $1M',
  'Over $1M',
];
const READINESS_NEEDS = [
  'Financial modelling',
  'Investor pitch preparation',
  'Governance & compliance',
  'AGOA / export readiness',
  'Digital recordkeeping',
];

const DOC_TYPES: { value: ApplicationDocumentType; label: string }[] = [
  { value: 'pitch_deck', label: 'Pitch Deck / Business Profile' },
  { value: 'business_registration', label: 'Business Registration Certificate' },
  { value: 'financial_summary', label: 'Financial Summary / Statements' },
  { value: 'supporting_document', label: 'Other Supporting Document' },
];

const INITIAL_STATE: Phase1ApplicationPayload = {
  personalInfo: {
    fullName: '',
    roleTitle: '',
    email: '',
    phone: '',
    countryOfResidence: '',
    inclusiveGroupFlags: [],
  },
  businessInfo: {
    enterpriseName: '',
    countryOfOperation: '',
    yearsInOperation: 1,
    isLegallyRegistered: true,
    registrationNumber: '',
    websiteOrSocial: '',
  },
  valueChain: {
    primaryValueChain: VALUE_CHAINS[0]?.title || 'Agro-processing and food manufacturing',
    secondaryValueChains: [],
  },
  developmentAndInvestment: {
    businessStage: BUSINESS_STAGES[1],
    annualRevenueBand: REVENUE_BANDS[1],
    scalabilitySummary: '',
    marketPotentialSummary: '',
    capitalNeededUsd: 0,
    readinessNeeds: [],
  },
  socialAndEnvironmentalImpact: {
    womenYouthPwdRetireeImpact: '',
    environmentalSustainability: '',
  },
  supportingDocuments: [],
  consent: {
    accurateInformationDeclared: true,
    privacyPolicyAccepted: true,
    bootcampFeeAcknowledged: true,
  },
};

export function Phase1ApplicationForm() {
  const [activeStep, setActiveStep] = useState(1);
  const [form, setForm] = useState<Phase1ApplicationPayload>(INITIAL_STATE);
  const [accurateDeclared, setAccurateDeclared] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [feeAcknowledged, setFeeAcknowledged] = useState(false);

  const [newDocType, setNewDocType] = useState<ApplicationDocumentType>('pitch_deck');
  const [newDocName, setNewDocName] = useState('');

  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<Phase1ApplicationResult | null>(null);

  const toggleArrayItem = (list: string[], item: string) =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (form.personalInfo.fullName.trim().length < 2) {
        errors.fullName = 'Full name is required (at least 2 characters).';
      }
      if (form.personalInfo.roleTitle.trim().length < 2) {
        errors.roleTitle = 'Role / Title is required.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.personalInfo.email.trim())) {
        errors.email = 'Please enter a valid email address.';
      }
      if (form.personalInfo.phone.trim().length < 6) {
        errors.phone = 'Please enter a valid phone number.';
      }
      if (form.personalInfo.countryOfResidence.trim().length < 2) {
        errors.countryOfResidence = 'Country of residence is required.';
      }
    } else if (step === 2) {
      if (form.businessInfo.enterpriseName.trim().length < 2) {
        errors.enterpriseName = 'Enterprise name is required.';
      }
      if (form.businessInfo.countryOfOperation.trim().length < 2) {
        errors.countryOfOperation = 'Country of operation is required.';
      }
      if (Number.isNaN(form.businessInfo.yearsInOperation) || form.businessInfo.yearsInOperation < 0) {
        errors.yearsInOperation = 'Years in operation must be 0 or greater.';
      }
    } else if (step === 3) {
      if (!form.valueChain.primaryValueChain.trim()) {
        errors.primaryValueChain = 'Please select a primary agricultural value chain.';
      }
    } else if (step === 4) {
      if (form.developmentAndInvestment.scalabilitySummary.trim().length < 10) {
        errors.scalabilitySummary = 'Please provide at least 10 characters on scalability.';
      }
      if (form.developmentAndInvestment.marketPotentialSummary.trim().length < 10) {
        errors.marketPotentialSummary = 'Please provide at least 10 characters on market potential.';
      }
    } else if (step === 5) {
      if (form.socialAndEnvironmentalImpact.womenYouthPwdRetireeImpact.trim().length < 5) {
        errors.womenYouthPwdRetireeImpact = 'Please describe your inclusive social impact.';
      }
      if (form.socialAndEnvironmentalImpact.environmentalSustainability.trim().length < 5) {
        errors.environmentalSustainability = 'Please describe your environmental sustainability practices.';
      }
    } else if (step === 7) {
      if (!accurateDeclared || !privacyAccepted || !feeAcknowledged) {
        errors.consent = 'All three declarations must be accepted before submitting.';
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((s) => Math.min(STEPS.length, s + 1));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(7)) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload: Phase1ApplicationPayload = {
        ...form,
        developmentAndInvestment: {
          ...form.developmentAndInvestment,
          capitalNeededUsd: Number(form.developmentAndInvestment.capitalNeededUsd) || 0,
        },
        consent: {
          accurateInformationDeclared: true,
          privacyPolicyAccepted: true,
          bootcampFeeAcknowledged: true,
        },
      };

      const res = await submitPhase1Application(payload);
      setSubmittedResult(res.data);
    } catch (err) {
      setSubmitError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit application right now. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setAccurateDeclared(false);
    setPrivacyAccepted(false);
    setFeeAcknowledged(false);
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
        <h3 className="font-display text-2xl font-bold text-fg">Phase 1 Application Submitted</h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
          Your application for <strong className="text-fg">{form.businessInfo.enterpriseName}</strong>{' '}
          has been received. Save your reference number:{' '}
          <strong className="text-fg">{submittedResult.referenceNumber}</strong>.
        </p>
        <div className="mt-6">
          <Button type="button" variant="outline" onClick={handleReset}>
            Submit Another Application
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 border-y border-hairline py-8">
      <div className="flex flex-wrap gap-2 pb-6">
        {STEPS.map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={() => {
              if (item.step < activeStep || validateStep(activeStep)) {
                setActiveStep(item.step);
              }
            }}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeStep === item.step
                ? 'bg-primary text-primary-fg'
                : 'border border-border bg-surface text-muted hover:text-fg'
            }`}
          >
            Step {item.step}: {item.title}
          </button>
        ))}
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-primary">
        Step {activeStep} of {STEPS.length}
      </p>
      <h3 className="mt-1 font-display text-xl font-bold text-fg">
        {STEPS[activeStep - 1].title}
      </h3>

      <div className="mt-6 space-y-4">
        {activeStep === 1 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-fg">Full Name *</label>
                <input
                  type="text"
                  value={form.personalInfo.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, fullName: e.target.value } }))
                  }
                  placeholder="e.g. Amina Bello"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.fullName && <p className="mt-1 text-xs text-error">{stepErrors.fullName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Role / Title *</label>
                <input
                  type="text"
                  value={form.personalInfo.roleTitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, roleTitle: e.target.value } }))
                  }
                  placeholder="e.g. Founder & Managing Director"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.roleTitle && <p className="mt-1 text-xs text-error">{stepErrors.roleTitle}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-fg">Email Address *</label>
                <input
                  type="email"
                  value={form.personalInfo.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, email: e.target.value } }))
                  }
                  placeholder="amina@enterprise.com"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.email && <p className="mt-1 text-xs text-error">{stepErrors.email}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  value={form.personalInfo.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, personalInfo: { ...p.personalInfo, phone: e.target.value } }))
                  }
                  placeholder="+234 800 000 0000"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.phone && <p className="mt-1 text-xs text-error">{stepErrors.phone}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Country of Residence *</label>
                <input
                  type="text"
                  value={form.personalInfo.countryOfResidence}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      personalInfo: { ...p.personalInfo, countryOfResidence: e.target.value },
                    }))
                  }
                  placeholder="e.g. Nigeria"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.countryOfResidence && (
                  <p className="mt-1 text-xs text-error">{stepErrors.countryOfResidence}</p>
                )}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-fg">
                Inclusive Leadership Flags (Optional)
              </span>
              <div className="mt-2 flex flex-wrap gap-3">
                {INCLUSIVE_GROUPS.map((flag) => (
                  <label key={flag} className="inline-flex items-center gap-2 text-xs text-fg">
                    <input
                      type="checkbox"
                      checked={form.personalInfo.inclusiveGroupFlags.includes(flag)}
                      onChange={() =>
                        setForm((p) => ({
                          ...p,
                          personalInfo: {
                            ...p.personalInfo,
                            inclusiveGroupFlags: toggleArrayItem(p.personalInfo.inclusiveGroupFlags, flag),
                          },
                        }))
                      }
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {activeStep === 2 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-fg">Enterprise Name *</label>
                <input
                  type="text"
                  value={form.businessInfo.enterpriseName}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, enterpriseName: e.target.value },
                    }))
                  }
                  placeholder="e.g. Sahel Grains & Milling Ltd"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.enterpriseName && (
                  <p className="mt-1 text-xs text-error">{stepErrors.enterpriseName}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Country of Operation *</label>
                <input
                  type="text"
                  value={form.businessInfo.countryOfOperation}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, countryOfOperation: e.target.value },
                    }))
                  }
                  placeholder="e.g. Nigeria"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.countryOfOperation && (
                  <p className="mt-1 text-xs text-error">{stepErrors.countryOfOperation}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-fg">Years in Operation *</label>
                <input
                  type="number"
                  min={0}
                  value={form.businessInfo.yearsInOperation}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, yearsInOperation: Number(e.target.value) },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.yearsInOperation && (
                  <p className="mt-1 text-xs text-error">{stepErrors.yearsInOperation}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">
                  Registration Number (Optional)
                </label>
                <input
                  type="text"
                  value={form.businessInfo.registrationNumber}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, registrationNumber: e.target.value },
                    }))
                  }
                  placeholder="e.g. RC-1234567"
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Website / Social (Optional)</label>
                <input
                  type="text"
                  value={form.businessInfo.websiteOrSocial}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      businessInfo: { ...p.businessInfo, websiteOrSocial: e.target.value },
                    }))
                  }
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-fg">
              <input
                type="checkbox"
                checked={form.businessInfo.isLegallyRegistered}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    businessInfo: { ...p.businessInfo, isLegallyRegistered: e.target.checked },
                  }))
                }
              />
              <span>Enterprise is legally registered</span>
            </label>
          </>
        )}

        {activeStep === 3 && (
          <>
            <div>
              <label className="block text-xs font-semibold text-fg">
                Primary Agricultural Value Chain *
              </label>
              <select
                value={form.valueChain.primaryValueChain}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    valueChain: { ...p.valueChain, primaryValueChain: e.target.value },
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
              >
                {VALUE_CHAINS.map((vc) => (
                  <option key={vc.id} value={vc.title}>
                    {vc.title}
                  </option>
                ))}
              </select>
              {stepErrors.primaryValueChain && (
                <p className="mt-1 text-xs text-error">{stepErrors.primaryValueChain}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold text-fg">
                Secondary Ecosystem Activities (Optional)
              </span>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {VALUE_CHAINS.map((vc) => (
                  <label key={vc.id} className="inline-flex items-center gap-2 text-xs text-fg">
                    <input
                      type="checkbox"
                      checked={form.valueChain.secondaryValueChains.includes(vc.title)}
                      onChange={() =>
                        setForm((p) => ({
                          ...p,
                          valueChain: {
                            ...p.valueChain,
                            secondaryValueChains: toggleArrayItem(p.valueChain.secondaryValueChains, vc.title),
                          },
                        }))
                      }
                    />
                    <span>{vc.title}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {activeStep === 4 && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-fg">Business Stage *</label>
                <select
                  value={form.developmentAndInvestment.businessStage}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      developmentAndInvestment: {
                        ...p.developmentAndInvestment,
                        businessStage: e.target.value,
                      },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                >
                  {BUSINESS_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Annual Revenue Band *</label>
                <select
                  value={form.developmentAndInvestment.annualRevenueBand}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      developmentAndInvestment: {
                        ...p.developmentAndInvestment,
                        annualRevenueBand: e.target.value,
                      },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                >
                  {REVENUE_BANDS.map((band) => (
                    <option key={band} value={band}>
                      {band}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Capital Needed (USD)</label>
                <input
                  type="number"
                  min={0}
                  value={form.developmentAndInvestment.capitalNeededUsd ?? 0}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      developmentAndInvestment: {
                        ...p.developmentAndInvestment,
                        capitalNeededUsd: Number(e.target.value),
                      },
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-fg">Scalability Summary *</label>
                <textarea
                  rows={3}
                  value={form.developmentAndInvestment.scalabilitySummary}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      developmentAndInvestment: {
                        ...p.developmentAndInvestment,
                        scalabilitySummary: e.target.value,
                      },
                    }))
                  }
                  placeholder="Describe how your enterprise plans to scale operations..."
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.scalabilitySummary && (
                  <p className="mt-1 text-xs text-error">{stepErrors.scalabilitySummary}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-fg">Market Potential Summary *</label>
                <textarea
                  rows={3}
                  value={form.developmentAndInvestment.marketPotentialSummary}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      developmentAndInvestment: {
                        ...p.developmentAndInvestment,
                        marketPotentialSummary: e.target.value,
                      },
                    }))
                  }
                  placeholder="Describe target buyers, regional demand, or export potential..."
                  className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
                />
                {stepErrors.marketPotentialSummary && (
                  <p className="mt-1 text-xs text-error">{stepErrors.marketPotentialSummary}</p>
                )}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-fg">Readiness Support Needs</span>
              <div className="mt-2 flex flex-wrap gap-3">
                {READINESS_NEEDS.map((need) => (
                  <label key={need} className="inline-flex items-center gap-2 text-xs text-fg">
                    <input
                      type="checkbox"
                      checked={form.developmentAndInvestment.readinessNeeds.includes(need)}
                      onChange={() =>
                        setForm((p) => ({
                          ...p,
                          developmentAndInvestment: {
                            ...p.developmentAndInvestment,
                            readinessNeeds: toggleArrayItem(p.developmentAndInvestment.readinessNeeds, need),
                          },
                        }))
                      }
                    />
                    <span>{need}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {activeStep === 5 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-fg">
                Women, Youth, PWD &amp; Retiree Impact *
              </label>
              <textarea
                rows={4}
                value={form.socialAndEnvironmentalImpact.womenYouthPwdRetireeImpact}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialAndEnvironmentalImpact: {
                      ...p.socialAndEnvironmentalImpact,
                      womenYouthPwdRetireeImpact: e.target.value,
                    },
                  }))
                }
                placeholder="Describe employment, supplier, or community inclusion..."
                className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
              />
              {stepErrors.womenYouthPwdRetireeImpact && (
                <p className="mt-1 text-xs text-error">{stepErrors.womenYouthPwdRetireeImpact}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-fg">
                Environmental Sustainability Practices *
              </label>
              <textarea
                rows={4}
                value={form.socialAndEnvironmentalImpact.environmentalSustainability}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialAndEnvironmentalImpact: {
                      ...p.socialAndEnvironmentalImpact,
                      environmentalSustainability: e.target.value,
                    },
                  }))
                }
                placeholder="Describe climate-smart, waste-reduction, or renewable practices..."
                className="mt-1.5 w-full rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
              />
              {stepErrors.environmentalSustainability && (
                <p className="mt-1 text-xs text-error">{stepErrors.environmentalSustainability}</p>
              )}
            </div>
          </div>
        )}

        {activeStep === 6 && (
          <div className="space-y-4">
            <p className="text-xs text-muted">
              Optional: List supporting document filenames or references you plan to provide (e.g.
              pitch deck, CAC registration, financial summary).
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={newDocType}
                onChange={(e) => setNewDocType(e.target.value as ApplicationDocumentType)}
                className="rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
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
                placeholder="e.g. GreenHarvest-Pitch-Deck.pdf"
                className="rounded-lg border border-border bg-input-bg px-3.5 py-2.5 text-sm text-fg"
              />
              <Button type="button" variant="outline" onClick={handleAddDocument}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Document
              </Button>
            </div>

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
          </div>
        )}

        {activeStep === 7 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-surface p-4 text-xs text-muted space-y-1.5">
              <p>
                <strong className="text-fg">Applicant:</strong> {form.personalInfo.fullName} (
                {form.personalInfo.email})
              </p>
              <p>
                <strong className="text-fg">Enterprise:</strong> {form.businessInfo.enterpriseName} —{' '}
                {form.businessInfo.countryOfOperation}
              </p>
              <p>
                <strong className="text-fg">Primary Value Chain:</strong>{' '}
                {form.valueChain.primaryValueChain}
              </p>
              <p>
                <strong className="text-fg">Stage &amp; Revenue:</strong>{' '}
                {form.developmentAndInvestment.businessStage} ({form.developmentAndInvestment.annualRevenueBand})
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-fg">
              <label className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={accurateDeclared}
                  onChange={(e) => setAccurateDeclared(e.target.checked)}
                  className="mt-0.5"
                />
                <span>I declare that all information provided in this application is accurate.</span>
              </label>
              <label className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I accept the AAIRI data protection and privacy policy for application review.
                </span>
              </label>
              <label className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={feeAcknowledged}
                  onChange={(e) => setFeeAcknowledged(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I acknowledge that bootcamp fee requirements (TBA) apply upon formal cohort
                  selection.
                </span>
              </label>
              {stepErrors.consent && <p className="text-xs text-error">{stepErrors.consent}</p>}
            </div>
          </div>
        )}
      </div>

      {submitError && (
        <p className="mt-4 rounded-lg border border-error/40 bg-error/10 p-3 text-xs text-error">
          {submitError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={activeStep === 1 || isSubmitting}
            onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
          >
            Previous
          </Button>
          {activeStep < STEPS.length ? (
            <Button type="button" size="sm" onClick={handleNext}>
              Next Step
            </Button>
          ) : (
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                'Submit Phase 1 Application'
              )}
            </Button>
          )}
        </div>

        <Button to="/contact?category=Agribusiness+application" variant="ghost" size="sm">
          Need help? Contact Secretariat
        </Button>
      </div>
    </form>
  );
}
