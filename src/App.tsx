/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Header } from './components/site/Header';
import { Footer } from './components/site/Footer';
import { NotFoundPage } from './components/site/NotFoundPage';
import {
  AboutPage,
  CareersPage,
  ContactPage,
  HomePage,
  PrivacyPage,
  ServicesPage,
} from './pages/SitePages';
import { BhavnagarPage } from './pages/BhavnagarPage';
import { RouterProvider, useRouter, type InitialRouterUrl } from './router/Router';
import { EASE_OUT_EXPO } from './motion/variants';

const RouteViewport: React.FC = () => {
  const { routeKey } = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const renderPage = () => {
    switch (routeKey) {
      case '/':
        return <HomePage />;
      case '/services':
        return <ServicesPage />;
      case '/about':
        return <AboutPage />;
      case '/careers':
        return <CareersPage />;
      case '/contact':
        return <ContactPage />;
      case '/privacy':
        return <PrivacyPage />;
      case '/software-company-in-bhavnagar':
        return <BhavnagarPage />;
      case '/404':
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <motion.div
      key={routeKey}
      initial={!hasHydrated || prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
    >
      {renderPage()}
    </motion.div>
  );
};

export interface AppProps {
  initialUrl?: InitialRouterUrl;
}

export default function App({ initialUrl }: AppProps) {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider initialUrl={initialUrl}>
        <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
          <Header />
          <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
            <RouteViewport />
          </main>
          <Footer />
        </div>
      </RouterProvider>
    </MotionConfig>
  );
}
