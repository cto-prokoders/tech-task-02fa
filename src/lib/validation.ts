import { ServiceRequestPayload } from '@/types/cms';

export type FieldErrors = Partial<Record<keyof ServiceRequestPayload, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INTERNATIONAL_PHONE_REGEX = /^\+[1-9]\d{6,14}$/;

export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const hasPlus = trimmed.startsWith('+');
  const digitsOnly = trimmed.replace(/[\s().-]/g, '');
  if (hasPlus) {
    return digitsOnly;
  }
  return digitsOnly;
}

export function isValidInternationalPhone(raw: string): boolean {
  const normalized = normalizePhoneNumber(raw);
  if (!normalized) return true;
  return INTERNATIONAL_PHONE_REGEX.test(normalized);
}

export function validateServiceRequestInput(
  input: Partial<ServiceRequestPayload>,
  validServiceSlugs: string[],
  validTimelines: string[],
  validBudgets: string[]
): { valid: boolean; errors: FieldErrors; sanitized?: ServiceRequestPayload } {
  const errors: FieldErrors = {};

  const fullName = typeof input.fullName === 'string' ? input.fullName.trim() : '';
  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Enter your full name (2 to 120 characters).';
  }

  const companyName = typeof input.companyName === 'string' ? input.companyName.trim() : '';
  if (companyName.length < 2 || companyName.length > 120) {
    errors.companyName = 'Enter your company name (2 to 120 characters).';
  }

  const businessEmail = typeof input.businessEmail === 'string' ? input.businessEmail.trim() : '';
  if (!businessEmail || !EMAIL_REGEX.test(businessEmail) || businessEmail.length > 200) {
    errors.businessEmail = 'Enter a valid business email address.';
  }

  const serviceSlug = typeof input.serviceSlug === 'string' ? input.serviceSlug.trim() : '';
  if (!serviceSlug || !validServiceSlugs.includes(serviceSlug)) {
    errors.serviceSlug = 'Select a published service from the catalog.';
  }

  const projectDetails =
    typeof input.projectDetails === 'string' ? input.projectDetails.trim() : '';
  if (projectDetails.length < 20 || projectDetails.length > 2000) {
    errors.projectDetails = 'Project details must be between 20 and 2,000 characters.';
  }

  const privacyConsent = input.privacyConsent === true;
  if (!privacyConsent) {
    errors.privacyConsent = 'You must accept the privacy consent statement to submit.';
  }

  const rawPhone = typeof input.phoneNumber === 'string' ? input.phoneNumber.trim() : '';
  let normalizedPhone: string | undefined;
  if (rawPhone) {
    normalizedPhone = normalizePhoneNumber(rawPhone);
    if (!INTERNATIONAL_PHONE_REGEX.test(normalizedPhone)) {
      errors.phoneNumber =
        'Use international E.164 format starting with + and country code (e.g., +44 20 7946 0958).';
    }
  }

  const rawTimeline =
    typeof input.preferredTimeline === 'string' ? input.preferredTimeline.trim() : '';
  let preferredTimeline: string | undefined;
  if (rawTimeline) {
    if (!validTimelines.includes(rawTimeline)) {
      errors.preferredTimeline = 'Select a valid timeline option.';
    } else {
      preferredTimeline = rawTimeline;
    }
  }

  const rawBudget =
    typeof input.estimatedBudget === 'string' ? input.estimatedBudget.trim() : '';
  let estimatedBudget: string | undefined;
  if (rawBudget) {
    if (!validBudgets.includes(rawBudget)) {
      errors.estimatedBudget = 'Select a valid budget range option.';
    } else {
      estimatedBudget = rawBudget;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      fullName,
      companyName,
      businessEmail,
      serviceSlug,
      projectDetails,
      privacyConsent: true,
      ...(normalizedPhone ? { phoneNumber: normalizedPhone } : {}),
      ...(preferredTimeline ? { preferredTimeline } : {}),
      ...(estimatedBudget ? { estimatedBudget } : {}),
    },
  };
}
