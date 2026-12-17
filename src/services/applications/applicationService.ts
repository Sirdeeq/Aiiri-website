import { apiRequest } from '@/services/api/client';

export type ApplicationDocumentType =
  | 'business_photos'
  | 'founder_photo'
  | 'national_id'
  | 'business_registration'
  | 'pitch_deck'
  | 'company_profile'
  | 'financial_statements'
  | 'product_brochure'
  | 'website'
  | 'product_video'
  | 'supporting_document';

export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  documentType: ApplicationDocumentType;
}

export interface UploadUrlResult {
  uploadUrl: string;
  fileKey: string;
  expiresInSeconds: number;
}

export interface Phase1ApplicationPayload {
  personalInfo: {
    fullName: string;
    title: string;
    gender: string;
    age: string;
    country: string;
    region: string;
    email: string;
    phone: string;
    highestEducation: string;
    preferredLanguage: string;
    ownerStatus: string;
    ownerRoleOther: string;
    inclusiveOwnershipLeadership: string;
  };
  entrepreneurialStory: {
    aboutYourself: string;
    whyStarted: string;
    problemSolving: string;
    motivationWhenDifficult: string;
    challengeOvercome: string;
    biggestLesson: string;
  };
  businessInfo: {
    enterpriseName: string;
    location: string;
    yearStarted: string;
    registrationStatus: string;
    productsOrServices: string;
    customers: string[];
    customersOther: string;
    customerCountEstimate: string;
    generatingIncome: string;
    annualRevenueBand: string;
    annualRevenueAmount: string;
    revenueCurrency: string;
    preferredPaymentCurrency: string;
    revenuePreferNotToSay: boolean;
    seekingInvestment: string;
    investmentUses: string[];
    investmentUseOther: string;
  };
  businessHealth: {
    strengths: string[];
    strengthsOther: string;
    helpNeeded: string[];
    helpNeededOther: string;
  };
  vision: {
    fiveYearGoal: string;
    biggestObstacle: string;
    oneChallengeThisYear: string;
  };
  resourcesAndPartnerships: {
    resourcesHave: string[];
    resourcesHaveOther: string;
    resourcesNeed: string[];
    resourcesNeedOther: string;
    canContribute: string[];
    canContributeOther: string;
    interestedInCollaborating: string;
    partnerTypes: string[];
    partnerTypesOther: string;
  };
  climateAndCommunity: {
    improveLives: string;
    protectEnvironment: string;
    climateSmartPractices: string[];
    climateSmartOther: string;
  };
  growingAcrossAfrica: {
    soldOutsideCountry: string;
    exportCountries: string;
    wantToSellInOtherAfricanCountries: string;
  };
  readinessSelfAssessment: {
    exportReadiness: string;
    investmentReadiness: string;
    existingMaterials: string[];
  };
  commitment: {
    whyJoinBootcamp: string;
    hopeToAchieve: string;
    attendAllSessions: string;
    workWithAfricanEntrepreneurs: string;
    mentoringAndInvestorEngagement: string;
  };
  supportingDocumentsInfo: {
    requiredChecklist: string[];
    optionalChecklist: string[];
    websiteOrVideoLink: string;
  };
  supportingDocuments: {
    documentType: ApplicationDocumentType;
    fileKey: string;
    fileName: string;
  }[];
  consent: {
    accurateInformationDeclared: true;
    privacyPolicyAccepted: true;
    bootcampFeeAcknowledged: true;
    declarationFullName: string;
    declarationEmail: string;
    declarationWhatsapp: string;
    declarationSignature: string;
    declarationDate: string;
    consentFullName: string;
    consentEmail: string;
    consentWhatsapp: string;
    consentSignature: string;
    consentDate: string;
  };
  captchaToken?: string;
  selectedPlanSlug?: string;
}

export interface Phase1ApplicationResult {
  referenceNumber: string;
  status: 'received';
  submittedAt: string;
  planName?: string | null;
  checkoutPath?: string | null;
}

export interface ApplicationStatusResult {
  referenceNumber: string;
  status: 'received' | 'under_review' | 'shortlisted' | 'not_selected';
  updatedAt: string;
}

export async function requestApplicationUploadUrl(payload: UploadUrlRequest) {
  return apiRequest<UploadUrlResult, UploadUrlRequest>('/api/v1/applications/upload-url', {
    method: 'POST',
    body: payload,
  });
}

export async function submitPhase1Application(
  payload: Phase1ApplicationPayload,
  options: { idempotencyKey?: string } = {},
) {
  return apiRequest<Phase1ApplicationResult, Phase1ApplicationPayload>('/api/v1/applications', {
    method: 'POST',
    body: payload,
    headers: options.idempotencyKey ? { 'Idempotency-Key': options.idempotencyKey } : undefined,
  });
}

export async function getApplicationStatus(referenceNumber: string, email: string) {
  const params = new URLSearchParams({ email });
  return apiRequest<ApplicationStatusResult>(
    `/api/v1/applications/${encodeURIComponent(referenceNumber)}/status?${params.toString()}`,
  );
}
