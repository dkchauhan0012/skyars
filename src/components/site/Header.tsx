import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NAV_ITEMS, SITE_META } from '../../content/site';
import { EASE_OUT_QUART } from '../../motion/variants';
import { RouteLink, useRouter } from '../../router/Router';
import { Button } from './Button';

export const Header: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { routeKey, pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  // Close mobile menu automatically whenever route pathname changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape and restore focus to the toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleMobileNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/95">
        <div className="site-container flex h-[4.5rem] items-center justify-between gap-8">
          <RouteLink
            href="/"
            className="inline-flex items-center py-1 text-[var(--color-text)] no-underline whitespace-nowrap shrink-0"
            aria-label={`${SITE_META.brandName} home`}
          >
            <img
              src="/assets/aistudio/logo_c23009d2.png"
              alt={SITE_META.brandName}
              width={148}
              height={83}
              className="h-9 sm:h-10 w-auto object-contain select-none -ml-1"
            />
          </RouteLink>

          {/* Desktop Navigation with Motion Flightline Directional Cut Indicator in Aether Iris */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = routeKey === item.href;
              return (
                <RouteLink
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--color-text)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'header-active-slash'}
                      transition={{ duration: 0.24, ease: EASE_OUT_QUART }}
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--color-aether-iris)] to-[var(--color-brand-purple)] [clip-path:polygon(0_0,100%_0,calc(100%-4px)_100%,0_100%)]"
                    />
                  )}
                </RouteLink>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Button href="/contact" variant="primary">
              Start a project
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            ref={toggleButtonRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-[2px] border border-[var(--color-iris-border)] bg-[var(--color-field)] p-2.5 text-[var(--color-text)] hover:border-[var(--color-aether-iris)] transition-colors duration-150"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-navigation"
              ref={mobileMenuRef}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT_QUART }}
              className="md:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[var(--color-border)] bg-[var(--color-field)]"
            >
              <nav
                aria-label="Mobile navigation"
                className="site-container flex flex-col py-5 gap-1.5"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = routeKey === item.href;
                  return (
                    <RouteLink
                      key={item.id}
                      href={item.href}
                      onClick={handleMobileNavClick}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center justify-between px-3 py-2.5 text-base font-medium rounded-[2px] transition-colors duration-150 ${
                        isActive
                          ? 'text-[var(--color-text)] border border-[var(--color-iris-border)] bg-[var(--color-iris-soft)]'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--color-aether-iris-bright)]" aria-hidden="true" />
                    </RouteLink>
                  );
                })}

                <div className="pt-4 mt-2 border-t border-[var(--color-border)]">
                  <Button
                    href="/contact"
                    variant="primary"
                    className="w-full"
                    onClick={handleMobileNavClick}
                  >
                    Start a project
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
