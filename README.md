# Skyars Website (`skyars-website`)

Public website for **Skyars** (`skyars.com`) — a software, connected hardware (IoT), and applied AI engineering studio based in Bhavnagar, Gujarat, India.

## Architecture & Multi-Page Structure

- `src/App.tsx` & `src/router/Router.tsx` — Multi-page SSR + client-hydrated router supporting `/`, `/services`, `/about`, `/careers`, `/contact`, `/privacy`, and `/404` (with `301` redirects for legacy paths like `/process` &rarr; `/about#process` and trailing slashes).
- `src/main.tsx` — Hydrates server-rendered HTML (`hydrateRoot`) when SSR markup is present in `#root`, falling back cleanly to `createRoot` when empty.
- `src/pages/SitePages.tsx` — Route page views (`HomePage`, `ServicesPage`, `AboutPage`, `CareersPage`, `ContactPage`, `PrivacyPage`).
- `src/seo/structuredData.ts` — Per-route metadata and Schema.org `@graph` JSON-LD generator (`Organization`, `WebSite`, `WebPage` / `AboutPage` / `ContactPage`, `BreadcrumbList`, `Service`), omitting `<link rel="canonical">` and `og:url` on `404` responses.
- `src/components/brand/FlightlineMark.tsx` — Canonical G2-continuous SVG motif (`hero`, `counterweight`, and `slash` variants) derived from the Skyars wing/flame mark, with `parseFlightlineSvgGrammar` validation (`M`, `C`, `Z`), `annotationOnly` overlay support, and collision-free `useId()` gradients.
- `src/components/visual/FlightlineHeroStage.tsx` & `src/components/visual/FlightlineScene.tsx` — Progressive-enhancement Three.js hero sculpture (`three`), dynamically imported in an isolated async chunk. Features satin-titanium and matte-obsidian extruded wing blades, `RoomEnvironment` studio reflections, deterministic `THREE.Box3` safe-stage fitting (preventing callout collision), ref-coalesced zero-rerender pointer tilt, a finite 2.4s entrance light sweep, render-on-demand settling (0 FPS when idle), `ResizeObserver` + `IntersectionObserver` + `visibilitychange` lifecycle management, and automatic fallback to `FlightlineMark` SVG on `<640px` mobile, reduced-motion, or WebGL context loss.
- `src/styles/tokens.css` & `src/index.css` — Three-color brand identity tokens (`#050507` AMOLED void, `#8B5CF6` brand purple, `#7386D4` Aether Iris) and typographic scale (`Space Grotesk` display + `Plus Jakarta Sans` UI/body).
- `public/favicon.svg`, `public/og-card.svg`, `public/og-card.png`, `public/robots.txt`, `public/sitemap.xml`, & `public/llms.txt` — Production brand, crawler, primary-domain sitemap, and AI discovery assets. The sitemap lists all six canonical routes on `skyars.com`.
- `server.ts` — Express SSR + API server providing `POST /api/inquiries`, `POST /api/applications`, and `GET /api/health` with 32KB JSON payload limits, baseline security headers, configurable `TRUST_PROXY`, 60-second duplicate-submission deduplication, and IP rate limiting.

## Lead Capture, Email Delivery & Transient Memory

Forms are validated both client-side and server-side (`POST /api/inquiries` and `POST /api/applications`):
- **With `CONTACT_WEBHOOK_URL` configured**: The server forwards validated inquiries and applications to the configured HTTPS webhook endpoint and returns `deliveryMode: "webhook"`. If the webhook fails or is unreachable, the server returns HTTP `502` so the UI never displays a false delivery confirmation.
- **Without `CONTACT_WEBHOOK_URL` configured**: The server validates the payload and returns `deliveryMode: "mailto-required"` along with a pre-formatted `mailto:info@skyars.com` URL, prompting the visitor to complete delivery in their email client.
- **Transient Server State**: In-memory arrays (`inquiries` and `applications`) are transient runtime validation buffers (capped at 500 records) and are not a persistent database. See `/privacy` for full visitor data-handling disclosures.

## Scripts

- `npm run dev` — Start the full-stack Express + Vite development server on port `3000`.
- `npm run lint` — Run strict TypeScript type-checking (`tsc --noEmit`).
- `npm test` — Run deterministic unit and server HTTP integration tests (`tsx --test`).
- `npm run build` — Build the production client bundle into `dist/` and bundle `server.ts` into `server.js` via `esbuild`.
- `npm start` — Run the compiled production server (`NODE_ENV=production node server.js`).
