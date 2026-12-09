import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import {
  validateProjectInquiry,
  validateCareerApplication,
  buildProjectInquiryMailto,
  buildCareerApplicationMailto,
  filterCareerOpenings,
  isValidHttpUrl,
} from './inquiryValidation.ts';
import {
  CAREER_OPENINGS,
  ENGINEERING_FAQS,
  NAV_ITEMS,
  PAGE_METADATA,
  SERVICES,
  getPageMetadataForHostname,
} from '../content/site.ts';
import { resolveRouteLocation } from '../router/Router.tsx';
import {
  buildRouteStructuredData,
  injectRouteHeadAndBodyHtml,
} from '../seo/structuredData.ts';
import {
  REPLAY_VIEWPORT,
  REPLAY_VIEWPORT_HERO,
  REPLAY_VIEWPORT_ITEM,
  computeClampedTiltRadians,
} from '../motion/variants.ts';
import {
  FLIGHTLINE_SVG_PATHS,
  parseFlightlineSvgGrammar,
} from '../components/brand/FlightlineMark.tsx';
import {
  MAX_ALLOWED_TILT_DEG,
  createShapesFromFlightlinePath,
  validateFlightlineSafeBounds,
} from '../components/visual/FlightlineScene.tsx';
import { CONDUIT_PATH_D } from '../sections/SignalInterlude.tsx';

test('validateProjectInquiry rejects empty or short inputs and returns firstInvalidField', () => {
  const result = validateProjectInquiry({
    name: 'A',
    email: 'invalid-email',
    organization: '',
    serviceArea: '',
    budgetRange: 'Full Product Build',
    timeline: 'Immediate priority',
    projectSummary: 'Too short',
  });

  assert.equal(result.valid, false);
  assert.equal(result.firstInvalidField, 'name');
  assert.ok(result.fieldErrors.name);
  assert.ok(result.fieldErrors.email);
  assert.ok(result.fieldErrors.serviceArea);
  assert.ok(result.fieldErrors.projectSummary);
});

test('validateProjectInquiry accepts a complete valid project inquiry including organization', () => {
  const result = validateProjectInquiry({
    name: 'Rohan Patel',
    email: 'rohan@patelmanufacturing.in',
    organization: 'Patel Manufacturing Pvt Ltd',
    serviceArea: 'Connected Hardware / IoT System',
    budgetRange: 'Focused Prototype / Small Engagement',
    timeline: 'Starting within 2–4 weeks',
    projectSummary: 'We need an ESP32 telemetry system for three shop-floor furnaces with a web dashboard.',
  });

  assert.equal(result.valid, true);
  assert.equal(result.firstInvalidField, null);
  assert.deepEqual(result.fieldErrors, {});
});

test('validateCareerApplication validates URL protocol and project experience note', () => {
  const invalid = validateCareerApplication({
    fullName: 'Aarav Shah',
    email: 'aarav@example.com',
    roleTitle: 'IoT & Embedded Systems Intern',
    portfolioUrl: 'ftp://invalid-protocol.com',
    experienceNote: 'Built a small board.',
  });

  assert.equal(invalid.valid, false);
  assert.equal(invalid.firstInvalidField, 'portfolioUrl');
  assert.ok(invalid.fieldErrors.portfolioUrl);

  const valid = validateCareerApplication({
    fullName: 'Aarav Shah',
    email: 'aarav@example.com',
    roleTitle: 'IoT & Embedded Systems Intern',
    portfolioUrl: 'https://github.com/aaravshah',
    experienceNote: 'Designed and programmed an ESP32-based water level sensor with MQTT telemetry.',
  });

  assert.equal(valid.valid, true);
  assert.equal(valid.firstInvalidField, null);
});

