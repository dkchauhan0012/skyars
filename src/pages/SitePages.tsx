import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CAREER_OPENINGS,
  ENGINEERING_PRINCIPLES,
  PROCESS_STEPS,
  SERVICES,
  SITE_META,
} from '../content/site';
import { Hero } from '../sections/Hero';
import { SignalInterlude } from '../sections/SignalInterlude';
import { Services } from '../sections/Services';
import { About } from '../sections/About';
import { Process } from '../sections/Process';
import { Careers } from '../sections/Careers';
import { Contact } from '../sections/Contact';
import { Button } from '../components/site/Button';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import { RouteLink } from '../router/Router';
import {
  REPLAY_VIEWPORT,
  REPLAY_VIEWPORT_ITEM,
  revealGroup,
  revealLine,
  revealSection,
  serviceListVariants,
} from '../motion/variants';

export const HomePage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <Hero />
      <SignalInterlude />

      {/* Home Capabilities Architecture Overview (concise 2x2 matrix guiding visitors to /services and /contact) */}
      <section
        aria-labelledby="home-capabilities-heading"
        className="site-section bg-[var(--color-bg)]"
      >
        <div className="site-container">
          <motion.div
            variants={revealGroup}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={REPLAY_VIEWPORT}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-16"
          >
            <div className="lg:col-span-7 space-y-3">
              <motion.div variants={revealSection} className="flex items-center gap-2.5">
                <FlightlineMark
                  variant="slash"
                  className="h-3.5 w-6 text-[var(--color-aether-iris)]"
                />
                <p className="type-label">Engineering Capabilities</p>
              </motion.div>
              <h2
                id="home-capabilities-heading"
                aria-label="Four core disciplines from client screen to physical edge."
                className="type-h2"
              >
                <span aria-hidden="true" className="block overflow-hidden pb-1">
                  <motion.span variants={revealLine} className="block">
                    Four core disciplines from
                  </motion.span>
                </span>
                <span aria-hidden="true" className="block overflow-hidden pb-1">
                  <motion.span
                    variants={revealLine}
                    className="block text-[var(--color-aether-iris-bright)]"
                  >
                    client screen to physical edge.
                  </motion.span>
                </span>
              </h2>
            </div>

            <motion.div
              variants={revealSection}
              className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4"
            >
              <p className="type-body">
                Every system is engineered end-to-end by our team in Bhavnagar—combining modern web
                and mobile interfaces with reliable APIs and embedded hardware.
              </p>
              <Button href="/services" variant="secondary" className="shrink-0">
                View full service specifications
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            variants={serviceListVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={REPLAY_VIEWPORT_ITEM}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          >
            {SERVICES.map((service, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              return (
                <motion.article
                  key={service.id}
                  variants={revealSection}
                  className="group relative flex flex-col justify-between border border-[var(--color-border)] hover:border-[var(--color-iris-border)] bg-[var(--color-field)]/65 p-6 sm:p-8 transition-colors duration-150"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums">
                        {indexLabel} &middot; {service.architectureLayer.split('/')[1]?.trim()}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-[1.5px] w-6 bg-[var(--color-iris-border)] transition-all duration-200 group-hover:w-10 group-hover:bg-[var(--color-aether-iris)]"
                      />
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150">
                      {service.title}
                    </h3>

                    <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                      {service.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--color-divider)] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-[var(--color-muted)]">
                      {service.technicalStack.slice(0, 3).join(' · ')}
                    </span>
                    <RouteLink
                      href={`/services#${service.id}`}
                      className="inline-flex items-center gap-1 font-display font-medium text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)] transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <span>Inspect deliverables</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </RouteLink>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Studio & Delivery Gateway Section (Direct pathways to /about, /about#process, /careers, and /contact) */}
      <section
        aria-labelledby="home-studio-gateway-heading"
        className="site-section bg-[var(--color-field)] border-t border-[var(--color-border)]"
      >
        <div className="site-container space-y-14 md:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <FlightlineMark
                  variant="slash"
                  className="h-3.5 w-6 text-[var(--color-aether-iris)]"
                />
                <p className="type-label">Engineering Culture &amp; Process</p>
              </div>
              <h2 id="home-studio-gateway-heading" className="type-h2">
                Direct engineering collaboration from{' '}
                <span className="text-[var(--color-aether-iris-bright)]">
                  Bhavnagar to production handover.
                </span>
              </h2>
              <p className="type-body">
                We work directly with founders and operational teams without layers of account
                management. Every engagement follows a four-stage delivery rhythm—from technical
                discovery and milestone builds to end-to-end validation and full repository
                handover.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Button href="/about" variant="secondary">
                  About Skyars &amp; Our Process
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/careers" variant="ghost">
                  Explore {CAREER_OPENINGS.length} open career tracks
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.stepNumber}
                  className="border-l border-[var(--color-iris-border)] pl-4 py-1 space-y-1.5"
                >
                  <span className="font-display text-xs font-semibold text-[var(--color-aether-iris-bright)] tabular-nums block">
                    {step.stepNumber}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[var(--color-text)]">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                    {step.outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Primary Conversion Banner */}
          <div className="border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 p-6 sm:p-8 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="type-label">Ready to Scope a Build?</p>
              <h2 className="type-h3 sm:text-2xl text-[var(--color-text)]">
                Share your software, IoT hardware, or workflow requirements with our engineering team.
              </h2>
              <p className="text-sm text-[var(--color-muted)]">
                Direct response from {SITE_META.location} &middot; {SITE_META.email}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Button href="/contact" variant="primary" className="px-6 py-3.5">
                Start a project inquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/services" variant="secondary" className="px-5 py-3.5">
                Compare capabilities
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const ServicesPage: React.FC = () => {
  return (
    <>
      <Services asPageHeader />
      <SignalInterlude />

      <section
        aria-labelledby="services-cta-heading"
        className="site-section bg-[var(--color-bg)] border-t border-[var(--color-border)]"
      >
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-8 md:p-10">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2.5">
                <FlightlineMark
                  variant="slash"
                  className="h-3.5 w-6 text-[var(--color-aether-iris)]"
                />
                <p className="type-label">Custom Architecture &amp; Scoping</p>
              </div>
              <h2 id="services-cta-heading" className="type-h2">
                Need a system that bridges multiple capabilities?
              </h2>
              <p className="type-body">
                Many of our engagements combine web dashboards, mobile field apps, and connected
                hardware telemetry. Review how we structure milestones or start a conversation with
                our engineers.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
              <Button href="/contact" variant="primary" className="px-6 py-3.5">
                Scope your project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/about#process" variant="secondary" className="px-5 py-3.5">
                Review delivery process
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <>
      <About asPageHeader />
      <Process />

      <section
        aria-labelledby="about-cta-heading"
        className="site-section bg-[var(--color-field)] border-t border-[var(--color-border)]"
      >
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-2">
              <p className="type-label">Work With Skyars</p>
              <h2 id="about-cta-heading" className="type-h2">
                Partner with our engineering team or join us in Bhavnagar.
              </h2>
              <p className="type-body">
                Whether you are scoping a new product build or looking for a hands-on engineering
                internship across web, IoT, or Python automation, we would love to hear from you.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
              <Button href="/contact" variant="primary" className="px-6 py-3.5">
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/careers" variant="secondary" className="px-5 py-3.5">
                View open career tracks ({ENGINEERING_PRINCIPLES.length + 1})
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const CareersPage: React.FC = () => {
  return <Careers asPageHeader />;
};

export const ContactPage: React.FC = () => {
  return <Contact asPageHeader />;
};

const PRIVACY_SECTIONS = [
  {
    code: '01',
    title: 'Information You Submit Voluntarily',
    body: 'When you use the Project Inquiry form on /contact, we collect your name, work email address, optional company or organization name, selected service area, engagement scope, target timeline, and project summary. When you use the Career & Internship form on /careers, we collect your full name, email address, selected engineering track, GitHub/portfolio/LinkedIn URL, and project or coursework summary.',
  },
  {
    code: '02',
    title: 'How Submissions Are Processed & Delivered',
    body: 'Form submissions are validated in your browser and by our Node.js server (/api/inquiries and /api/applications). When an external notification relay (CONTACT_WEBHOOK_URL) is configured in production, the server forwards your validated submission over HTTPS to the Skyars team. When no external webhook is configured, the server returns a pre-formatted mailto:info@skyars.com link so you can complete delivery directly through your own email client.',
  },
  {
    code: '03',
    title: 'Transient Server Memory & Rate-Limiting',
    body: 'To prevent accidental duplicate submissions and automated spam, the Express server maintains a short-lived, in-memory validation buffer (capped at 500 entries) and per-IP rate-limiting counters (resetting every 60 seconds). This in-memory runtime state is transient, is cleared whenever the server restarts or redeploys, and is not a persistent database.',
  },
  {
    code: '04',
    title: 'Cookies, Trackers & Third-Party Requests',
    body: 'Skyars does not run advertising networks, behavioral tracking pixels, third-party analytics scripts, or marketing cookies on skyars.com. Your browser makes standard web requests to load typography from Google Fonts (fonts.googleapis.com and fonts.gstatic.com).',
  },
  {
    code: '05',
    title: 'Inbox Retention & Data Requests',
    body: 'Inquiries and applications delivered to info@skyars.com or an owner-configured webhook are reviewed by the Skyars team in Bhavnagar, Gujarat for project scoping or candidate evaluation. Specific long-term archive retention schedules are governed by the studio owner’s email and operational records policy (Owner Confirmation Required for formal legal retention periods). You may request access, correction, or deletion of any message you have sent us by emailing info@skyars.com.',
  },
] as const;

export const PrivacyPage: React.FC = () => {
  return (
    <section
      id="privacy"
      aria-labelledby="privacy-heading"
      className="site-section bg-[var(--color-bg)]"
    >
      <div className="site-container space-y-12 md:space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end border-b border-[var(--color-border)] pb-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2.5">
              <FlightlineMark
                variant="slash"
                className="h-3.5 w-6 text-[var(--color-aether-iris)]"
              />
              <p className="type-label">Privacy &amp; Data Handling</p>
            </div>
            <h1 id="privacy-heading" className="type-h1 text-[var(--color-text)]">
              Transparent data handling for{' '}
              <span className="text-[var(--color-aether-iris-bright)]">{SITE_META.domain}</span>.
            </h1>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <p className="type-body">
              This page explains exactly what information is collected when you interact with Skyars,
              how project inquiries and career applications are transmitted, and how to contact us
              regarding your data.
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              Data Controller Contact:{' '}
              <a
                href={`mailto:${SITE_META.email}`}
                className="text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)]"
              >
                {SITE_META.email}
              </a>{' '}
              &middot; {SITE_META.location}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {PRIVACY_SECTIONS.map((item) => (
            <article
              key={item.code}
              className="border border-[var(--color-border)] bg-[var(--color-field)]/70 p-6 sm:p-8 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums">
                  {item.code} / DATA GOVERNANCE
                </span>
                <span aria-hidden="true" className="h-[1.5px] w-6 bg-[var(--color-iris-border)]" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[var(--color-text)]">
                {item.title}
              </h2>
              <p className="text-sm text-[var(--color-muted)] leading-relaxed">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="type-h3 text-[var(--color-text)]">
              Questions about privacy or data removal?
            </h2>
            <p className="text-sm text-[var(--color-muted)]">
              Email <span className="text-[var(--color-text)]">{SITE_META.email}</span> with the
              email address or reference ID from your inquiry and our team in {SITE_META.location}{' '}
              will assist you directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button href={`mailto:${SITE_META.email}?subject=Privacy%20Inquiry%20%E2%80%94%20Skyars`} variant="primary">
              Email {SITE_META.email}
            </Button>
            <Button href="/contact" variant="secondary">
              Return to Contact
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
