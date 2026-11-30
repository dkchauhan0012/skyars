import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CAREER_CATEGORIES,
  CAREER_OPENINGS,
  SITE_META,
  type CareerCategory,
} from '../content/site';
import {
  buildCareerApplicationMailto,
  filterCareerOpenings,
  validateCareerApplication,
  type CareerApplicationField,
  type CareerApplicationInput,
} from '../utils/inquiryValidation';
import { Button } from '../components/site/Button';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import { RouteLink, useRouter } from '../router/Router';
import {
  REPLAY_VIEWPORT,
  REPLAY_VIEWPORT_ITEM,
  activeRailTransition,
  revealGroup,
  revealLine,
  revealSection,
} from '../motion/variants';

interface ApplicationSubmissionResult {
  message: string;
}

const WEB3FORMS_ACCESS_KEY = 'c8327219-8450-484e-b0e5-ca7aa7f9341f';

interface CareersProps {
  asPageHeader?: boolean;
}

export const Careers: React.FC<CareersProps> = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const { search } = useRouter();
  const HeadingTag = asPageHeader ? 'h1' : 'h2';
  const [selectedCategory, setSelectedCategory] = useState<CareerCategory>('All');
  const [formState, setFormState] = useState<CareerApplicationInput>({
    fullName: '',
    email: '',
    roleTitle: CAREER_OPENINGS[0].title,
    portfolioUrl: '',
    experienceNote: '',
  });
  const [honeypotWebsite, setHoneypotWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CareerApplicationField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<ApplicationSubmissionResult | null>(null);

  useEffect(() => {
    if (!search) return;
    const params = new URLSearchParams(search);
    const requestedTrack = params.get('track');
    if (!requestedTrack) return;
    const matchedOpening = CAREER_OPENINGS.find(
      (opening) => opening.id === requestedTrack || opening.title === requestedTrack
    );
    if (matchedOpening) {
      setFormState((prev) => ({ ...prev, roleTitle: matchedOpening.title }));
    }
  }, [search]);

  const formHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const fullNameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const roleTitleRef = useRef<HTMLSelectElement | null>(null);
  const portfolioUrlRef = useRef<HTMLInputElement | null>(null);
  const experienceNoteRef = useRef<HTMLTextAreaElement | null>(null);

  const focusCareerField = (field: CareerApplicationField) => {
    switch (field) {
      case 'fullName':
        fullNameRef.current?.focus();
        break;
      case 'email':
        emailRef.current?.focus();
        break;
      case 'roleTitle':
        roleTitleRef.current?.focus();
        break;
      case 'portfolioUrl':
        portfolioUrlRef.current?.focus();
        break;
      case 'experienceNote':
        experienceNoteRef.current?.focus();
        break;
    }
  };

  const filteredOpenings = useMemo(
    () => filterCareerOpenings(CAREER_OPENINGS, selectedCategory),
    [selectedCategory]
  );

  const handleSelectRoleForApplication = (roleTitle: string) => {
    setFormState((prev) => ({ ...prev, roleTitle }));
    setSubmissionResult(null);
    setSubmitError(null);
    formHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      fullNameRef.current?.focus();
    }, 150);
  };

  const handleFieldChange = (
    field: CareerApplicationField,
    value: string
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleApplicationSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const validation = validateCareerApplication(formState);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      if (validation.firstInvalidField) {
        focusCareerField(validation.firstInvalidField);
      }
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: 'New Career Application',
          ...formState,
          companyWebsite: honeypotWebsite,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        body?: { message?: string };
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setSubmitError(
          data.body?.message || data.message || data.error ||
            `Could not send the application right now. You can email it directly to ${SITE_META.email}.`
        );
        return;
      }

      setSubmissionResult({
        message: data.body?.message || data.message || 'Your application was sent successfully.',
      });
    } catch {
      setSubmitError(
        `Network error while sending application. Your entries are preserved below, or you can send them directly via ${SITE_META.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="careers" aria-labelledby="careers-heading" className="site-section bg-[var(--color-bg)]">
      <div className="site-container">
        <motion.div
          variants={revealGroup}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate={asPageHeader ? 'visible' : undefined}
          whileInView={asPageHeader ? undefined : 'visible'}
          viewport={asPageHeader ? undefined : REPLAY_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-10"
        >
          <div className="lg:col-span-7 space-y-3">
            <motion.div variants={revealSection} className="flex items-center gap-2.5">
              <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-aether-iris)]" />
              <p className="type-label">Careers &amp; Internships</p>
            </motion.div>
            <HeadingTag
              id="careers-heading"
              aria-label="Early-career engineering and practical internships in Bhavnagar."
              className={asPageHeader ? 'type-h1 text-[var(--color-text)]' : 'type-h2'}
            >
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span variants={revealLine} className="block">
                  Early-career engineering &amp;
                </motion.span>
              </span>
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span
                  variants={revealLine}
                  className="block text-[var(--color-aether-iris-bright)]"
                >
                  practical internships in Bhavnagar.
                </motion.span>
              </span>
            </HeadingTag>
          </div>

          <motion.p variants={revealSection} className="lg:col-span-5 type-body">
            These ongoing early-career and internship application tracks invite students and
            developers who enjoy building real web, mobile, IoT, and automation projects in
            Bhavnagar. Select a track below to review focus areas or submit an application for
            review as project cohort capacity opens.
          </motion.p>
        </motion.div>

        {/* Segmented Text Filter Bar with Shared-Layout Flightline Active Rail */}
        <div
          role="group"
          aria-label="Filter career tracks by discipline"
          className="flex flex-wrap gap-6 border-b border-[var(--color-border)] mb-10"
        >
          {CAREER_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={`relative pb-3 font-display text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'text-[var(--color-text)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                {category}
                {isSelected && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'careers-filter-rail'}
                    transition={activeRailTransition}
                    aria-hidden="true"
                    className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--color-aether-iris)] to-[var(--color-accent)] [clip-path:polygon(0_0,100%_0,calc(100%-4px)_100%,0_100%)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Open Editorial Track Listings */}
          <ul
            className="lg:col-span-7 divide-y divide-[var(--color-border)] border-b border-[var(--color-border)]"
            aria-label="Open engineering and internship tracks"
          >
            {filteredOpenings.map((opening) => {
              const isSelectedTrack = formState.roleTitle === opening.title;
              return (
                <motion.li
                  key={opening.id}
                  layout={prefersReducedMotion ? false : 'position'}
                  variants={revealSection}
                  initial={prefersReducedMotion ? false : 'hidden'}
                  whileInView="visible"
                  viewport={REPLAY_VIEWPORT_ITEM}
                  className="group py-7 first:pt-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-display text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]">
                      {opening.category} &middot; {opening.engagement}
                    </span>
                    <span className="text-xs text-[var(--color-muted)]">{opening.location}</span>
                  </div>

                  <h2 className="type-h3 text-[var(--color-text)] mb-2 group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150">
                    {opening.title}
                  </h2>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed mb-5">
                    {opening.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <ul
                      className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--color-text)]/90"
                      aria-label="Core technical focus areas"
                    >
                      {opening.focusAreas.map((area) => (
                        <li key={area} className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-1 w-2 bg-[var(--color-aether-iris)]"
                          />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      type="button"
                      variant={isSelectedTrack ? 'primary' : 'secondary'}
                      onClick={() => handleSelectRoleForApplication(opening.title)}
                      className="px-4 py-2 text-xs whitespace-nowrap shrink-0"
                    >
                      {isSelectedTrack ? 'Selected for application' : 'Apply for this track'}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.li>
              );
            })}
          </ul>

          {/* Truthful Single-Surface Application Form */}
          <div className="lg:col-span-5 border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 md:p-8">
            <h2
              ref={formHeadingRef}
              tabIndex={-1}
              className="type-h3 text-[var(--color-text)] mb-2"
            >
              Submit an internship or career inquiry
            </h2>
            <p className="text-xs text-[var(--color-muted)] mb-6 leading-relaxed">
              Complete the fields below to send your application to Skyars for review. We will
              respond via <strong className="text-[var(--color-text)]">{SITE_META.email}</strong>.
            </p>

            {submissionResult ? (
              <div
                role="status"
                aria-live="polite"
                className="space-y-4 border-t border-[var(--color-border)] pt-6"
              >
                <p className="font-display text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]">
                  Application Forwarded
                </p>
                <p className="text-sm text-[var(--color-text)] leading-relaxed">
                  {submissionResult.message}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setSubmissionResult(null)}
                  >
                    Submit another application
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplicationSubmit} noValidate className="space-y-4">
                {/* Anti-spam honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="career-companyWebsite">Personal website (leave blank)</label>
                  <input
                    id="career-companyWebsite"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypotWebsite}
                    onChange={(e) => setHoneypotWebsite(e.target.value)}
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="border border-[var(--color-error)] bg-[var(--color-error-bg)] p-3.5 text-xs text-[var(--color-error)] space-y-2"
                  >
                    <p>{submitError}</p>
                    <a
                      href={buildCareerApplicationMailto(formState)}
                      className="inline-flex items-center gap-1.5 font-semibold underline text-[var(--color-text)]"
                    >
                      Open direct email to {SITE_META.email}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="career-fullName"
                    className="block text-xs font-medium text-[var(--color-text)] mb-1.5"
                  >
                    Full name <span className="text-[var(--color-accent-hover)]">*</span>
                  </label>
                  <input
                    ref={fullNameRef}
                    id="career-fullName"
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    value={formState.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={fieldErrors.fullName ? 'career-fullName-error' : undefined}
                    className="field-input"
                    placeholder="Your full name"
                  />
                  {fieldErrors.fullName && (
                    <p id="career-fullName-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="career-email"
                    className="block text-xs font-medium text-[var(--color-text)] mb-1.5"
                  >
                    Email address <span className="text-[var(--color-accent-hover)]">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id="career-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    value={formState.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'career-email-error' : undefined}
                    className="field-input"
                    placeholder="you@example.com"
                  />
                  {fieldErrors.email && (
                    <p id="career-email-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="career-roleTitle"
                    className="block text-xs font-medium text-[var(--color-text)] mb-1.5"
                  >
                    Selected track <span className="text-[var(--color-accent-hover)]">*</span>
                  </label>
                  <select
                    ref={roleTitleRef}
                    id="career-roleTitle"
                    name="roleTitle"
                    required
                    value={formState.roleTitle}
                    onChange={(e) => handleFieldChange('roleTitle', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.roleTitle)}
                    aria-describedby={fieldErrors.roleTitle ? 'career-roleTitle-error' : undefined}
                    className="field-input"
                  >
                    {CAREER_OPENINGS.map((opening) => (
                      <option key={opening.id} value={opening.title}>
                        {opening.title}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.roleTitle && (
                    <p id="career-roleTitle-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {fieldErrors.roleTitle}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="career-portfolioUrl"
                    className="block text-xs font-medium text-[var(--color-text)] mb-1.5"
                  >
                    GitHub, portfolio, or LinkedIn URL{' '}
                    <span className="text-[var(--color-accent-hover)]">*</span>
                  </label>
                  <input
                    ref={portfolioUrlRef}
                    id="career-portfolioUrl"
                    name="portfolioUrl"
                    type="url"
                    required
                    maxLength={300}
                    autoComplete="url"
                    value={formState.portfolioUrl}
                    onChange={(e) => handleFieldChange('portfolioUrl', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.portfolioUrl)}
                    aria-describedby={
                      fieldErrors.portfolioUrl ? 'career-portfolioUrl-error' : undefined
                    }
                    className="field-input"
                    placeholder="https://github.com/yourusername"
                  />
                  {fieldErrors.portfolioUrl && (
                    <p id="career-portfolioUrl-error" className="mt-1 text-xs text-[var(--color-error)]">
                      {fieldErrors.portfolioUrl}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="career-experienceNote"
                    className="block text-xs font-medium text-[var(--color-text)] mb-1.5"
                  >
                    Project or coursework summary{' '}
                    <span className="text-[var(--color-accent-hover)]">*</span>
                  </label>
                  <textarea
                    ref={experienceNoteRef}
                    id="career-experienceNote"
                    name="experienceNote"
                    rows={3}
                    required
                    minLength={20}
                    maxLength={2500}
                    value={formState.experienceNote}
                    onChange={(e) => handleFieldChange('experienceNote', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.experienceNote)}
                    aria-describedby={
                      fieldErrors.experienceNote ? 'career-experienceNote-error' : undefined
                    }
                    className="field-input"
                    placeholder="Briefly describe a software or hardware project you have built..."
                  />
                  {fieldErrors.experienceNote && (
                    <p
                      id="career-experienceNote-error"
                      className="mt-1 text-xs text-[var(--color-error)]"
                    >
                      {fieldErrors.experienceNote}
                    </p>
                  )}
                </div>

                <Button type="submit" variant="primary" disabled={submitting} className="w-full">
                  {submitting ? 'Sending application...' : 'Send Application'}
                </Button>

                <p className="text-[11px] text-[var(--color-muted)] leading-relaxed pt-1">
                  Your details are used solely to review your application and respond via{' '}
                  <span className="text-[var(--color-text)]">{SITE_META.email}</span>. Read our{' '}
                  <RouteLink
                    href="/privacy"
                    className="text-[var(--color-aether-iris-bright)] underline decoration-[var(--color-iris-border)] underline-offset-4 hover:text-[var(--color-text)]"
                  >
                    Privacy &amp; Data Handling
                  </RouteLink>{' '}
                  notice.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