test('buildProjectInquiryMailto and buildCareerApplicationMailto include all submitted fields', () => {
  const inquiryMailto = buildProjectInquiryMailto({
    name: 'Karan Mehta',
    email: 'karan@mehtalogistics.in',
    organization: 'Mehta Logistics',
    serviceArea: 'Web & Mobile Application',
    budgetRange: 'Full Product Build',
    timeline: 'Starting within 2–4 weeks',
    projectSummary: 'Need a dispatch portal and driver companion app.',
  });

  assert.ok(inquiryMailto.startsWith('mailto:info@skyars.com?subject='));
  assert.ok(decodeURIComponent(inquiryMailto).includes('Mehta Logistics'));
  assert.ok(decodeURIComponent(inquiryMailto).includes('karan@mehtalogistics.in'));

  const careerMailto = buildCareerApplicationMailto({
    fullName: 'Priya Gohil',
    email: 'priya@example.com',
    roleTitle: 'Python & Workflow Automation Intern',
    portfolioUrl: 'https://github.com/priyagohil',
    experienceNote: 'Built FastAPI document OCR pipeline.',
  });

  assert.ok(careerMailto.startsWith('mailto:info@skyars.com?subject='));
  assert.ok(decodeURIComponent(careerMailto).includes('https://github.com/priyagohil'));
});

test('filterCareerOpenings filters by category accurately', () => {
  assert.equal(filterCareerOpenings(CAREER_OPENINGS, 'All').length, 4);
  assert.equal(filterCareerOpenings(CAREER_OPENINGS, 'Hardware & IoT').length, 1);
  assert.equal(
    filterCareerOpenings(CAREER_OPENINGS, 'Hardware & IoT')[0].id,
    'iot-embedded-intern'
  );
});

test('isValidHttpUrl accepts only http and https URLs', () => {
  assert.equal(isValidHttpUrl('https://github.com/skyars'), true);
  assert.equal(isValidHttpUrl('http://skyars.com'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('not-a-url'), false);
});

test('resolveRouteLocation maps canonical multi-page routes, trailing slashes, legacy hashes, and unknown 404 paths', () => {
  assert.equal(resolveRouteLocation('/', '').routeKey, '/');
  assert.equal(resolveRouteLocation('/services', '').routeKey, '/services');
  assert.equal(resolveRouteLocation('/services/', '').routeKey, '/services');
  assert.equal(resolveRouteLocation('/about', '').routeKey, '/about');
  assert.equal(resolveRouteLocation('/careers', '').routeKey, '/careers');
  assert.equal(resolveRouteLocation('/contact', '?service=Web+%26+Mobile+Application').routeKey, '/contact');
  assert.equal(resolveRouteLocation('/privacy', '').routeKey, '/privacy');

  // Legacy single-page hash links on "/" map cleanly to their new multi-page routes
  const legacyServices = resolveRouteLocation('/', '', '#services');
  assert.equal(legacyServices.routeKey, '/services');
  assert.equal(legacyServices.hash, '');

  const legacyProcess = resolveRouteLocation('/', '', '#process');
  assert.equal(legacyProcess.routeKey, '/about');
  assert.equal(legacyProcess.hash, '#process');

  const processAlias = resolveRouteLocation('/process', '');
  assert.equal(processAlias.routeKey, '/about');
  assert.equal(processAlias.hash, '#process');

  // Unknown routes resolve to /404 while preserving pathname
  const unknown = resolveRouteLocation('/non-existent-page', '');
  assert.equal(unknown.routeKey, '/404');
  assert.equal(unknown.pathname, '/non-existent-page');
});

test('PAGE_METADATA and NAV_ITEMS define unique SEO titles, descriptions, canonical URLs, and GEO service fields', () => {
  const routes = ['/', '/services', '/about', '/careers', '/contact', '/privacy', '/404'] as const;
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const r of routes) {
    const meta = PAGE_METADATA[r];
    assert.ok(meta.title.length >= 25, `Expected descriptive title for ${r}`);
    assert.ok(meta.description.length >= 70, `Expected descriptive meta description for ${r}`);
    if (r === '/404') {
      assert.equal(meta.canonicalUrl, '', '404 route must not declare a canonicalUrl');
    } else {
      assert.ok(
        meta.canonicalUrl.startsWith('https://skyars.com/'),
        `Expected canonicalUrl starting with https://skyars.com/ for ${r}`
      );
    }
    titles.add(meta.title);
    descriptions.add(meta.description);
  }

  assert.equal(titles.size, routes.length, 'Every route must have a unique page title');
  assert.equal(descriptions.size, routes.length, 'Every route must have a unique meta description');
  assert.equal(PAGE_METADATA['/404'].robots, 'noindex, nofollow');
  assert.equal(
    getPageMetadataForHostname(PAGE_METADATA['/services'], 'skyars.com').canonicalUrl,
    'https://skyars.com/services'
  );
  assert.equal(
    getPageMetadataForHostname(PAGE_METADATA['/services'], 'www.skyars.com').canonicalUrl,
    'https://skyars.com/services'
  );
  assert.equal(
    getPageMetadataForHostname(PAGE_METADATA['/services'], 'untrusted.example').canonicalUrl,
    'https://skyars.com/services'
  );
  assert.equal(getPageMetadataForHostname(PAGE_METADATA['/404'], 'skyars.com').canonicalUrl, '');
  assert.equal(NAV_ITEMS.length, 5);
  assert.equal(SERVICES.length, 4);
  assert.ok(ENGINEERING_FAQS.length >= 5);

  for (const service of SERVICES) {
    assert.ok(service.suitableFor.length >= 40, `Expected suitableFor on ${service.id}`);
    assert.ok(service.startingRequirements.length >= 40, `Expected startingRequirements on ${service.id}`);
    assert.ok(service.operationalSafeguards.length >= 40, `Expected operationalSafeguards on ${service.id}`);
  }
});

