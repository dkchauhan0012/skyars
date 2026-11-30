import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { FlightlineMark } from '../components/brand/FlightlineMark';
import {
  ONCE_VIEWPORT,
  pathDraw,
  revealGroup,
  revealLine,
  revealSection,
  serviceListVariants,
} from '../motion/variants';

const SIGNAL_DOMAINS = [
  {
    code: '01',
    domain: 'Interfaces',
    headline: 'Customer & Operator Software',
    description:
      'Responsive web portals, operational dashboards, and cross-platform iOS/Android apps designed around real human workflows.',
  },
  {
    code: '02',
    domain: 'Intelligence & Workflows',
    headline: 'APIs, Data & Applied AI',
    description:
      'Relational data models, automated document extraction, webhook pipelines, and internal LLM utilities that remove manual bottlenecks.',
  },
  {
    code: '03',
    domain: 'Connected Devices',
    headline: 'Embedded Firmware & IoT',
    description:
      'ESP32/STM32 microcontroller firmware, industrial sensors, and bidirectional MQTT/BLE telemetry tied directly into your software.',
  },
] as const;

/**
 * Desktop conduit path whose cubic Bézier knots pass directly through the three
 * domain column anchor nodes:
 * - Node 01: (12, 48)  [Column 1 start]
 * - Node 02: (387, 16) [Column 2 start]
 * - Node 03: (773, 48) [Column 3 start]
 * - Terminal: (1108, 16) [Column 3 end]
 */
export const CONDUIT_PATH_D =
  'M 12 48 C 150 48, 240 16, 387 16 C 534 16, 626 48, 773 48 C 910 48, 990 16, 1108 16';

