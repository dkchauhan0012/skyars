# Skyars Design System & Multi-Page Architecture (`DESIGN.md`)

## 1. Creative Thesis: "Flightline Fidelity / Night Signal + Aether Iris"
Skyars (`skyars.com`) is an independent software, mobile, applied AI, and connected hardware (IoT) engineering studio based in Bhavnagar, Gujarat, India (*"We Build Beyond the Bars").
The visual system treats the website like a precision-machined aerospace/industrial instrument: deep AMOLED-black surfaces, high-contrast porcelain typography, single-pixel structural hairlines, and a refined three-color identity pairing **AMOLED Black (`#050507`)**, **Brand Purple (`#8B5CF6`)**, and **Aether Iris (`#7386D4`)**.

---

## 2. Multi-Page Information Architecture
The website is architected as a production-grade multi-page application with five indexable routes and a designed 404 route:

| Route | Component | Responsibility & Content |
| :--- | :--- | :--- |
| `/` | `HomePage` | Hero with Three.js + canonical 2D SVG Flightline stage, Capability Signature Strip (`01`–`04`), Signal Interlude (`01 Interfaces` &rarr; `02 Intelligence` &rarr; `03 Connected Devices`), 2&times;2 Capabilities Architecture Overview, and Studio/Delivery Gateway. |
| `/services` | `ServicesPage` | Dedicated technical capabilities page detailing all 4 core disciplines, architectural layers, primary technical stacks, deliverables, typical engagement scope, and pre-scoped `/contact?service=...` links. |
| `/about` | `AboutPage` | Company story, Studio Profile (`skyars.com`), Engineering Principles (`01`–`03`), and the 4-step Delivery Process (`#process`, also reachable via `/process`). |
| `/careers` | `CareersPage` | Early-career engineering & practical internships in Bhavnagar with discipline filter bar (`All`, `Software`, `Hardware & IoT`, `AI & Automation`), `?track=` pre-selection, and the `/api/applications` submission flow. |
| `/contact` | `ContactPage` | Direct contact details (`info@skyars.com` + clipboard copy), Bhavnagar location, and the `/api/inquiries` project inquiry form with `?service=` query parameter pre-selection. |
| `/404` | `NotFoundPage` | Designed 404 route (`noindex, nofollow`) with recovery links to `/`, `/services`, `/about`, `/careers`, and `/contact`. |

*Note on `/work`*: Omitted from primary navigation in accordance with strict truthfulness guidelines (no fabricated portfolio entries, client logos, or unverified metrics).

---

## 3. Three-Color Brand Palette & Atmospheric Polarity (Intentional Dark Mode)
- **AMOLED Void (`--color-void` / `--color-bg`)**: `#050507`
- **Carbon Violet Alternate Field (`--color-field`)**: `#0B0812`
- **Surface (`--color-surface`)**: `#0B0B10`
- **Raised Surface (`--color-surface-elevated`)**: `#12121A`
- **Brand Purple (`--color-brand-purple` / `--color-accent`)**: `#8B5CF6`
- **Aether Iris (`--color-aether-iris`)**: `#7386D4` (`5.90:1` WCAG AA contrast on `#050507`)
- **Aether Iris Luminous Text (`--color-aether-iris-bright`)**: `#9BA9E8` (`8.35:1` contrast on `#050507`)
- **Aether Iris Soft Surface (`--color-iris-soft`)**: `rgba(115, 134, 212, 0.12)`
- **Aether Iris Hairline Border (`--color-iris-border`)**: `rgba(115, 134, 212, 0.30)`
- **Aether Iris Focus / Glow (`--color-iris-glow`)**: `rgba(115, 134, 212, 0.18)`
- **Porcelain Primary Text (`--color-text` / `--color-text-primary`)**: `#F5F2FA` / `#F5F7FA`
- **Ash Lavender Body Copy (`--color-muted` / `--color-text-secondary`)**: `#B7B0C7` / `#A6ADBB`
- **Accessible Placeholder Token**: `#938CA6` (`5.68:1` contrast against `#050507`)
- **Structural Hairline Border (`--color-border`)**: `#262035`
- **Internal Row Divider (`--color-divider`)**: `#1B1626`

