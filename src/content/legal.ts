import { SITE_CONFIG } from '@/config/site';

export type LegalDocId = 'privacy' | 'terms' | 'refunds';

export type LegalSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type LegalDocument = {
  id: LegalDocId;
  path: string;
  title: string;
  eyebrow: string;
  description: string;
  updated: string;
  sections: LegalSection[];
};

const DPO_EMAIL = 'ibeere@aairi.africa';
const ACL_EMAIL = 'adesewaconcept@gmail.com';
const DPO_PHONE = '+234 913 078 3287';
const OFFICIAL_ADDRESS = SITE_CONFIG.contact.address;

export const LEGAL_DOCS: Record<LegalDocId, LegalDocument> = {
  privacy: {
    id: 'privacy',
    path: '/privacy',
    title: 'Privacy Policy',
    eyebrow: 'Nigeria Data Protection Act 2023',
    description:
      'How Adesewa Concept Ltd collects, uses, shares and protects personal data for AAIRI, including payment processing and data-subject rights.',
    updated: '17 December 2026',
    sections: [
      {
        heading: '1. Who we are (data controller)',
        paragraphs: [
          'This Privacy Policy is issued by Adesewa Concept Ltd (“ACL”, “we”, “our”, or “us”), a company registered in the Federal Republic of Nigeria and initiator of the African Agribusiness Investment-Readiness & Recognition Initiative (AAIRI).',
          'ACL is the data controller for personal data processed through www.aairi.africa, related programme forms, the administration dashboard, and payment of programme invoices.',
          `Data Protection Officer (DPO): write to ${DPO_EMAIL} or ${ACL_EMAIL}, or call ${DPO_PHONE}. Official address: ${OFFICIAL_ADDRESS}.`,
        ],
      },
      {
        heading: '2. Scope and lawful bases (NDPA 2023)',
        paragraphs: [
          'We process personal data only where a lawful basis under the Nigeria Data Protection Act, 2023 (NDPA) applies. Depending on the activity, that basis is:',
        ],
        bullets: [
          'Contract: to assess and administer an application, issue invoices, collect fees, grant programme access, and send transactional notices.',
          'Consent: optional analytics/marketing cookies, newsletters, and non-essential communications. You may withdraw consent at any time.',
          'Legitimate interests: website security, fraud prevention, programme quality, and limited operational analytics that do not override your rights.',
          'Legal obligation: tax, accounting, anti-fraud, and responses to lawful requests by Nigerian authorities.',
        ],
      },
      {
        heading: '3. Personal data we collect',
        paragraphs: [
          'We collect data that you submit, data created when you use the site, and data required to complete a payment:',
        ],
        bullets: [
          'Identity and contact: name, email, phone/WhatsApp, organisation, role, country.',
          'Application and enterprise profile: agribusiness details, programme selections, supporting documents you upload.',
          'Payment data: invoice number, amount, currency, payment method, transaction reference, and (for SWIFT) proof of transfer. Card numbers are not stored on ACL or AAIRI servers.',
          'Technical data: IP address (hashed where feasible), device/browser type, pages viewed, and cookie identifiers when you allow analytics.',
          'Communications: enquiries, replies, and support correspondence.',
        ],
      },
      {
        heading: '4. How we use personal data',
        paragraphs: [
          'We use personal data to operate AAIRI and related ACL programmes, including to:',
        ],
        bullets: [
          'Receive, review and communicate about applications, enquiries, sponsorship and investor interest.',
          'Create invoices, collect fees, verify payments, issue receipts, and handle refunds or chargebacks.',
          'Provide bootcamp, forum and awards access according to the paid plan.',
          'Meet accounting, audit and legal duties.',
          'Keep the websites secure and understand aggregate usage where you have consented to analytics cookies.',
        ],
      },
      {
        heading: '5. Payment gateway and other recipients',
        paragraphs: [
          'We do not sell personal data. We disclose data only to processors and partners who need it to deliver the service, under confidentiality and data-protection terms:',
        ],
        bullets: [
          'Flutterwave (Flutterwave Technology Solutions Limited and affiliated entities): hosted checkout, card/mobile-money collection, transaction verification and refunds. Card data is entered on Flutterwave’s PCI-DSS environment, not on aairi.africa.',
          'Banks used for SWIFT/international transfer, solely to reconcile your payment against an invoice.',
          'Hosting, database and email infrastructure providers that store application records and send transactional mail (for example secretariat notices from ibeere@aairi.africa).',
          'Professional advisers, auditors or regulators when required by law or to establish, exercise or defend legal claims.',
          'Programme partners only where you have asked us to make an introduction, or where sharing is necessary to deliver a session you registered for.',
        ],
      },
      {
        heading: '6. International transfers',
        paragraphs: [
          'Some processors (including payment and hosting providers) may store or access data outside Nigeria. Where that happens we take reasonable steps so that the transfer remains consistent with NDPA 2023, including contractual safeguards and use of reputable providers.',
        ],
      },
      {
        heading: '7. Retention',
        paragraphs: [
          'We keep application and programme records for the life of the relevant cohort plus a period needed for follow-up forums. Financial records, invoices and refund logs are retained for at least seven (7) years to meet Nigerian tax and accounting rules, unless a longer period is required by law. Cookie identifiers last only for the period described in the cookie banner, or until you withdraw consent.',
        ],
      },
      {
        heading: '8. Security',
        paragraphs: [
          'We use HTTPS, access-controlled administration, hashed secrets, and hosted card checkout so that card PAN/CVV never touch ACL servers. No method is perfectly secure; you should also protect your own email and devices.',
        ],
      },
      {
        heading: '9. Your rights under NDPA 2023',
        paragraphs: [
          'Subject to the Act and any lawful exceptions, you may request:',
        ],
        bullets: [
          'Access to personal data we hold about you.',
          'Rectification of inaccurate or incomplete data.',
          'Erasure, where the Act allows.',
          'Restriction of, or objection to, certain processing.',
          'Data portability of data you provided, in a commonly used format.',
          'Withdrawal of consent, without affecting processing that already occurred.',
          'Complaint to the Nigeria Data Protection Commission (NDPC) if you believe we have not handled your data lawfully.',
        ],
      },
      {
        heading: '10. How to exercise your rights',
        paragraphs: [
          `Email the DPO at ${DPO_EMAIL} (copy ${ACL_EMAIL}) from the address we have on file, stating the right you wish to exercise and enough information for us to locate your records (for example an application or invoice number). We will respond within the timeframes required by NDPA 2023. We may need to verify your identity before acting.`,
        ],
      },
      {
        heading: '11. Cookies',
        paragraphs: [
          'Strictly necessary cookies run the site (security, session, payment return). Analytics, functional and marketing cookies are used only if you accept them in the cookie banner. You can change this at any time via “Cookie settings” in the footer.',
        ],
      },
      {
        heading: '12. Children',
        paragraphs: [
          'AAIRI and ACL programme applications and payments are intended for adults (18+) acting for an enterprise or institution. We do not knowingly collect data from children.',
        ],
      },
      {
        heading: '13. Related policies',
        paragraphs: [
          'Payments, cancellations and refunds are described in the Refund & Cancellation Policy. Website use is also governed by the Terms of Use.',
        ],
      },
      {
        heading: '14. Changes',
        paragraphs: [
          'We may update this Policy. The “Last updated” date at the top of the page will change. Material changes will be highlighted on this page.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    path: '/terms',
    title: 'Terms of Use',
    eyebrow: 'Legal & programme terms',
    description: 'Conditions for using aairi.africa, submitting applications, and paying programme fees to Adesewa Concept Ltd.',
    updated: '17 December 2026',
    sections: [
      {
        heading: '1. Agreement',
        paragraphs: [
          `These Terms of Use govern access to www.aairi.africa and related AAIRI services operated by Adesewa Concept Ltd (ACL), official address ${OFFICIAL_ADDRESS}. By using the site, submitting a form, or paying an invoice you agree to these Terms, the Privacy Policy and the Refund & Cancellation Policy.`,
        ],
      },
      {
        heading: '2. Programme role',
        paragraphs: [
          'ACL initiates and administers AAIRI as an agribusiness investment-readiness and recognition programme. ACL does not guarantee loans, grants, investment, visas or awards. Financing and recognition decisions remain with independent capital providers, juries and partners.',
        ],
      },
      {
        heading: '3. Applications and fees',
        paragraphs: [
          'Published fee plans, invoices and checkout pages form part of the contract for the selected package. You must provide accurate information. Payment does not by itself constitute admission where a review step still applies; where a plan is marked as due on application, access is granted according to the plan description after payment is verified.',
        ],
      },
      {
        heading: '4. Payments',
        paragraphs: [
          'Online card and mobile-money payments are processed by Flutterwave on a hosted checkout. International bank transfer (SWIFT) is available where bank details are published. You must pay the invoice amount and currency stated. Chargebacks made in error may delay programme access until resolved.',
        ],
      },
      {
        heading: '5. Cancellation and refunds',
        paragraphs: [
          'Cancellations, no-shows, check-in windows and refund timelines are set out only in the Refund & Cancellation Policy at /refunds. That policy is a stand-alone document for payment-provider and applicant review.',
        ],
      },
      {
        heading: '6. Acceptable use',
        paragraphs: [
          'You must not misuse the site, attempt unauthorised access, upload unlawful content, or interfere with other applicants. We may suspend accounts that present security or fraud risk.',
        ],
      },
      {
        heading: '7. Intellectual property',
        paragraphs: [
          'Site content, branding and curriculum frameworks are owned by ACL or licensors. You may not copy them for commercial use without written permission.',
        ],
      },
      {
        heading: '8. Governing law',
        paragraphs: [
          `These Terms are governed by the laws of the Federal Republic of Nigeria. Contact ${DPO_EMAIL} or ${ACL_EMAIL} for notices.`,
        ],
      },
    ],
  },
  refunds: {
    id: 'refunds',
    path: '/refunds',
    title: 'Refund & Cancellation Policy',
    eyebrow: 'Stand-alone payment policy',
    description:
      'Check-in windows, cancellation deadlines, no-show rules and refund settlement timelines for AAIRI programme fees collected by Adesewa Concept Ltd.',
    updated: '17 December 2026',
    sections: [
      {
        heading: '1. Purpose of this policy',
        paragraphs: [
          `This is the dedicated Refund & Cancellation Policy for fees paid to Adesewa Concept Ltd (ACL), official address ${OFFICIAL_ADDRESS}, for the African Agribusiness Investment-Readiness & Recognition Initiative (AAIRI), including application, bootcamp, forum and related invoices issued on www.aairi.africa. It applies to Flutterwave checkout and to verified international bank transfer.`,
        ],
      },
      {
        heading: '2. Programme access hours (check-in / check-out)',
        paragraphs: [
          'AAIRI is a programme and events offering, not lodging. Access windows are:',
        ],
        bullets: [
          'Online bootcamp and learning sessions: check-in (platform access) from 08:00 West Africa Time (WAT) on each published session day, until check-out at 20:00 WAT the same day, unless the cohort timetable states a different window.',
          'In-person or hybrid forums (including Botswana and Canada/Toronto follow-up forums): registration check-in 07:30–09:30 local time on each published forum day, unless your invitation or ticket states otherwise. Check-out is at the close of the published daily agenda.',
          'Customer support for billing and access: Monday–Friday 09:00–17:00 WAT, excluding Nigerian public holidays, via ibeere@aairi.africa.',
        ],
      },
      {
        heading: '3. How to cancel',
        paragraphs: [
          'Send a written cancellation to ibeere@aairi.africa with your invoice number, payment reference, full name and enterprise name. The time we receive that email (WAT) is the cancellation time used below.',
        ],
      },
      {
        heading: '4. Cancellation deadlines and refund amounts',
        paragraphs: [
          'Refunds are calculated on the invoice amount actually received by ACL, after any confirmed payment-processor or bank fees that cannot be recovered:',
        ],
        bullets: [
          'More than 14 days before the published start of the paid activity (bootcamp cohort start or forum day one): 80% refund.',
          '7 to 14 days before the published start: 50% refund.',
          'Fewer than 7 days before the published start, or after the activity has started: no refund, except where ACL cancels the activity, never granted access, or Nigerian law requires otherwise.',
          'Duplicate or clearly erroneous payments: full refund of the duplicate amount after verification.',
        ],
      },
      {
        heading: '5. No-show charges',
        paragraphs: [
          'If you do not attend or do not access the paid activity, and you have not cancelled in writing at least 48 hours before the published check-in time, the booking is a no-show. The full fee is earned by ACL and is not refundable. A no-show does not create a credit for a later cohort unless ACL agrees in writing.',
        ],
      },
      {
        heading: '6. ACL-initiated changes',
        paragraphs: [
          'If ACL postpones or cancels a paid activity, you may choose a transfer to the next equivalent cohort or a full refund of the fee received for that activity. We will notify the email on your invoice.',
        ],
      },
      {
        heading: '7. Refund settlement timelines',
        paragraphs: [
          'Approved refunds are initiated within fourteen (14) business days after we confirm eligibility. Return to the original method then follows the processor or bank:',
        ],
        bullets: [
          'Flutterwave (card / mobile money): typically 5–10 business days after we instruct the refund, depending on the card scheme or mobile-money operator.',
          'SWIFT / international bank transfer: typically 7–15 business days after we release the funds, depending on correspondent banks.',
          'You will receive an email confirmation when the refund is instructed. Settlement on your statement may appear later than our instruction date.',
        ],
      },
      {
        heading: '8. Chargebacks',
        paragraphs: [
          'Please contact us before disputing a payment with your bank. Unjustified chargebacks may result in suspension of programme access until the payment is resolved.',
        ],
      },
      {
        heading: '9. Contact',
        paragraphs: [
          `Refund and cancellation requests: ${DPO_EMAIL}. Alternative: ${ACL_EMAIL}. Phone: ${DPO_PHONE}.`,
        ],
      },
    ],
  },
};
