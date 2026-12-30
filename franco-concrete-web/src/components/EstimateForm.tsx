import { AlertCircle, CheckCircle2, Loader2, Phone } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { BUSINESS_INFO, PROJECT_TYPE_OPTIONS } from '../data/siteData';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xvkrlllz';

interface EstimateFormProps {
  defaultProjectType?: string;
  compact?: boolean;
  darkSurface?: boolean;
}

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  projectType: string;
  location: string;
  description: string;
  website: string; // honeypot (_gotcha)
}

interface SubmitSuccess {
  sentAt: string;
  message: string;
}

interface FormspreeErrorItem {
  field?: string;
  message?: string;
  code?: string;
}

interface FormspreeResponse {
  ok?: boolean;
  error?: string;
  errors?: FormspreeErrorItem[];
}

export function EstimateForm({
  defaultProjectType = 'Concrete Driveways',
  compact = false,
  darkSurface = false,
}: EstimateFormProps) {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    phone: '',
    email: '',
    projectType: defaultProjectType,
    location: 'Salina, KS 67401',
    description: '',
    website: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SubmitSuccess | null>(null);
  const inFlightRef = useRef(false);

  const updateField = (key: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (values.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (
      !/^[0-9+\-().\s]{7,25}$/.test(values.phone.trim()) ||
      values.phone.replace(/\D/g, '').length < 7
    ) {
      errors.phone = 'Please enter a valid phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!values.projectType) {
      errors.projectType = 'Please select the service required.';
    }
    if (values.location.trim().length < 2) {
      errors.location = 'Please provide the project city or address area.';
    }
    if (values.description.trim().length < 10) {
      errors.description = 'Please describe your concrete project (at least 10 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Prevent duplicate submissions while a request is already in flight.
    if (inFlightRef.current || submitting) {
      return;
    }

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please correct the highlighted fields before submitting.');
      return;
    }

    if (values.website.trim().length > 0) {
      setFormError(
        `Unable to submit your enquiry. Please call ${BUSINESS_INFO.phoneDisplay} directly.`
      );
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    setSuccess(null);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      let response: Response;
      try {
        response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fullName: values.fullName.trim(),
            phone: values.phone.trim(),
            email: values.email.trim(),
            serviceRequired: values.projectType,
            location: values.location.trim(),
            description: values.description.trim(),
            _subject: `New Estimate Request: ${values.projectType} — ${values.fullName.trim()}`,
            _gotcha: values.website,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      const payload = (await response.json().catch(() => null)) as FormspreeResponse | null;

      if (!response.ok || payload?.ok === false) {
        const mappedErrors: Record<string, string> = {};
        if (Array.isArray(payload?.errors)) {
          for (const err of payload.errors) {
            if (err.field && err.message) {
              const key = err.field === 'serviceRequired' ? 'projectType' : err.field;
              mappedErrors[key] = err.message;
            }
          }
        }
        if (Object.keys(mappedErrors).length > 0) {
          setFieldErrors(mappedErrors);
        }

        const firstMessage =
          payload?.error ||
          payload?.errors?.find((err) => err.message)?.message ||
          `We could not send your enquiry right now. Please try again or call ${BUSINESS_INFO.phoneDisplay} directly.`;

        setFormError(firstMessage);
        return;
      }

      setSuccess({
        sentAt: new Date().toISOString(),
        message:
          'Your enquiry has been sent to us. We will review your project details and follow up with you soon.',
      });

      setValues({
        fullName: '',
        phone: '',
        email: '',
        projectType: defaultProjectType,
        location: 'Salina, KS 67401',
        description: '',
        website: '',
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      setFormError(
        isTimeout
          ? `The request timed out before we received confirmation. Please try again or call ${BUSINESS_INFO.phoneDisplay} directly.`
          : `Network error while sending your enquiry. Please try again or call ${BUSINESS_INFO.phoneDisplay} directly.`
      );
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const labelClass = darkSurface
    ? 'block text-xs font-semibold uppercase tracking-wide text-[#E2E8F0] mb-2'
    : 'block text-xs font-semibold uppercase tracking-wide text-[#334155] mb-2';

  const inputClass = darkSurface
    ? 'w-full bg-[#0F3175] border border-[#CBD2DE]/30 px-4 py-3 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#93C5FD] focus:outline-none transition-colors'
    : 'w-full bg-white border border-[#C0C8D6] px-4 py-3 text-sm text-[#0B2559] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:outline-none transition-colors';

  const errorTextClass = darkSurface
    ? 'mt-1.5 text-xs text-[#FDE68A]'
    : 'mt-1.5 text-xs text-[#B91C1C]';

  if (success) {
    return (
      <div
        role="status"
        className={`p-6 sm:p-8 border ${
          darkSurface
            ? 'bg-[#0F3175] border-[#93C5FD]/50 text-white'
            : 'bg-white border-[#CBD2DE] text-[#0B2559]'
        }`}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className={`h-6 w-6 shrink-0 mt-0.5 ${darkSurface ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'}`}
          />
          <div>
            <h3 className="font-display text-2xl font-semibold uppercase tracking-wide">
              Enquiry Sent Successfully
            </h3>
            <p
              className={`mt-2 text-xs font-mono-tabular ${darkSurface ? 'text-[#CBD5E1]' : 'text-[#475569]'}`}
            >
              Sent {new Date(success.sentAt).toLocaleString()}
            </p>
            <p
              className={`mt-4 text-sm leading-relaxed ${darkSurface ? 'text-[#E2E8F0]' : 'text-[#334155]'}`}
            >
              {success.message}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex h-11 items-center justify-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold px-5 transition-colors"
              >
                <Phone className="h-4 w-4" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setSuccess(null)}
              className={`mt-5 text-xs font-semibold underline underline-offset-4 cursor-pointer ${
                darkSurface ? 'text-[#CBD5E1] hover:text-white' : 'text-[#475569] hover:text-[#0B2559]'
              }`}
            >
              Submit another estimate request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      action={FORMSPREE_ENDPOINT}
      method="POST"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {/* Formspree anti-spam honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`gotcha-field-${compact ? 'home' : 'page'}`}>Leave blank</label>
        <input
          id={`gotcha-field-${compact ? 'home' : 'page'}`}
          name="_gotcha"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField('website', e.target.value)}
        />
      </div>

      {formError && (
        <div
          role="alert"
          className={`flex items-start gap-2.5 border p-4 text-sm ${
            darkSurface
              ? 'border-[#FDE68A]/60 bg-[#1E293B] text-[#FDE68A]'
              : 'border-[#1D4ED8]/40 bg-[#EFF6FF] text-[#1E3A8A]'
          }`}
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`fc-name-${compact ? 'home' : 'page'}`} className={labelClass}>
            Full Name *
          </label>
          <input
            id={`fc-name-${compact ? 'home' : 'page'}`}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Your full name"
            aria-invalid={Boolean(fieldErrors.fullName)}
            value={values.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            className={inputClass}
          />
          {fieldErrors.fullName && <p className={errorTextClass}>{fieldErrors.fullName}</p>}
        </div>

        <div>
          <label htmlFor={`fc-phone-${compact ? 'home' : 'page'}`} className={labelClass}>
            Phone Number *
          </label>
          <input
            id={`fc-phone-${compact ? 'home' : 'page'}`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder="(913) 555-0100"
            aria-invalid={Boolean(fieldErrors.phone)}
            value={values.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            className={inputClass}
          />
          {fieldErrors.phone && <p className={errorTextClass}>{fieldErrors.phone}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`fc-email-${compact ? 'home' : 'page'}`} className={labelClass}>
            Email Address *
          </label>
          <input
            id={`fc-email-${compact ? 'home' : 'page'}`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            value={values.email}
            onChange={(e) => updateField('email', e.target.value)}
            className={inputClass}
          />
          {fieldErrors.email && <p className={errorTextClass}>{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor={`fc-type-${compact ? 'home' : 'page'}`} className={labelClass}>
            Service Required *
          </label>
          <select
            id={`fc-type-${compact ? 'home' : 'page'}`}
            name="serviceRequired"
            required
            aria-invalid={Boolean(fieldErrors.projectType)}
            value={values.projectType}
            onChange={(e) => updateField('projectType', e.target.value)}
            className={inputClass}
          >
            {PROJECT_TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.projectType && <p className={errorTextClass}>{fieldErrors.projectType}</p>}
        </div>
      </div>

      <div>
        <label htmlFor={`fc-location-${compact ? 'home' : 'page'}`} className={labelClass}>
          Project Location *
        </label>
        <input
          id={`fc-location-${compact ? 'home' : 'page'}`}
          name="location"
          type="text"
          required
          placeholder="Salina, KS 67401 (or nearest cross street / town)"
          aria-invalid={Boolean(fieldErrors.location)}
          value={values.location}
          onChange={(e) => updateField('location', e.target.value)}
          className={inputClass}
        />
        {fieldErrors.location && <p className={errorTextClass}>{fieldErrors.location}</p>}
      </div>

      <div>
        <label htmlFor={`fc-desc-${compact ? 'home' : 'page'}`} className={labelClass}>
          Project Description *
        </label>
        <textarea
          id={`fc-desc-${compact ? 'home' : 'page'}`}
          name="description"
          rows={compact ? 4 : 5}
          required
          placeholder="Share approximate dimensions, whether existing concrete needs removal, site access notes, or your preferred timeline."
          aria-invalid={Boolean(fieldErrors.description)}
          value={values.description}
          onChange={(e) => updateField('description', e.target.value)}
          className={`${inputClass} resize-y`}
        />
        {fieldErrors.description && <p className={errorTextClass}>{fieldErrors.description}</p>}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-65 disabled:cursor-not-allowed text-white font-semibold text-sm px-7 transition-colors cursor-pointer whitespace-nowrap"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending Enquiry…</span>
            </>
          ) : (
            <span>Get a Free Estimate</span>
          )}
        </button>

        <p className={`text-xs leading-relaxed ${darkSurface ? 'text-[#CBD5E1]' : 'text-[#475569]'}`}>
          Submit your project enquiry directly through this form and our team will review your
          details and follow up. Need immediate help? Call{' '}
          <a href={BUSINESS_INFO.phoneHref} className="underline underline-offset-2 font-medium">
            {BUSINESS_INFO.phoneDisplay}
          </a>
          .
        </p>
      </div>
    </form>
  );
}
