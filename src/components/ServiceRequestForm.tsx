'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { RequestPageCms, ServiceItem } from '@/types/cms';
import { FieldErrors, validateServiceRequestInput } from '@/lib/validation';

interface ServiceRequestFormProps {
  services: ServiceItem[];
  preselectedServiceSlug?: string;
  formConfig: RequestPageCms['formConfig'];
}

interface SubmissionReceipt {
  id: string;
  serviceSlug: string;
  serviceTitle: string;
  submittedAt: string;
  status: string;
}

export function ServiceRequestForm({
  services,
  preselectedServiceSlug,
  formConfig,
}: ServiceRequestFormProps) {
  const initialServiceSlug =
    preselectedServiceSlug && services.some((s) => s.slug === preselectedServiceSlug)
      ? preselectedServiceSlug
      : '';

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug);
  const [projectDetails, setProjectDetails] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [preferredTimeline, setPreferredTimeline] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const validSlugs = services.map((s) => s.slug);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const payload = {
      fullName,
      companyName,
      businessEmail,
      serviceSlug,
      projectDetails,
      privacyConsent,
      phoneNumber,
      preferredTimeline,
      estimatedBudget,
    };

    const clientCheck = validateServiceRequestInput(
      payload,
      validSlugs,
      formConfig.timelines,
      formConfig.budgetRanges
    );

    if (!clientCheck.valid) {
      setFieldErrors(clientCheck.errors);
      setSubmitError('Please review and correct the highlighted fields below.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/service-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientCheck.sanitized),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors as FieldErrors);
        }
        setSubmitError(
          data?.error || 'Unable to submit your service request. Please try again.'
        );
        return;
      }

      setReceipt(data as SubmissionReceipt);
    } catch {
      setSubmitError(
        'Network error while submitting your request. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName('');
    setCompanyName('');
    setBusinessEmail('');
    setServiceSlug(initialServiceSlug);
    setProjectDetails('');
    setPrivacyConsent(false);
    setPhoneNumber('');
    setPreferredTimeline('');
    setEstimatedBudget('');
    setFieldErrors({});
    setSubmitError(null);
    setReceipt(null);
  };

  if (receipt) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {formConfig.successHeading}
              </h2>
              <p className="mt-2 text-base text-slate-600 leading-relaxed max-w-2xl">
                {formConfig.successMessage}
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200 text-sm">
              <div>
                <dt className="text-slate-500">Reference ID</dt>
                <dd className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                  {receipt.id}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Selected Service</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {receipt.serviceTitle}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="mt-1 font-medium text-emerald-700">
                  Logged and queued
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px]"
              >
                Submit another request
              </button>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-800 hover:text-blue-900 min-h-[44px]"
              >
                Return to services catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const trimmedLength = projectDetails.trim().length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-8"
    >
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Required Fields */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Full name (Required) */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Full name <span className="text-red-700" aria-hidden="true">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) {
                  setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? 'fullName-error' : undefined}
              placeholder="Alex Morgan"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.fullName ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {fieldErrors.fullName && (
              <p id="fullName-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          {/* 2. Company name (Required) */}
          <div>
            <label
              htmlFor="companyName"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Company name <span className="text-red-700" aria-hidden="true">*</span>
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              required
              autoComplete="organization"
              value={companyName}
              onChange={(e) => {
                setCompanyName(e.target.value);
                if (fieldErrors.companyName) {
                  setFieldErrors((prev) => ({ ...prev, companyName: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.companyName)}
              aria-describedby={
                fieldErrors.companyName ? 'companyName-error' : undefined
              }
              placeholder="Northbridge Logistics Group"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.companyName ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {fieldErrors.companyName && (
              <p id="companyName-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.companyName}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 3. Business email (Required) */}
          <div>
            <label
              htmlFor="businessEmail"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Business email <span className="text-red-700" aria-hidden="true">*</span>
            </label>
            <input
              id="businessEmail"
              name="businessEmail"
              type="email"
              required
              autoComplete="email"
              value={businessEmail}
              onChange={(e) => {
                setBusinessEmail(e.target.value);
                if (fieldErrors.businessEmail) {
                  setFieldErrors((prev) => ({ ...prev, businessEmail: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.businessEmail)}
              aria-describedby={
                fieldErrors.businessEmail ? 'businessEmail-error' : undefined
              }
              placeholder="alex.morgan@northbridge.com"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.businessEmail ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {fieldErrors.businessEmail && (
              <p id="businessEmail-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.businessEmail}
              </p>
            )}
          </div>

          {/* 4. Service dropdown (Required, published services) */}
          <div>
            <label
              htmlFor="serviceSlug"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Service <span className="text-red-700" aria-hidden="true">*</span>
            </label>
            <select
              id="serviceSlug"
              name="serviceSlug"
              required
              value={serviceSlug}
              onChange={(e) => {
                setServiceSlug(e.target.value);
                if (fieldErrors.serviceSlug) {
                  setFieldErrors((prev) => ({ ...prev, serviceSlug: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.serviceSlug)}
              aria-describedby={
                fieldErrors.serviceSlug ? 'serviceSlug-error' : undefined
              }
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.serviceSlug ? 'border-red-500' : 'border-slate-300'
              }`}
            >
              <option value="">Select a published service</option>
              {services.map((service) => (
                <option key={service.id} value={service.slug}>
                  {service.title}
                </option>
              ))}
            </select>
            {fieldErrors.serviceSlug && (
              <p id="serviceSlug-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.serviceSlug}
              </p>
            )}
          </div>
        </div>

        {/* 5. Project details (Required, 20–2,000 characters) */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-2">
            <label
              htmlFor="projectDetails"
              className="block text-sm font-medium text-slate-900"
            >
              Project details <span className="text-red-700" aria-hidden="true">*</span>
            </label>
            <span
              className={`text-xs font-mono tabular-nums ${
                trimmedLength > 2000
                  ? 'text-red-700'
                  : trimmedLength >= 20
                  ? 'text-slate-600'
                  : 'text-slate-500'
              }`}
            >
              {trimmedLength} / 2,000
            </span>
          </div>
          <textarea
            id="projectDetails"
            name="projectDetails"
            required
            rows={5}
            minLength={20}
            maxLength={2000}
            value={projectDetails}
            onChange={(e) => {
              setProjectDetails(e.target.value);
              if (fieldErrors.projectDetails) {
                setFieldErrors((prev) => ({ ...prev, projectDetails: undefined }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.projectDetails)}
            aria-describedby={
              fieldErrors.projectDetails ? 'projectDetails-error' : 'projectDetails-hint'
            }
            placeholder="Describe your current service architecture, operational bottlenecks, target SLAs, and team structure (20–2,000 characters)."
            className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 ${
              fieldErrors.projectDetails ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {fieldErrors.projectDetails ? (
            <p id="projectDetails-error" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.projectDetails}
            </p>
          ) : (
            <p id="projectDetails-hint" className="mt-1.5 text-xs text-slate-500">
              Minimum 20 characters, maximum 2,000 characters.
            </p>
          )}
        </div>
      </div>

      {/* Optional Fields */}
      <div className="pt-6 border-t border-slate-200 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 7. Phone number (Optional, international format) */}
          <div>
            <label
              htmlFor="phoneNumber"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Phone number <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (fieldErrors.phoneNumber) {
                  setFieldErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.phoneNumber)}
              aria-describedby={
                fieldErrors.phoneNumber ? 'phoneNumber-error' : 'phoneNumber-hint'
              }
              placeholder="+44 20 7946 0958"
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.phoneNumber ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {fieldErrors.phoneNumber ? (
              <p id="phoneNumber-error" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.phoneNumber}
              </p>
            ) : (
              <p id="phoneNumber-hint" className="mt-1.5 text-xs text-slate-500">
                International format with country code (e.g. +1 415 555 0192).
              </p>
            )}
          </div>

          {/* 8. Preferred timeline (Optional) */}
          <div>
            <label
              htmlFor="preferredTimeline"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Preferred timeline{' '}
              <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <select
              id="preferredTimeline"
              name="preferredTimeline"
              value={preferredTimeline}
              onChange={(e) => {
                setPreferredTimeline(e.target.value);
                if (fieldErrors.preferredTimeline) {
                  setFieldErrors((prev) => ({ ...prev, preferredTimeline: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.preferredTimeline)}
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.preferredTimeline ? 'border-red-500' : 'border-slate-300'
              }`}
            >
              <option value="">No preference</option>
              {formConfig.timelines.map((timeline) => (
                <option key={timeline} value={timeline}>
                  {timeline}
                </option>
              ))}
            </select>
            {fieldErrors.preferredTimeline && (
              <p className="mt-1.5 text-xs text-red-700">
                {fieldErrors.preferredTimeline}
              </p>
            )}
          </div>

          {/* 9. Estimated budget range (Optional) */}
          <div>
            <label
              htmlFor="estimatedBudget"
              className="block text-sm font-medium text-slate-900 mb-2"
            >
              Estimated budget range{' '}
              <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </label>
            <select
              id="estimatedBudget"
              name="estimatedBudget"
              value={estimatedBudget}
              onChange={(e) => {
                setEstimatedBudget(e.target.value);
                if (fieldErrors.estimatedBudget) {
                  setFieldErrors((prev) => ({ ...prev, estimatedBudget: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.estimatedBudget)}
              className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 min-h-[44px] ${
                fieldErrors.estimatedBudget ? 'border-red-500' : 'border-slate-300'
              }`}
            >
              <option value="">Not specified</option>
              {formConfig.budgetRanges.map((budget) => (
                <option key={budget} value={budget}>
                  {budget}
                </option>
              ))}
            </select>
            {fieldErrors.estimatedBudget && (
              <p className="mt-1.5 text-xs text-red-700">
                {fieldErrors.estimatedBudget}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 6. Privacy consent checkbox (Required) + Submit */}
      <div className="pt-6 border-t border-slate-200 space-y-6">
        <div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id="privacyConsent"
              name="privacyConsent"
              type="checkbox"
              required
              checked={privacyConsent}
              onChange={(e) => {
                setPrivacyConsent(e.target.checked);
                if (fieldErrors.privacyConsent) {
                  setFieldErrors((prev) => ({ ...prev, privacyConsent: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.privacyConsent)}
              aria-describedby={
                fieldErrors.privacyConsent ? 'privacyConsent-error' : undefined
              }
              className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-800 focus:ring-blue-800"
            />
            <span className="text-sm text-slate-700 leading-relaxed">
              {formConfig.privacyConsentText}{' '}
              <span className="text-red-700" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          {fieldErrors.privacyConsent && (
            <p id="privacyConsent-error" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.privacyConsent}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs text-slate-500">
            Fields marked with <span className="text-red-700">*</span> are required.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 disabled:bg-blue-800/60 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          >
            {isSubmitting ? 'Submitting request...' : formConfig.submitLabel}
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </form>
  );
}
