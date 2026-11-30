import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ENGINEERING_PRINCIPLES, SITE_META } from '../content/site';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import {
  REPLAY_VIEWPORT,
  REPLAY_VIEWPORT_ITEM,
  revealGroup,
  revealLine,
  revealSection,
  serviceListVariants,
} from '../motion/variants';

interface AboutProps {
  asPageHeader?: boolean;
}

export const About: React.FC<AboutProps> = ({ asPageHeader = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const HeadingTag = asPageHeader ? 'h1' : 'h2';

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="site-section bg-[var(--color-field)]"
    >
      <div className="site-container space-y-16 md:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <motion.div
            variants={revealGroup}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={asPageHeader ? 'visible' : undefined}
            whileInView={asPageHeader ? undefined : 'visible'}
            viewport={asPageHeader ? undefined : REPLAY_VIEWPORT}
            className="lg:col-span-7 space-y-5"
          >
            <motion.div variants={revealSection} className="flex items-center gap-2.5">
              <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-aether-iris)]" />
              <p className="type-label">About {SITE_META.brandName}</p>
            </motion.div>
            <HeadingTag
              id="about-heading"
              aria-label="Rooted in Bhavnagar. Building dependable software and hardware systems."
              className={asPageHeader ? 'type-h1 text-[var(--color-text)]' : 'type-h2'}
            >
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span variants={revealLine} className="block">
                  Rooted in Bhavnagar.
                </motion.span>
              </span>
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span
                  variants={revealLine}
                  className="block text-[var(--color-aether-iris-bright)]"
                >
                  Building dependable software and hardware systems.
                </motion.span>
              </span>
            </HeadingTag>
            <motion.p variants={revealSection} className="type-body-lg">
              Skyars is a technology agency and product engineering studio based in{' '}
              {SITE_META.location}. We work with founders, growing businesses, and industrial
              operators who need custom software or connected hardware built carefully and
              documented properly.
            </motion.p>
            <motion.p variants={revealSection} className="type-body">
              Rather than separating strategy from implementation, our engineers work directly with
              you from the first technical scoping session through deployment—ensuring that what gets
              designed is practical to build, operate, and maintain over the long term.
            </motion.p>
          </motion.div>

          {/* Studio Profile with subtle static cropped canonical Flightline corner contour */}
          <motion.div
            variants={revealSection}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={asPageHeader ? 'visible' : undefined}
            whileInView={asPageHeader ? undefined : 'visible'}
            viewport={asPageHeader ? undefined : REPLAY_VIEWPORT}
            className="relative lg:col-span-5 border-t-2 border-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-bg)]/55 p-6 sm:p-7 overflow-hidden space-y-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-8 w-52 opacity-[0.14]"
            >
              <FlightlineMark variant="counterweight" />
            </div>

            <div className="relative z-10 flex items-center justify-between">
              <h2 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text)]">
                Studio Profile
              </h2>
              <span className="font-display text-xs text-[var(--color-aether-iris-bright)]">
                {SITE_META.domain}
              </span>
            </div>

            <dl className="relative z-10 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)] text-sm">
              <div className="py-4">
                <dt className="font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  Base of Operations
                </dt>
                <dd className="mt-1 font-medium text-[var(--color-text)]">{SITE_META.location}</dd>
              </div>

              <div className="py-4">
                <dt className="font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  Core Disciplines
                </dt>
                <dd className="mt-1 font-medium text-[var(--color-text)] leading-relaxed">
                  Web &amp; Mobile Software, Embedded IoT Hardware, Applied AI &amp; Automation
                </dd>
              </div>

              <div className="py-4">
                <dt className="font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  Code &amp; Handover Policy
                </dt>
                <dd className="mt-1 text-[var(--color-muted)] leading-relaxed">
                  Full repository access, clear environment setup docs, and clean handover at project
                  completion.
                </dd>
              </div>

              <div className="py-4">
                <dt className="font-display text-xs uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  Direct Email
                </dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${SITE_META.email}`}
                    className="font-medium text-[var(--color-text)] underline decoration-[var(--color-aether-iris)] underline-offset-4 hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150"
                  >
                    {SITE_META.email}
                  </a>
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>

        {/* Engineering Principles */}
        <div className="border-t border-[var(--color-border)] pt-12 md:pt-16">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 md:mb-10">
            <div className="flex items-center gap-2.5">
              <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-aether-iris)]" />
              <h2 className="type-label">Engineering Principles</h2>
            </div>
            <p className="text-xs text-[var(--color-muted)]">
              Standards applied across every Skyars software and hardware engagement
            </p>
          </div>

          <motion.dl
            variants={serviceListVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={REPLAY_VIEWPORT_ITEM}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10"
          >
            {ENGINEERING_PRINCIPLES.map((item) => (
              <motion.div
                key={item.code}
                variants={revealSection}
                className="group border-l border-[var(--color-iris-border)] hover:border-[var(--color-aether-iris)] pl-5 space-y-2.5 transition-colors duration-150"
              >
                <dt className="space-y-1.5">
                  <span className="font-display text-xs font-semibold tracking-[0.08em] text-[var(--color-aether-iris-bright)] tabular-nums block">
                    {item.code}
                  </span>
                  <span className="type-h3 text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150 block">
                    {item.title}
                  </span>
                </dt>
                <dd className="text-sm text-[var(--color-muted)] leading-relaxed">
                  {item.description}
                </dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
};
