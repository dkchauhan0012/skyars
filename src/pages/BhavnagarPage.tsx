import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BHAVNAGAR_FAQS, PROCESS_STEPS, SERVICES, SITE_META } from '../content/site';
import { Button } from '../components/site/Button';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import { RouteLink } from '../router/Router';

const BHAVNAGAR_INDUSTRIES = [
  {
    title: 'Port, logistics, and transport operators',
    body: 'Dispatch tracking, trip records, billing dashboards, and driver or consignment mobile apps for teams moving goods through Bhavnagar and nearby ports.',
  },
  {
    title: 'Ship recycling and heavy engineering units',
    body: 'Production logs, safety checklists, material tracking, and sensor telemetry that replace paper registers with searchable records.',
  },
  {
    title: 'Diamond, jewellery, and trading businesses',
    body: 'Inventory records, order tracking, grading notes, and simple reports that work on a phone as well as on a desk computer.',
  },
  {
    title: 'Schools, colleges, and coaching institutes',
    body: 'Admission forms, attendance, fee reminders, and parent communication portals for institutes across Bhavnagar.',
  },
  {
    title: 'Founders and small businesses',
    body: 'Focused MVPs, business websites, and back-office automation for teams that want to test an idea before a larger investment.',
  },
] as const;

const BHAVNAGAR_REASONS = [
  {
    code: '01',
    title: 'A local team you can meet',
    body: 'Our engineers sit in Bhavnagar. You can discuss your project in person or on a call, in English, Hindi, or Gujarati, and speak directly with the people building your system.',
  },
  {
    code: '02',
    title: 'Software, server, and hardware in one place',
    body: 'Web apps, mobile apps, backend APIs, and embedded IoT firmware are built by one team, so the parts fit together without finger-pointing between vendors.',
  },
  {
    code: '03',
    title: 'You own the code after launch',
    body: 'Every project ends with a clean code repository, setup notes, and a handover walkthrough. No lock-in, no hidden dependency on us to keep your system running.',
  },
  {
    code: '04',
    title: 'Visible progress at every milestone',
    body: 'You see a working build on a staging link after each milestone and can give feedback before the next step starts.',
  },
] as const;

export const BhavnagarPage: React.FC = () => {
  return (
    <>
      <section aria-labelledby="bhavnagar-heading" className="site-section bg-[var(--color-bg)]">
        <div className="site-container space-y-14 md:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end border-b border-[var(--color-border)] pb-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-aether-iris)]" />
                <p className="type-label">Bhavnagar, Gujarat &middot; India</p>
              </div>
              <h1 id="bhavnagar-heading" className="type-h1 text-[var(--color-text)]">
                Software Company in{' '}
                <span className="text-[var(--color-aether-iris-bright)]">Bhavnagar, Gujarat</span>
              </h1>
              <p className="type-body-lg">
                Skyars is a software company based in Bhavnagar, Gujarat. We design, build, and
                hand over web applications, mobile apps, connected IoT systems, and AI-assisted
                workflow tools for businesses in Bhavnagar, across Saurashtra, and throughout
                India.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Button href="/contact" variant="primary" className="px-6 py-3.5">
                  Start a project
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/services" variant="secondary" className="px-5 py-3.5">
                  See all services
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 border border-[var(--color-border)] bg-[var(--color-field)]/70 p-6 sm:p-8 space-y-2">
              <p className="type-label">At a glance</p>
              <ul className="space-y-2 text-sm text-[var(--color-muted)] leading-relaxed">
                <li>
                  <span className="text-[var(--color-text)]">Based in:</span> {SITE_META.location}
                </li>
                <li>
                  <span className="text-[var(--color-text)]">We build:</span> web apps, mobile apps,
                  IoT systems, AI and workflow automation
                </li>
                <li>
                  <span className="text-[var(--color-text)]">We serve:</span> Bhavnagar, Saurashtra,
                  Gujarat, and remote clients across India
                </li>
                <li>
                  <span className="text-[var(--color-text)]">Contact:</span>{' '}
                  <a
                    href={`mailto:${SITE_META.email}`}
                    className="underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-text)]"
                  >
                    {SITE_META.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-3 max-w-3xl">
              <p className="type-label">What We Build</p>
              <h2 className="type-h2">Software that fits how your business runs.</h2>
              <p className="type-body">
                Most Bhavnagar businesses do not need a complicated platform. They need one reliable
                system that removes a daily bottleneck. We start there, then grow the system when
                the work demands it.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {SERVICES.map((service, idx) => (
                <article
                  key={service.id}
                  className="border border-[var(--color-border)] bg-[var(--color-field)]/65 p-6 sm:p-8 space-y-3"
                >
                  <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums">
                    {String(idx + 1).padStart(2, '0')} / {service.architectureLayer.split('/')[1]?.trim()}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[var(--color-text)]">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed">{service.summary}</p>
                  <RouteLink
                    href={`/services#${service.id}`}
                    className="inline-flex items-center gap-1 font-display text-sm font-medium text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)]"
                  >
                    <span>Inspect deliverables</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </RouteLink>
                </article>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="type-label">Who We Work With</p>
              <h2 className="type-h2">Industries and teams in and around Bhavnagar.</h2>
              <p className="type-body">
                From port-linked logistics to trading houses and institutes, we build practical
                tools for teams that run on registers, spreadsheets, and phone calls today.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {BHAVNAGAR_INDUSTRIES.map((item) => (
                <div
                  key={item.title}
                  className="border-l border-[var(--color-iris-border)] pl-4 py-1 space-y-1.5"
                >
                  <h3 className="font-display text-base font-semibold text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-3 max-w-3xl">
              <p className="type-label">Why Skyars</p>
              <h2 className="type-h2">Why businesses in Bhavnagar choose Skyars.</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {BHAVNAGAR_REASONS.map((item) => (
                <div
                  key={item.code}
                  className="border border-[var(--color-border)] bg-[var(--color-field)]/65 p-6 space-y-2"
                >
                  <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums block">
                    {item.code}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-3 max-w-3xl">
              <p className="type-label">How We Work</p>
              <h2 className="type-h2">A clear four-step process from first call to handover.</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed">{step.outcome}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-3 max-w-3xl">
              <p className="type-label">Common Questions</p>
              <h2 className="type-h2">Questions from Bhavnagar businesses.</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {BHAVNAGAR_FAQS.map((faq) => (
                <article
                  key={faq.id}
                  className="border border-[var(--color-border)] bg-[var(--color-field)]/65 p-6 sm:p-8 space-y-2"
                >
                  <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-[var(--color-muted)] leading-relaxed">{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-8 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="type-label">Talk to a Local Team</p>
              <h2 className="type-h3 sm:text-2xl text-[var(--color-text)]">
                Tell us what is slowing your business down. We will tell you what software can fix.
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
              <Button href="/about" variant="secondary" className="px-5 py-3.5">
                About Skyars
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