test('buildRouteStructuredData and injectRouteHeadAndBodyHtml emit valid route-specific Schema.org @graph and head tags', () => {
  const servicesSchema = buildRouteStructuredData('/services', PAGE_METADATA['/services']) as {
    '@context': string;
    '@graph': Array<Record<string, unknown>>;
  };
  assert.equal(servicesSchema['@context'], 'https://schema.org');
  const types = servicesSchema['@graph'].map((n) => n['@type']);
  assert.ok(types.includes('Organization'));
  assert.equal(types.includes('ProfessionalService'), false);
  assert.equal(types.includes('FAQPage'), false);
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('WebPage'));
  assert.ok(types.includes('BreadcrumbList'));
  assert.ok(types.includes('Service'));

  const aboutSchema = buildRouteStructuredData('/about', PAGE_METADATA['/about']) as {
    '@graph': Array<Record<string, unknown>>;
  };
  assert.ok(aboutSchema['@graph'].some((n) => n['@type'] === 'AboutPage'));

  const contactSchema = buildRouteStructuredData('/contact', PAGE_METADATA['/contact']) as {
    '@graph': Array<Record<string, unknown>>;
  };
  assert.ok(contactSchema['@graph'].some((n) => n['@type'] === 'ContactPage'));

  const privacySchema = buildRouteStructuredData('/privacy', PAGE_METADATA['/privacy']) as {
    '@graph': Array<Record<string, unknown>>;
  };
  assert.ok(privacySchema['@graph'].some((n) => n['@type'] === 'BreadcrumbList'));

  const indexTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const injectedServicesHtml = injectRouteHeadAndBodyHtml(
    indexTemplate,
    PAGE_METADATA['/services'],
    '/services',
    '<h1>Practical engineering across software, hardware, and automation.</h1>'
  );
  assert.ok(injectedServicesHtml.includes('<title>Services &amp; Capabilities — Skyars Engineering</title>'));
  assert.ok(injectedServicesHtml.includes('<link rel="canonical" href="https://skyars.com/services" />'));
  assert.ok(injectedServicesHtml.includes('<div id="root"><h1>Practical engineering across software, hardware, and automation.</h1></div>'));

  // Verify 404 injected HTML strips <link rel="canonical"> and og:url so it never canonicalizes to "/"
  const injected404Html = injectRouteHeadAndBodyHtml(
    indexTemplate,
    PAGE_METADATA['/404'],
    '/404',
    '<h1>This route does not exist on skyars.com.</h1>'
  );
  assert.equal(injected404Html.includes('rel="canonical"'), false);
  assert.equal(injected404Html.includes('property="og:url"'), false);
  assert.ok(injected404Html.includes('<meta name="robots" content="noindex, nofollow" />'));
});