### Aether Iris (`#7386D4`) Visual Hierarchy Roles
1. **Navigation & Route State**: Active page slash rail (`from-[#7386D4] to-[#8B5CF6]`) in the sticky header and mobile drawer.
2. **Section Eyebrows & Technical Metadata**: `.type-label` kickers (`#9BA9E8`), capability indices (`01`–`04`), architecture layer markers, and delivery step numerals.
3. **Interactive Controls & Form Focus**: Secondary button borders (`--color-iris-border`), `.field-input:hover` and `:focus-visible` rings (`border-color: #7386D4; box-shadow: 0 0 0 3px rgba(115, 134, 212, 0.18)`).
4. **Canonical Flightline Wing & Three.js Scene**: Integrated into SVG wing gradients, blade strokes, `02 / INTELLIGENCE` node accents, Three.js `aetherIrisChamferMat` (`#7386D4`), and `aetherIrisRimLight`.

---

## 4. Typography & Scannable Hierarchy
- **Display (`--font-display`)**: `'Space Grotesk'`, geometric display face for headlines, numeric indices (`01`–`04`), and uppercase technical kickers.
- **UI & Editorial Body (`--font-sans`)**: `'Plus Jakarta Sans'`, clean humanist sans-serif for body copy, deliverables lists, and form controls.
- **Line-Mask Reveal Discipline**: Section and hero headings use overflow-masked line reveals (`pb-1`) with explicit `aria-label` strings on the parent heading and `aria-hidden="true"` on visual mask spans so screen readers announce a single continuous sentence without clipping descenders.

---

## 5. Canonical Skyars Wing Architecture & 1:1 Three.js Extrusion
- **Official Brand Lockup**: `public/assets/aistudio/logo_c23009d2.png` is used unaltered in the `Header` and `Footer` with explicit intrinsic dimensions.
- **Single Canonical Wing Vector (`FLIGHTLINE_SVG_PATHS`)**: All 6 wing contours (`blade1`, `blade2`, `blade3`, `blade4`, `baseFin`, `sSpine`) and their 6 leading-edge strokes were traced from the wing emblem in `logo_c23009d2.png` into the `520 × 468` stage viewBox (`x ∈ [63.89, 293.91]`, `y ∈ [35.91, 432.26]`).
- **Home-Scoped WebGL Lifecycle**: `FlightlineHeroStage` mounts only on `/` (`HomePage`). Sub-pages (`/services`, `/about`, `/careers`, `/contact`, `/404`) do not initialize WebGL contexts, keeping memory and CPU footprint minimal across route transitions.
- **Synchronized Derived Assets**: `public/assets/aistudio/skyars-wing-mark.svg`, `public/favicon.svg`, `public/og-card.svg`, and the rasterized `public/og-card.png` (`1200 × 630`) all share the exact canonical path coordinates, verified by automated unit tests.

---

## 6. Accessibility, Routing & SEO Hygiene
- **Route Metadata Synchronization (`applyDocumentMetadata`)**: Every route updates `document.title`, `<meta name="description">`, `<link rel="canonical">`, `og:title`, `og:description`, `og:url`, `twitter:title`, `twitter:description`, and `<meta name="robots">` (`index, follow` on canonical routes; `noindex, nofollow` on `/404`).
- **Sitemap & Crawlability**: `public/sitemap.xml` lists all 6 canonical `skyars.com` routes and `public/robots.txt` advertises that sitemap. SSR and client route metadata emit `skyars.com` canonicals, including requests that arrive on a legacy hostname.
- **Contrast Ratios (WCAG AA Verified)**:
  - `#F5F2FA` on `#050507`: `18.1:1`
  - `#B7B0C7` on `#050507`: `9.4:1`
  - `#9BA9E8` (`--color-aether-iris-bright`) on `#050507`: `8.35:1`
  - `#7386D4` (`--color-aether-iris`) on `#050507`: `5.90:1`
  - `#938CA6` (`.field-input::placeholder`) on `#050507`: `5.68:1`
