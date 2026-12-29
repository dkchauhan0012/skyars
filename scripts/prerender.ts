import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App.tsx';
import { PAGE_METADATA, type AppRoutePath } from '../src/content/site.ts';
import { injectRouteHeadAndBodyHtml } from '../src/seo/structuredData.ts';

/**
 * Writes a fully rendered HTML file for every public route after `vite build`.
 * Vercel serves `<route>.html` at `/<route>` (cleanUrls), so crawlers get real
 * per-page titles, canonicals, JSON-LD, and body content without running JS.
 */
const distDir = path.resolve(import.meta.dirname, '..', 'dist');
const templateHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const ROUTES: readonly AppRoutePath[] = [
  '/',
  '/software-company-in-bhavnagar',
  '/services',
  '/about',
  '/careers',
  '/contact',
  '/privacy',
];

for (const route of ROUTES) {
  const meta = PAGE_METADATA[route];
  const renderedAppHtml = renderToString(
    React.createElement(App, { initialUrl: { pathname: route, search: '' } })
  );
  const finalHtml = injectRouteHeadAndBodyHtml(templateHtml, meta, route, renderedAppHtml);
  const outFile =
    route === '/' ? path.join(distDir, 'index.html') : path.join(distDir, `${route.slice(1)}.html`);
  fs.writeFileSync(outFile, finalHtml);
}

// Standalone 404 document (noindex, no canonical) for hosts that support custom error pages.
const notFoundHtml = injectRouteHeadAndBodyHtml(
  templateHtml,
  PAGE_METADATA['/404'],
  '/404',
  renderToString(React.createElement(App, { initialUrl: { pathname: '/404', search: '' } }))
);
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml);

console.log(`Prerendered ${ROUTES.length} routes + 404 into ${distDir}`);