test('computeClampedTiltRadians clamps pointer offset to ±maxDegrees in radians', () => {
  const maxDeg = 2.4;
  const maxRad = (maxDeg * Math.PI) / 180;

  assert.equal(computeClampedTiltRadians(0, maxDeg), 0);

  const posClamp = computeClampedTiltRadians(5, maxDeg);
  const negClamp = computeClampedTiltRadians(-5, maxDeg);
  assert.ok(Math.abs(posClamp - maxRad) < 1e-6);
  assert.ok(Math.abs(negClamp + maxRad) < 1e-6);
});

test('FLIGHTLINE_SVG_PATHS defines valid canonical M/C/Z paths inside the safe stage and validates 3D bounds with rotation clearance', () => {
  const entries = Object.entries(FLIGHTLINE_SVG_PATHS);
  assert.ok(entries.length >= 12);

  // Build actual extruded 3D bounding box from all 6 fill paths and verify validateFlightlineSafeBounds
  const group = new THREE.Group();

  for (const [key, pathStr] of entries) {
    const commands = parseFlightlineSvgGrammar(pathStr);
    assert.ok(commands.length >= 2, `Expected commands in ${key}`);
    assert.equal(commands[0].type, 'M', `Expected ${key} to start with M`);

    for (const cmd of commands) {
      if (cmd.type === 'M') {
        assert.ok(
          cmd.x >= 55 && cmd.x <= 305,
          `${key} M.x=${cmd.x} outside canonical wing safe X bounds (55..305)`
        );
        assert.ok(
          cmd.y >= 30 && cmd.y <= 440,
          `${key} M.y=${cmd.y} outside canonical wing safe Y bounds (30..440)`
        );
      } else if (cmd.type === 'C') {
        assert.ok(
          cmd.x >= 55 && cmd.x <= 305,
          `${key} C.x=${cmd.x} outside canonical wing safe X bounds (55..305)`
        );
        assert.ok(
          cmd.y >= 30 && cmd.y <= 440,
          `${key} C.y=${cmd.y} outside canonical wing safe Y bounds (30..440)`
        );
      }
    }

    if (key.endsWith('Fill')) {
      assert.equal(commands[commands.length - 1].type, 'Z', `Expected ${key} to close with Z`);
      const shapes = createShapesFromFlightlinePath(pathStr);
      assert.ok(shapes.length >= 1, `Expected THREE.Shape for ${key}`);
      const geom = new THREE.ExtrudeGeometry(shapes, { depth: 0.018, bevelEnabled: false });
      group.add(new THREE.Mesh(geom));
    }
  }

  const fittedBox = new THREE.Box3().setFromObject(group);
  const boundsResult = validateFlightlineSafeBounds(fittedBox, MAX_ALLOWED_TILT_DEG);
  assert.equal(boundsResult.valid, true, '3D extruded wing must stay inside SAFE_STAGE_MIN_X..SAFE_STAGE_MAX_X and clear the callout rail');
  assert.ok(boundsResult.maxX <= boundsResult.safeMaxX, 'Wing maxX must not exceed safeMaxX');
  assert.ok(boundsResult.maxX < boundsResult.calloutRailX, 'Wing maxX must stay strictly left of calloutRailX');

  // Verify that an out-of-bounds box encroaching on SAFE_STAGE_MAX_X fails validation
  const encroachingBox = fittedBox.clone();
  encroachingBox.max.x = boundsResult.safeMaxX + 0.15;
  assert.equal(validateFlightlineSafeBounds(encroachingBox, MAX_ALLOWED_TILT_DEG).valid, false);

  assert.throws(() => parseFlightlineSvgGrammar('M 10 10 L 20 20'), /Unsupported SVG path command/);
});

