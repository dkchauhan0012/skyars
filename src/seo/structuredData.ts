import {
  BHAVNAGAR_FAQS,
  NAV_ITEMS,
  SERVICES,
  SITE_META,
  type AppRoutePath,
  type PageMetaConfig,
} from '../content/site';

export type StructuredRouteKey = AppRoutePath | '/404';

const ORG_ID = `${SITE_META.baseUrl}/#organization`;

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildRouteStructuredData(routeKey: StructuredRouteKey, meta: PageMetaConfig): Record<string, unknown> {
  const siteOrigin = meta.canonicalUrl ? new URL(meta.canonicalUrl).origin : SITE_META.baseUrl;
  const websiteId = `${siteOrigin}/#website`;
  const organizationNode = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_META.brandName,
    url: `${SITE_META.baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_META.baseUrl}/assets/aistudio/logo_c23009d2.png`,
    },
    image: `${SITE_META.baseUrl}/og-card.png`,
    description:
      'Skyars is a technology agency and product engineering studio in Bhavnagar, Gujarat, India building custom web and mobile applications, connected IoT hardware systems, and practical AI workflow automation.',
    slogan: SITE_META.tagline,
    email: SITE_META.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bhavnagar',
      addressRegion: 'Gujarat',
      addressCountry: 'IN',
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: 'Gujarat, India',
      },
      {
        '@type': 'Country',
        name: 'India',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support and project inquiries',
      email: SITE_META.email,
      availableLanguage: ['English', 'Hindi', 'Gujarati'],
    },
    knowsAbout: [
      'Web Application Development',
      'Cross-Platform Mobile App Development',
      'Embedded Systems and IoT Firmware (ESP32, STM32)',
      'MQTT and Industrial Sensor Telemetry',
      'Applied AI and Workflow Automation',
      'Rapid MVP Prototyping and System Architecture',
    ],
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${siteOrigin}/`,
    name: SITE_META.brandName,
    description: SITE_META.heroSubheadline,
    publisher: {
      '@id': ORG_ID,
    },
    inLanguage: 'en-IN',
  };

  if (routeKey === '/404') {
    return {
      '@context': 'https://schema.org',
      '@graph': [organizationNode, websiteNode],
    };
  }

  const pageType =
    routeKey === '/about'
      ? 'AboutPage'
      : routeKey === '/contact'
        ? 'ContactPage'
        : 'WebPage';

  const webpageId = `${meta.canonicalUrl}#webpage`;
  const breadcrumbId = `${meta.canonicalUrl}#breadcrumb`;

  const webpageNode: Record<string, unknown> = {
    '@type': pageType,
    '@id': webpageId,
    url: meta.canonicalUrl,
    name: meta.title,
    description: meta.description,
    isPartOf: {
      '@id': websiteId,
    },
    about: {
      '@id': ORG_ID,
    },
    inLanguage: 'en-IN',
  };

  const graph: Record<string, unknown>[] = [organizationNode, websiteNode, webpageNode];

  // BreadcrumbList for sub-routes
  if (routeKey !== '/') {
    const navMatch = NAV_ITEMS.find((item) => item.href === routeKey);
    const currentLabel = navMatch
      ? navMatch.label
      : routeKey === '/privacy'
        ? 'Privacy & Data Handling'
        : routeKey === '/software-company-in-bhavnagar'
          ? 'Software Company in Bhavnagar'
          : meta.title;
    webpageNode.breadcrumb = { '@id': breadcrumbId };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteOrigin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: currentLabel,
          item: meta.canonicalUrl,
        },
      ],
    });
  }

  // Service entities on Home and Services routes
  if (routeKey === '/' || routeKey === '/services') {
    for (const service of SERVICES) {
      graph.push({
        '@type': 'Service',
        '@id': `${siteOrigin}/services#${service.id}`,
        name: service.title,
        serviceType: service.serviceAreaOption,
        description: `${service.summary} ${service.benefit}`,
        url: `${siteOrigin}/services#${service.id}`,
        provider: {
          '@id': ORG_ID,
        },
        areaServed: {
          '@type': 'Country',
          name: 'India',
        },
        audience: {
          '@type': 'BusinessAudience',
          audienceType: service.suitableFor,
        },
      });
    }
  }

  // Local business + FAQ entities for the Bhavnagar location landing page
  if (routeKey === '/software-company-in-bhavnagar') {
    graph.push({
      '@type': 'ProfessionalService',
      '@id': `${meta.canonicalUrl}#localbusiness`,
      name: SITE_META.brandName,
      description:
        'Skyars is a software company in Bhavnagar, Gujarat, India. We build custom web applications, mobile apps, connected IoT systems, and AI workflow automation for local businesses.',
      url: meta.canonicalUrl,
      email: SITE_META.email,
      image: `${SITE_META.baseUrl}/og-card.png`,
      parentOrganization: { '@id': ORG_ID },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bhavnagar',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      areaServed: [
        { '@type': 'City', name: 'Bhavnagar' },
        { '@type': 'AdministrativeArea', name: 'Gujarat, India' },
        { '@type': 'Country', name: 'India' },
      ],
      knowsAbout: [
        'Software development in Bhavnagar',
        'Web application development',
        'Mobile app development',
        'IoT and embedded systems',
        'AI and workflow automation',
      ],
    });

    graph.push({
      '@type': 'FAQPage',
      '@id': `${meta.canonicalUrl}#faq`,
      mainEntity: BHAVNAGAR_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

/**
 * Pure server/test helper that injects route-specific head metadata and JSON-LD
 * into index.html, and optionally injects SSR-rendered markup into <div id="root">.
 */
export function injectRouteHeadAndBodyHtml(
  templateHtml: string,
  meta: PageMetaConfig,
  routeKey: StructuredRouteKey,
  renderedAppHtml = ''
): string {
  const safeTitle = escapeHtmlAttribute(meta.title);
  const safeDesc = escapeHtmlAttribute(meta.description);
  const safeCanonical = escapeHtmlAttribute(meta.canonicalUrl);
  const safeRobots = escapeHtmlAttribute(meta.robots ?? 'index, follow');

  const structuredData = buildRouteStructuredData(routeKey, meta);
  const jsonLdString = JSON.stringify(structuredData);

  let html = templateHtml;

  // Replace <title>...</title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  // Replace meta robots
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );

  // Replace or remove canonical link and og:url (404 pages must never claim a canonical URL)
  if (routeKey === '/404' || !safeCanonical) {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '');
    html = html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, '');
  } else {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    );
  }

  // Replace Open Graph title & description
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );

  // Replace Twitter title & description
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  // Replace JSON-LD script block
  html = html.replace(
    /<script(?:\s+id="skyars-jsonld")?\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script id="skyars-jsonld" type="application/ld+json">${jsonLdString}</script>`
  );

  // Inject SSR rendered HTML inside <div id="root"></div> if provided
  if (renderedAppHtml) {
    html = html.replace(
      /<div\s+id="root"\s*><\/div>/i,
      () => `<div id="root">${renderedAppHtml}</div>`
    );
  }

  return html;
}
