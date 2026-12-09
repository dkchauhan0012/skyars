# Skyars — Technical SEO & Generative Engine Optimization (GEO) Playbook

This document provides the operational runbook, search-engine submission steps, entity-authority checklist, editorial expansion plan, and 25-prompt GEO evaluation framework for the primary domain `https://skyars.com`.

---

## 1. Search Console, Bing Webmaster & IndexNow Setup

> **Discovery vs. Indexing Note**: Submitting XML sitemaps, configuring `robots.txt`, publishing `llms.txt`, and pinging IndexNow help search and AI crawlers discover canonical URLs and content updates promptly; they do **not** guarantee indexing, ranking, or AI citations, which depend on content quality, crawl demand, and off-site authority.

### A. Google Search Console (GSC)
1. **Verify the Primary Domain**:
   - Add `skyars.com` as a **Domain property** in [Google Search Console](https://search.google.com/search-console), verifying it with its DNS TXT record at the domain registrar. Keep the old `skyars.in` property available temporarily to monitor migration and redirect coverage.
2. **Submit Sitemap**:
   - Submit `https://skyars.com/sitemap.xml` under the `skyars.com` property.
3. **Inspect Core Routes**:
   - Run **URL Inspection** on each canonical route and click **Request Indexing**:
      - Inspect each of the six canonical routes on `skyars.com` (for example, `https://skyars.com/`).
     - `https://skyars.com/services`
     - `https://skyars.com/about`
     - `https://skyars.com/careers`
     - `https://skyars.com/contact`
     - `https://skyars.com/privacy`
4. **Verify Structured Data**:
   - Confirm that Google detects `Organization`, `WebSite`, `WebPage` (`AboutPage`, `ContactPage`), `BreadcrumbList`, and `Service` structured data with zero critical warnings.
   - *Note on Schema Scope*: `Organization` is used rather than `LocalBusiness`/`ProfessionalService` because a public customer-facing street address and phone number are not published on-site. Similarly, visible on-page FAQs on `/services` and `/contact` are structured for human clarity and AI passage retrieval, without claiming Google `FAQPage` rich-result eligibility (which Google restricts to authoritative government and health websites).
5. **Monitor Google Search & Generative AI Performance**:
   - Track impressions, clicks, and AI Overview / AI Mode inclusion in the Search Console Performance report. See Google's official documentation on [AI Features and Your Website](https://developers.google.com/search/docs/appearance/ai-features) and the [Search Console Generative AI Performance guidance](https://support.google.com/webmasters/answer/16984139).

### B. Bing Webmaster Tools (Supports Bing, Microsoft Copilot & ChatGPT Search Grounding)
1. **Import or Verify Site**:
   - Sign into [Bing Webmaster Tools](https://www.bing.com/webmasters) and import directly from Google Search Console or verify via DNS TXT record.
2. **Submit Sitemap**:
   - Verify `skyars.com` in Bing Webmaster Tools and submit `https://skyars.com/sitemap.xml`.
3. **Enable IndexNow (Recommended for Crawl Freshness Notification)**:
   - Follow the [IndexNow Documentation](https://www.indexnow.org/documentation) to generate a 32-character hexadecimal key (e.g. `<your-key>`).
   - Host the key file at `public/<your-key>.txt` containing `<your-key>`.
   - Whenever canonical pages are updated, notify participating search engines:
     ```bash
     curl -s "https://api.indexnow.org/indexnow?url=https://skyars.com/services&key=<your-key>"
     ```

---

## 2. Crawler Policy & AI Discovery Governance (`public/robots.txt`)

`public/robots.txt` is configured with explicit per-agent rules (repeating `Disallow: /api/` in each block per RFC 9309) and advertises the primary-domain sitemap. Configure the old `skyars.in` host to permanently redirect to the matching `skyars.com` URL at the hosting or DNS edge layer; verify that HTTPS, paths, and query strings are preserved. Official crawler documentation:

> `skyars.com` is the primary domain. The legacy `.in` hostname should redirect to the matching `.com` page so search engines and visitors converge on one URL; update Search Console and external business profiles to the new primary domain.

- **OpenAI Crawlers**: [OpenAI Bots Documentation](https://developers.openai.com/api/docs/bots)
- **Perplexity Crawlers**: [Perplexity Bots Guide](https://docs.perplexity.ai/guides/bots)

| User-Agent | Role / Platform | Policy | Rationale |
| :--- | :--- | :--- | :--- |
| `Googlebot` | Google Search, AI Overviews & AI Mode | `Allow: /`, `Disallow: /api/` | Primary organic search and Google AI grounding |
| `Bingbot` | Microsoft Bing, Copilot & syndication partners | `Allow: /`, `Disallow: /api/` | Essential for Bing index and ChatGPT/Copilot retrieval |
| `OAI-SearchBot` | OpenAI ChatGPT Search link discovery | `Allow: /`, `Disallow: /api/` | Permits Skyars page discovery for ChatGPT Search citations |
| `ChatGPT-User` | User-triggered browsing inside ChatGPT | `Allow: /`, `Disallow: /api/` | Allows live page inspection when users ask about Skyars |
| `PerplexityBot` | Perplexity AI search index | `Allow: /`, `Disallow: /api/` | Permits indexing for Perplexity technical/vendor queries |
| `Perplexity-User` | User-triggered Perplexity page fetch | `Allow: /`, `Disallow: /api/` | Supports live Perplexity page fetches |
| `GPTBot` | OpenAI model training crawler | `Allow: /`, `Disallow: /api/` | Separated from `OAI-SearchBot`; change `Allow: /` to `Disallow: /` if you wish to opt out of model training while remaining discoverable by `OAI-SearchBot` |

---

## 3. Off-Site Entity & Authority Checklist (Owner Actions Required)

AI engines and search algorithms cross-check on-site claims against independent third-party entity profiles. Complete the following owner actions using consistent entity metadata:

- **Brand Name**: `Skyars`
- **Tagline**: `We Build Beyond the Bars`
- **Location**: `Bhavnagar, Gujarat, India`
- **Website**: `https://skyars.com`
- **Email**: `info@skyars.com`

1. **Google Business Profile (GBP) — Eligibility Verification Required**:
   - **Owner Action**: Verify whether Skyars operates a staffed physical office in Bhavnagar that receives clients in person or qualifies as a verified service-area business under Google Business Profile guidelines. If eligible, claim/verify the profile with primary category **Software Company**. Only upgrade on-site Schema from `Organization` to `ProfessionalService` / `LocalBusiness` after a verified street address and telephone number are published on-site.
2. **Official LinkedIn Company Page**:
   - Use the canonical description from `public/llms.txt`, link `https://skyars.com`, and list Bhavnagar, Gujarat as headquarters.
3. **Official GitHub Organization**:
   - Publish open-source utility libraries, ESP32/STM32 starter templates, or FastAPI/React architectural boilerplates linked back to `https://skyars.com`.
4. **Update `sameAs` in `src/seo/structuredData.ts`**:
   - Once the official LinkedIn and GitHub URLs are live, add a `sameAs: ["https://www.linkedin.com/company/...", "https://github.com/..."]` array to `organizationNode` in `src/seo/structuredData.ts`. (Never add unverified or placeholder URLs.)

---

## 4. High-Authority Editorial & Case-Study Content Backlog

As client permission is obtained, publish factual engineering breakdowns using this structure:
1. **Operational Context**: Industry, team size, and what manual or legacy bottleneck existed.
2. **System Architecture**: Why specific technologies (e.g., ESP32 + MQTT + PostgreSQL + React) were selected and what trade-offs were made.
3. **Implementation & Safeguards**: Offline buffering, schema validation, or human-in-the-loop review mechanisms.
4. **Outcome**: Concrete operational improvements (without inventing vanity percentages).

Recommended initial technical guides:
- *Architecting Reliable ESP32-to-Cloud Telemetry Over Intermittent Industrial Wi-Fi*
- *Replacing Multi-Sheet Factory Spreadsheets with Role-Based Web & Mobile Portals*
- *Designing Deterministic Guardrails and Human Review Queues for Document Extraction Pipelines*

---

## 5. 25-Prompt GEO & Search Evaluation Matrix

Track visibility, citation accuracy, and link attribution monthly across **Google Search**, **Google AI Overviews / AI Mode**, **ChatGPT Search**, **Perplexity**, and **Bing Copilot**:

### A. Brand & Entity Queries (1–5)
1. *"What is Skyars (skyars.com) and what engineering services do they provide?"*
2. *"Where is Skyars located and how can I contact their engineering team?"*
3. *"Does Skyars build both software and embedded IoT hardware?"*
4. *"What engineering internships or early-career tracks are available at Skyars in Bhavnagar?"*
5. *"How does Skyars handle source code ownership and project handover?"*

### B. Service & Capability Queries (6–10)
6. *"Custom web and cross-platform mobile application development studio in Gujarat"*
7. *"End-to-end ESP32 and STM32 IoT firmware and cloud dashboard engineering company in India"*
8. *"Applied AI workflow automation and document extraction engineering partner"*
9. *"Rapid MVP prototyping and system architecture scoping for early-stage founders in India"*
10. *"Engineering teams that build both React Native mobile apps and BLE/MQTT hardware firmware"*

### C. Local & Regional Queries (11–15)
11. *"Software development and IoT engineering company in Bhavnagar, Gujarat"*
12. *"Custom web portal and industrial automation software engineers in Bhavnagar"*
13. *"IoT and embedded systems internships in Bhavnagar"*
14. *"Full-stack React and Python engineering studio in Saurashtra / Gujarat"*
15. *"Technology partner in Gujarat for factory sensor monitoring and internal dashboards"*

### D. Problem-to-Solution Queries (16–20)
16. *"How to replace fragmented operations spreadsheets with a custom web and mobile portal"*
17. *"Connecting industrial Modbus or ESP32 sensors to a real-time web dashboard"*
18. *"How to automate invoice and document data entry with human-in-the-loop LLM validation"*
19. *"What do I need to prepare before scoping a custom software or IoT prototype?"*
20. *"How to scope an MVP with full Git repository ownership and no vendor lock-in"*

### E. Comparison & Decision-Making Queries (21–25)
21. *"Hiring a unified software + embedded hardware studio vs separate frontend and firmware vendors"*
22. *"Custom-engineered web operations portal vs off-the-shelf no-code templates for manufacturing"*
23. *"Direct engineer-to-founder collaboration vs traditional agency account management"*
24. *"Deterministic Python + LLM document pipelines vs unverified autonomous AI agents"*
25. *"What deliverables should be included in a production software and firmware handover?"*