test('Viewport reveal policies run once and SignalInterlude conduit knots align with domain nodes', () => {
  assert.equal(REPLAY_VIEWPORT.once, true);
  assert.equal(REPLAY_VIEWPORT_HERO.once, true);
  assert.equal(REPLAY_VIEWPORT_ITEM.once, true);

  // Verify CONDUIT_PATH_D starts at (12, 48), passes through (387, 16) and (773, 48), and ends at (1108, 16)
  assert.ok(CONDUIT_PATH_D.startsWith('M 12 48'));
  assert.ok(CONDUIT_PATH_D.includes('387 16'));
  assert.ok(CONDUIT_PATH_D.includes('773 48'));
  assert.ok(CONDUIT_PATH_D.endsWith('1108 16'));
});

test('Production SVG assets, three-color tokens (#050507, #8B5CF6, #7386D4), sitemap.xml, robots.txt, llms.txt, and OG PNG raster card are valid', () => {
  const rootDir = process.cwd();
  const svgFiles = [
    'public/favicon.svg',
    'public/og-card.svg',
    'public/assets/aistudio/skyars-wing-mark.svg',
  ];

  const fillKeys = [
    'blade1Fill',
    'blade2Fill',
    'blade3Fill',
    'blade4Fill',
    'baseFinFill',
    'sSpineFill',
  ] as const;

  for (const relPath of svgFiles) {
    const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.ok(content.trim().startsWith('<svg'), `${relPath} must start with <svg`);
    assert.ok(content.trim().endsWith('</svg>'), `${relPath} must end with </svg>`);
    assert.ok(content.includes('#7386D4'), `${relPath} must incorporate Aether Iris #7386D4`);

    // Ensure no undefined HTML named entities (only standard XML entities &amp; &lt; &gt; &quot; &apos; or numeric &#...; are valid in XML)
    const entityMatches = content.match(/&([a-zA-Z0-9#]+);/g) || [];
    for (const entity of entityMatches) {
      const inner = entity.slice(1, -1);
      const isValidXmlEntity =
        inner.startsWith('#') ||
        ['amp', 'lt', 'gt', 'quot', 'apos'].includes(inner);
      assert.equal(
        isValidXmlEntity,
        true,
        `${relPath} contains invalid non-XML entity ${entity}`
      );
    }

    // Verify all 6 canonical wing fill paths in static SVG assets match FLIGHTLINE_SVG_PATHS
    for (const fillKey of fillKeys) {
      const canonicalD = FLIGHTLINE_SVG_PATHS[fillKey];
      assert.ok(
        content.includes(canonicalD),
        `${relPath} is out of sync with canonical FLIGHTLINE_SVG_PATHS.${fillKey}`
      );
    }
  }

  // Verify three-color token system in src/styles/tokens.css
  const tokensCss = fs.readFileSync(path.join(rootDir, 'src/styles/tokens.css'), 'utf8');
  assert.ok(tokensCss.includes('--color-void: #050507;'));
  assert.ok(tokensCss.includes('--color-brand-purple: #8B5CF6;'));
  assert.ok(tokensCss.includes('--color-aether-iris: #7386D4;'));
  assert.ok(tokensCss.includes('--color-iris-soft: rgba(115, 134, 212, 0.12);'));
  assert.ok(tokensCss.includes('--color-iris-border: rgba(115, 134, 212, 0.30);'));
  assert.ok(tokensCss.includes('--color-iris-glow: rgba(115, 134, 212, 0.18);'));

  // Verify sitemap.xml and robots.txt list all 6 indexable multi-page routes and explicit crawler rules
  const sitemapXml = fs.readFileSync(path.join(rootDir, 'public/sitemap.xml'), 'utf8');
  const sitemapPaths = ['/', '/services', '/about', '/careers', '/contact', '/privacy'];
  for (const routePath of sitemapPaths) {
    const canonicalUrl = `https://skyars.com${routePath}`;
    assert.ok(sitemapXml.includes(`<loc>${canonicalUrl}</loc>`), `sitemap.xml must include ${canonicalUrl}`);
    assert.equal(
      resolveRouteLocation(routePath).routeKey,
      routePath,
      `Sitemap route ${routePath} must exist in the client router`
    );
  }
  assert.equal(sitemapXml.includes('https://skyars.in/'), false);
  assert.equal(fs.existsSync(path.join(rootDir, 'public/sitemap-skyars-com.xml')), false);

  const vercelConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf8')) as {
    rewrites: Array<{ source: string; destination: string }>;
  };
  assert.deepEqual(vercelConfig.rewrites, [
    { source: '/(.*)', destination: '/index.html' },
  ]);

  const robotsTxt = fs.readFileSync(path.join(rootDir, 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('Sitemap: https://skyars.com/sitemap.xml'));
  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(robotsTxt.includes('Disallow: /api/'));
  for (const routePath of sitemapPaths.filter((routePath) => routePath !== '/')) {
    assert.equal(
      robotsTxt.includes(`Disallow: ${routePath}`),
      false,
      `robots.txt must not block public route ${routePath}`
    );
  }
  assert.equal(robotsTxt.includes('skyars.in/sitemap'), false);
  for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'GPTBot']) {
    assert.ok(robotsTxt.includes(`User-agent: ${agent}`), `robots.txt must configure ${agent}`);
  }

  const llmsTxt = fs.readFileSync(path.join(rootDir, 'public/llms.txt'), 'utf8');
  assert.ok(llmsTxt.includes('# Skyars'));
  assert.ok(llmsTxt.includes('https://skyars.com/services'));
  assert.ok(llmsTxt.includes('https://skyars.com/privacy'));
  assert.ok(llmsTxt.includes('info@skyars.com'));

  // Verify public/og-card.png exists, has a genuine PNG signature, and measures 1200x630
  const ogPngBuf = fs.readFileSync(path.join(rootDir, 'public/og-card.png'));
  assert.equal(
    ogPngBuf.subarray(0, 8).toString('hex'),
    '89504e470d0a1a0a',
    'public/og-card.png must have a valid PNG header signature'
  );
  const pngWidth = ogPngBuf.readUInt32BE(16);
  const pngHeight = ogPngBuf.readUInt32BE(20);
  assert.equal(pngWidth, 1200, 'public/og-card.png width must be 1200px');
  assert.equal(pngHeight, 630, 'public/og-card.png height must be 630px');

  // Verify official lockup PNG exists
  assert.equal(
    fs.existsSync(path.join(rootDir, 'public/assets/aistudio/logo_c23009d2.png')),
    true,
    'Official brand lockup PNG must exist'
  );

  // Verify index.html references https://skyars.com/og-card.png, has valid JSON-LD, and no .md files exist in public/
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('content="https://skyars.com/og-card.png"'));
  assert.ok(indexHtml.includes('property="og:image:type" content="image/png"'));

  const jsonLdMatch = indexHtml.match(
    /<script(?:\s+id="skyars-jsonld")?\s+type="application\/ld\+json">([\s\S]*?)<\/script>/
  );
  assert.ok(jsonLdMatch, 'index.html must include application/ld+json script');
  const parsedJsonLd = JSON.parse(jsonLdMatch[1]);
  assert.equal(parsedJsonLd.name, 'Skyars');
  assert.equal(parsedJsonLd.email, 'info@skyars.com');

  // Ensure no internal .md prompt files remain inside public/
  const checkNoMarkdownInDir = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        checkNoMarkdownInDir(full);
      } else {
        assert.equal(
          entry.name.endsWith('.md'),
          false,
          `Internal markdown file ${full} must not be inside public/`
        );
      }
    }
  };
  checkNoMarkdownInDir(path.join(rootDir, 'public'));
  if (fs.existsSync(path.join(rootDir, 'dist'))) {
    checkNoMarkdownInDir(path.join(rootDir, 'dist'));
  }
});