export const SignalInterlude: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'end 25%'],
  });

  // A single signal travels through each domain as it enters the viewport.
  const signalProgress = useTransform(scrollYProgress, [0.08, 0.88], [0, 1], {
    clamp: true,
  });
  const pulseOffset = useTransform(signalProgress, [0, 1], [0, 0.92]);
  const mobilePulseTop = useTransform(signalProgress, [0, 1], ['0%', '84%']);
  const nodeProgress = [
    useTransform(signalProgress, [0, 0.14], [0, 1], { clamp: true }),
    useTransform(signalProgress, [0.38, 0.54], [0, 1], { clamp: true }),
    useTransform(signalProgress, [0.78, 1], [0, 1], { clamp: true }),
  ] as const;
  const nodeStrokeColors = [
    useTransform(nodeProgress[0], [0, 1], ['#7386D4', '#F5F2FA']),
    useTransform(nodeProgress[1], [0, 1], ['#7386D4', '#F5F2FA']),
    useTransform(nodeProgress[2], [0, 1], ['#8B5CF6', '#F5F2FA']),
  ] as const;
  const nodeDotColors = [
    useTransform(nodeProgress[0], [0, 1], ['#0B0812', '#F5F2FA']),
    useTransform(nodeProgress[1], [0, 1], ['#7386D4', '#F5F2FA']),
    useTransform(nodeProgress[2], [0, 1], ['#9BA9E8', '#F5F2FA']),
  ] as const;
  const nodeScales = [
    useTransform(nodeProgress[0], [0, 1], [1, 1.3]),
    useTransform(nodeProgress[1], [0, 1], [1, 1.3]),
    useTransform(nodeProgress[2], [0, 1], [1, 1.3]),
  ] as const;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="signal-interlude-heading"
      className="relative border-t border-[var(--color-border)] bg-[var(--color-field)] py-16 sm:py-20 md:py-28 overflow-hidden"
    >
      <div className="site-container">
        <motion.div
          variants={revealGroup}
          initial={prefersReducedMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={ONCE_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 md:mb-16"
        >
          <div className="lg:col-span-7 space-y-3">
            <motion.div variants={revealSection} className="flex items-center gap-2.5">
              <FlightlineMark variant="slash" className="h-3.5 w-6 text-[var(--color-accent)]" />
              <p className="type-label">From Signal to System</p>
            </motion.div>
            <h2
              id="signal-interlude-heading"
              aria-label="One continuous engineering thread across screen, server, and hardware."
              className="type-h2 text-[var(--color-text)]"
            >
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span variants={revealLine} className="block">
                  One continuous engineering thread
                </motion.span>
              </span>
              <span aria-hidden="true" className="block overflow-hidden pb-1">
                <motion.span variants={revealLine} className="block text-[var(--color-metal)]">
                  across screen, server, and hardware.
                </motion.span>
              </span>
            </h2>
          </div>

          <motion.p
            variants={revealSection}
            className="lg:col-span-5 text-sm sm:text-base text-[var(--color-muted)] leading-relaxed"
          >
            Most projects stall in the handoff between frontend teams, backend integrators, and
            hardware vendors. Skyars architects all three layers under one roof in Bhavnagar.
          </motion.p>
        </motion.div>

        {/* Desktop Flightline conduit: one short stroke draw plus a single scroll-linked signal. */}
        <div className="hidden md:block mb-8 overflow-hidden" aria-hidden="true">
          <svg
            data-testid="signal-conduit-svg"
            viewBox="0 0 1120 68"
            fill="none"
            className="w-full h-auto"
          >
            <defs>
              <linearGradient id="signalConduitGrad" x1="12" y1="32" x2="1108" y2="32" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#F5F2FA" />
                <stop offset="0.46" stopColor="#7386D4" />
                <stop offset="1" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>

            {/* Static Low-Contrast Structural Track */}
            <line x1="12" y1="48" x2="1108" y2="48" stroke="#252238" strokeWidth="1" />

            {/* Draw the structural signal path once; the moving segment below follows section progress. */}
            <motion.path
              d={CONDUIT_PATH_D}
              stroke="url(#signalConduitGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              variants={pathDraw}
              initial={prefersReducedMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={ONCE_VIEWPORT}
            />

            {/* One scroll-linked signal segment travels the path and naturally follows reverse scrolling. */}
            {!prefersReducedMotion && (
              <motion.path
                d={CONDUIT_PATH_D}
                stroke="#F5F2FA"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={0.08}
                style={{
                  pathOffset: pulseOffset,
                }}
              />
            )}

            {/* Domain 01 Anchor Node at (12, 48) */}
            <g data-testid="signal-node-01" transform="translate(12, 48)">
              <motion.circle
                r="6"
                fill="#0B0812"
                stroke="#7386D4"
                strokeWidth="2"
                style={{ stroke: nodeStrokeColors[0] }}
              />
              <motion.circle
                r="2.5"
                fill="#F5F2FA"
                style={{ scale: nodeScales[0] }}
              />
            </g>

            {/* Domain 02 Anchor Node at (387, 16) */}
            <g data-testid="signal-node-02" transform="translate(387, 16)">
              <line x1="0" y1="6" x2="0" y2="32" stroke="#252238" strokeWidth="1" />
              <motion.circle
                r="6"
                fill="#0B0812"
                stroke="#7386D4"
                strokeWidth="2"
                style={{ stroke: nodeStrokeColors[1] }}
              />
              <motion.circle
                r="2.5"
                fill="#7386D4"
                style={{ scale: nodeScales[1] }}
              />
            </g>

            {/* Domain 03 Anchor Node at (773, 48) */}
            <g data-testid="signal-node-03" transform="translate(773, 48)">
              <motion.circle
                r="6"
                fill="#0B0812"
                stroke="#8B5CF6"
                strokeWidth="2"
                style={{ stroke: nodeStrokeColors[2] }}
              />
              <motion.circle
                r="2.5"
                fill="#9BA9E8"
                style={{ scale: nodeScales[2] }}
              />
            </g>

            {/* Terminal Anchor at (1108, 16) */}
            <g transform="translate(1108, 16)">
              <line x1="0" y1="4" x2="0" y2="32" stroke="#252238" strokeWidth="1" />
              <circle r="3.5" fill="#0B0812" stroke="#7386D4" strokeWidth="1.5" />
            </g>
          </svg>
        </div>

        {/* Three connected domains with a centered, scroll-linked signal rail on mobile. */}
        <div className="relative">
          {/* Mobile Vertical Signal Conduit centered at x=9px (left-[8px] w-[2px]) so it passes dead-center through each item's left-[3px] w-3 h-3 node */}
          <div
            aria-hidden="true"
            className="md:hidden absolute left-[8px] top-2 bottom-2 w-[2px] bg-[#252238] overflow-hidden pointer-events-none"
          >
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { scaleY: signalProgress, originY: 0 }
              }
              className={`w-full h-full bg-gradient-to-b from-[#F5F2FA] via-[#7386D4] to-[#8B5CF6] ${
                prefersReducedMotion ? 'scale-y-100' : 'origin-top'
              }`}
            />
            {!prefersReducedMotion && (
              <motion.div
                style={{ top: mobilePulseTop }}
                className="absolute left-[-3px] w-2 h-6 bg-[var(--color-text)] rounded-full"
              />
            )}
          </div>

          <motion.ol
            variants={serviceListVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={ONCE_VIEWPORT}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10"
          >
            {SIGNAL_DOMAINS.map((item, idx) => (
              <motion.li
                key={item.code}
                variants={revealSection}
                className="group relative pl-8 md:pl-0 motion-safe:transition-colors motion-safe:duration-200"
              >
                {/* Mobile Node Marker centered at x = 3px + 6px = 9px, matching the vertical rail at left-[8px] w-[2px] */}
                <span
                  aria-hidden="true"
                  className="md:hidden absolute left-[3px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#7386D4] bg-[#0B0812]"
                >
                  <motion.span
                    style={{
                      backgroundColor: nodeDotColors[idx],
                      scale: nodeScales[idx],
                    }}
                    className="h-1 w-1 rounded-full"
                  />
                </span>

                <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[var(--color-border)] group-hover:border-[var(--color-aether-iris)] transition-colors duration-150">
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)]">
                    {item.code} / {item.domain}
                  </span>
                  {idx < SIGNAL_DOMAINS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:inline-block font-display text-xs text-[var(--color-muted)]"
                    >
                      &rarr;
                    </span>
                  )}
                </div>

                <h3 className="type-h3 text-[var(--color-text)] mb-2">{item.headline}</h3>
                <p className="text-sm text-[var(--color-muted)] leading-relaxed">
                  {item.description}
                </p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
};
