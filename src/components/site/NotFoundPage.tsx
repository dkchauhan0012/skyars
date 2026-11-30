import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Button } from './Button';
import { FlightlineMark } from '../brand/FlightlineMark';
import { RouteLink, useRouter } from '../../router/Router';
import { SITE_META } from '../../content/site';

const RECOVERY_DESTINATIONS = [
  {
    title: 'Capabilities & Services',
    href: '/services',
    summary: 'Web & mobile software, connected IoT hardware, applied AI workflows, and technical scoping.',
  },
  {
    title: 'About & Delivery Process',
    href: '/about',
    summary: 'How our Bhavnagar engineering team scopes, builds, tests, and hands over systems.',
  },
  {
    title: 'Careers & Internships',
    href: '/careers',
    summary: 'Early-career engineering roles and practical hardware/software internships in Bhavnagar.',
  },
  {
    title: 'Start a Project',
    href: '/contact',
    summary: `Share your project goals or reach our team directly at ${SITE_META.email}.`,
  },
] as const;

export const NotFoundPage: React.FC = () => {
  const { pathname } = useRouter();

  return (
    <section
      aria-labelledby="not-found-heading"
      className="site-section bg-[var(--color-bg)]"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <FlightlineMark
                variant="slash"
                className="h-3.5 w-6 text-[var(--color-aether-iris)]"
              />
              <p className="type-label">404 &middot; Route Not Found</p>
            </div>

            <h1 id="not-found-heading" className="type-h1 text-[var(--color-text)]">
              This route does not exist on{' '}
              <span className="text-[var(--color-aether-iris-bright)]">{SITE_META.domain}</span>.
            </h1>

            <p className="type-body-lg">
              The path <code className="font-mono text-sm text-[var(--color-aether-iris-bright)]">{pathname}</code>{' '}
              could not be matched to an active page. Use the links below to return to the home page
              or navigate directly to the section you were looking for.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Button href="/" variant="primary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Return to Home
              </Button>
              <Button href="/contact" variant="secondary">
                Contact Skyars
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 border-t-2 border-t-[var(--color-aether-iris)] border-x border-b border-[var(--color-border)] bg-[var(--color-field)] p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-aether-iris-bright)]">
              Direct Destinations
            </h2>

            <ul className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
              {RECOVERY_DESTINATIONS.map((item) => (
                <li key={item.href} className="py-4 first:pt-4 last:pb-0">
                  <RouteLink
                    href={item.href}
                    className="group block space-y-1 focus:outline-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[var(--color-text)] group-hover:text-[var(--color-aether-iris-bright)] transition-colors duration-150">
                        {item.title}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--color-aether-iris)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                      {item.summary}
                    </p>
                  </RouteLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
