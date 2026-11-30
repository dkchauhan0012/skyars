import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ENGINEERING_FAQS, SERVICES } from '../content/site';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import { RouteLink } from '../router/Router';
import {
  REPLAY_VIEWPORT,
  REPLAY_VIEWPORT_ITEM,
  revealGroup,
  revealLine,
  revealSection,
} from '../motion/variants';

interface ServicesProps {
  asPageHeader?: boolean;
}

export const Services: React.FC<ServicesProps> = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const HeadingTag = asPageHeader ? 'h1' : 'h2';

  return (
    <section id="services" aria-labelledby="services-heading" className="site-section">
      <div className="site-container">
        <motion.div
          variants={revealGroup}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate={asPageHeader ? 'visible' : undefined}
          whileInView={asPageHeader ? undefined : 'visible'}
          viewport={asPageHeader ? undefined : REPLAY_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-20"
        >
          <div className="lg:col-span-7 space-y-3">
            <motion.div variants={revealSection} className="flex items-center gap-2.5">
              <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-aether-iris)]" />
              <p className="type-label">Capabilities &amp; Deliverables</p>
            </motion.div>
            <HeadingTag
              id="services-heading"
              aria-label="Practical engineering across software, hardware, and automation."
              className={asPageHeader ? 'type-h1 text-[var(--color-text)]' : 'type-h2'}
            >
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span variants={revealLine} className="block">
                  Practical engineering across
                </motion.span>
              </span>
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span
                  variants={revealLine}
                  className="block text-[var(--color-aether-iris-bright)]"
                >
                  software, hardware, and automation.
                </motion.span>
              </span>
            </HeadingTag>
          </div>

          <motion.p variants={revealSection} className="lg:col-span-5 type-body">
            We focus on four core areas where software and physical operations meet. Every project
            is scoped around concrete deliverables, clear integration boundaries, and full code
            ownership rather than off-the-shelf templates.
          </motion.p>
        </motion.div>

        <ol className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {SERVICES.map((service, index) => {
            const indexLabel = String(index + 1).padStart(2, '0');
            const contactHref = `/contact?service=${encodeURIComponent(service.serviceAreaOption)}`;
            const isFirstAboveFold = asPageHeader && index === 0;
            return (
              <motion.li
                key={service.id}
                id={service.id}
                variants={revealSection}
                initial={prefersReducedMotion ? false : 'hidden'}
                animate={isFirstAboveFold ? 'visible' : undefined}
                whileInView={isFirstAboveFold ? undefined : 'visible'}
                viewport={isFirstAboveFold ? undefined : REPLAY_VIEWPORT_ITEM}
                className="group relative py-9 sm:py-10 md:py-12 transition-colors duration-150 focus-within:bg-[var(--color-field)]/45"
              >
                {/* Right-edge tactile active/hover datum bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--color-aether-iris)] to-[var(--color-accent)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">
                  {/* Left Column: Index, Architecture Layer, Title, Benefit & Ideal Fit */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums">
                        {indexLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-[1.5px] w-6 bg-[var(--color-iris-border)] transition-all duration-200 group-hover:w-12 group-hover:bg-[var(--color-aether-iris)] group-focus-within:w-12 group-focus-within:bg-[var(--color-aether-iris)]"
                      />
                      <span className="font-display text-[11px] font-medium tracking-[0.06em] text-[var(--color-muted)]">
                        {service.architectureLayer}
                      </span>
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-text)] tracking-[-0.02em] group-hover:text-[var(--color-aether-iris-bright)] group-focus-within:text-[var(--color-aether-iris-bright)] transition-colors duration-150">
                      {service.title}
                    </h2>

                    <p className="text-sm text-[var(--color-muted)] leading-relaxed pt-1">
                      {service.benefit}
                    </p>

                    <div className="pt-2 space-y-3">
                      <div>
                        <p className="font-display text-[11px] uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)] mb-1">
                          Primary Stack &amp; Protocols
                        </p>
                        <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                          {service.technicalStack.join(' · ')}
                        </p>
                      </div>

                      <div>
                        <p className="font-display text-[11px] uppercase tracking-[0.08em] text-[var(--color-text)]/80 mb-1">
                          Best Suited For
                        </p>
                        <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                          {service.suitableFor}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Summary, Deliverables, Scoping Inputs & Operational Safeguards */}
                  <div className="lg:col-span-7 space-y-5 sm:space-y-6 lg:pl-6 lg:border-l lg:border-[var(--color-divider)] group-hover:border-[var(--color-iris-border)] group-focus-within:border-[var(--color-iris-border)] transition-transform duration-200 group-hover:translate-x-0.5 group-focus-within:translate-x-0.5">
                    <p className="text-sm sm:text-base text-[var(--color-text)]/95 leading-relaxed">
                      {service.summary}
                    </p>

                    <div>
                      <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)] mb-3">
                        What we deliver
                      </h3>
                      <ul className="grid grid-cols-1 gap-2.5 text-sm text-[var(--color-text)]">
                        {service.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <FlightlineMark
                              variant="slash"
                              className="mt-1.5 h-2.5 w-4 text-[var(--color-aether-iris)] transition-transform duration-200 group-hover:translate-x-1 group-focus-within:translate-x-1"
                            />
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--color-divider)] text-xs">
                      <div className="space-y-1">
                        <dt className="font-display font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]">
                          Needed to Start
                        </dt>
                        <dd className="text-[var(--color-muted)] leading-relaxed">
                          {service.startingRequirements}
                        </dd>
                      </div>
                      <div className="space-y-1">
                        <dt className="font-display font-semibold uppercase tracking-[0.06em] text-[var(--color-aether-iris-bright)]">
                          Engineering Safeguards
                        </dt>
                        <dd className="text-[var(--color-muted)] leading-relaxed">
                          {service.operationalSafeguards}
                        </dd>
                      </div>
                    </dl>

                    <div className="pt-4 border-t border-[var(--color-divider)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
                      <p>
                        <strong className="font-medium text-[var(--color-text)]">
                          Typical engagement:
                        </strong>{' '}
                        {service.typicalScope}
                      </p>
                      <RouteLink
                        href={contactHref}
                        className="inline-flex items-center gap-1 font-display font-medium text-[var(--color-aether-iris-bright)] hover:text-[var(--color-text)] focus-visible:text-[var(--color-text)] transition-colors duration-150 whitespace-nowrap shrink-0"
                      >
                        <span>Scope this capability</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </RouteLink>
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>

        {/* Engineering & Engagement FAQ Section */}
        <div
          id="services-faq"
          aria-labelledby="services-faq-heading"
          className="mt-16 md:mt-24 pt-12 md:pt-16 border-t border-[var(--color-border)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <FlightlineMark
                  variant="slash"
                  className="h-3.5 w-6 text-[var(--color-aether-iris)]"
                />
                <p className="type-label">Technical &amp; Engagement FAQ</p>
              </div>
              <h2 id="services-faq-heading" className="type-h2">
                Common questions before starting a build.
              </h2>
              <p className="type-body">
                Clear answers on technical discovery, source code ownership, hardware-to-cloud
                boundaries, and AI workflow reliability.
              </p>
            </div>

            <dl className="lg:col-span-7 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {ENGINEERING_FAQS.map((faq, idx) => (
                <div key={faq.id} className="py-6 space-y-2">
                  <dt className="font-display text-base sm:text-lg font-semibold text-[var(--color-text)] flex items-baseline gap-3">
                    <span className="text-xs font-semibold text-[var(--color-aether-iris-bright)] tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{faq.question}</span>
                  </dt>
                  <dd className="pl-7 text-sm text-[var(--color-muted)] leading-relaxed">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};

