import test from 'node:test';
import assert from 'node:assert/strict';
import http, { type Server } from 'node:http';
import { createApp } from './server.ts';

async function withTestServer(
  options: Parameters<typeof createApp>[0],
  fn: (baseUrl: string, ctx: ReturnType<typeof createApp>) => Promise<void>
) {
  const ctx = createApp(options);
  const server: Server = await new Promise((resolve) => {
    const s = ctx.app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await fn(baseUrl, ctx);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('POST /api/inquiries rejects invalid submissions with 400 and fieldErrors', async () => {
  await withTestServer({}, async (baseUrl, ctx) => {
    const response = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'bad-email',
        serviceArea: '',
        projectSummary: 'Short',
      }),
    });

    assert.equal(response.status, 400);
    const data = (await response.json()) as {
      error: string;
      fieldErrors: Record<string, string>;
      firstInvalidField: string;
    };
    assert.equal(data.firstInvalidField, 'name');
    assert.ok(data.fieldErrors.name);
    assert.ok(data.fieldErrors.email);
    assert.equal(ctx.inquiries.length, 0);
  });
});

test('POST /api/inquiries rejects honeypot spam submissions with 400', async () => {
  await withTestServer({}, async (baseUrl, ctx) => {
    const response = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot User',
        email: 'bot@example.com',
        serviceArea: 'Web & Mobile Application',
        projectSummary: 'Automated spam payload that fills the hidden companyWebsite input.',
        companyWebsite: 'https://spam-link.example',
      }),
    });

    assert.equal(response.status, 400);
    assert.equal(ctx.inquiries.length, 0);
  });
});

test('POST /api/inquiries records valid inquiry and returns honest mailto-required deliveryMode when no webhook is set', async () => {
  await withTestServer({}, async (baseUrl, ctx) => {
    const response = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Meera Desai',
        email: 'meera@desai-industries.in',
        organization: 'Desai Industries',
        serviceArea: 'Web & Mobile Application',
        budgetRange: 'Full Product Build',
        timeline: 'Starting within 2–4 weeks',
        projectSummary: 'Building an internal production scheduling and inventory portal for two factories.',
      }),
    });

    assert.equal(response.status, 201);
    const data = (await response.json()) as {
      status: string;
      deliveryMode: string;
      mailtoUrl: string;
      inquiryId: string;
    };
    assert.equal(data.status, 'validated');
    assert.equal(data.deliveryMode, 'mailto-required');
    assert.ok(data.mailtoUrl.startsWith('mailto:info@skyars.com'));
    assert.equal(ctx.inquiries.length, 1);
    assert.equal(ctx.inquiries[0].payload.organization, 'Desai Industries');
  });
});

test('POST /api/inquiries forwards to configured webhook and returns deliveryMode: webhook', async () => {
  const receivedPayloads: unknown[] = [];
  const webhookServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      receivedPayloads.push(JSON.parse(raw));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
  });

  await new Promise<void>((resolve) => webhookServer.listen(0, '127.0.0.1', () => resolve()));
  const whAddress = webhookServer.address();
  const whPort = typeof whAddress === 'object' && whAddress ? whAddress.port : 0;

  try {
    await withTestServer(
      { webhookUrl: `http://127.0.0.1:${whPort}/webhook` },
      async (baseUrl, ctx) => {
        const response = await fetch(`${baseUrl}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Vikram Gohil',
            email: 'vikram@gohiltech.in',
            organization: 'Gohil Tech',
            serviceArea: 'Connected Hardware / IoT System',
            budgetRange: 'Focused Prototype / Small Engagement',
            timeline: 'Immediate priority',
            projectSummary: 'ESP32 Modbus sensor gateway with real-time MQTT telemetry dashboard.',
          }),
        });

        assert.equal(response.status, 201);
        const data = (await response.json()) as { deliveryMode: string; inquiryId: string };
        assert.equal(data.deliveryMode, 'webhook');
        assert.equal(ctx.inquiries.length, 1);
        assert.equal(receivedPayloads.length, 1);
      }
    );
  } finally {
    await new Promise<void>((resolve) => webhookServer.close(() => resolve()));
  }
});

test('POST /api/applications validates URL and returns 502 if configured webhook fails (never false success)', async () => {
  await withTestServer(
    { webhookUrl: 'http://127.0.0.1:1/unreachable-webhook', webhookTimeoutMs: 1500 },
    async (baseUrl, ctx) => {
      const response = await fetch(`${baseUrl}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Nikhil Parmar',
          email: 'nikhil@example.com',
          roleTitle: 'IoT & Embedded Systems Intern',
          portfolioUrl: 'https://github.com/nikhilparmar',
          experienceNote: 'Built a solar inverter telemetry logger using ESP32 and Modbus RTU.',
        }),
      });

      assert.equal(response.status, 502);
      const data = (await response.json()) as { error: string; mailtoUrl: string };
      assert.ok(data.error.includes('info@skyars.com'));
      assert.ok(data.mailtoUrl.startsWith('mailto:info@skyars.com'));
      assert.equal(ctx.applications.length, 0);
    }
  );
});

test('Duplicate submission guard returns 409 for identical rapid submissions while allowing distinct submissions', async () => {
  await withTestServer({ duplicateWindowMs: 5000 }, async (baseUrl, ctx) => {
    const payload = {
      name: 'Duplicate Test',
      email: 'dup@example.com',
      serviceArea: 'Web & Mobile Application',
      projectSummary: 'Testing duplicate submission protection across identical payloads.',
    };

    const r1 = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const r2 = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    assert.equal(r1.status, 201);
    assert.equal(r2.status, 409);
    const dupBody = (await r2.json()) as { duplicate: boolean; mailtoUrl: string };
    assert.equal(dupBody.duplicate, true);
    assert.ok(dupBody.mailtoUrl.startsWith('mailto:info@skyars.com'));
    assert.equal(ctx.inquiries.length, 1);
  });
});

test('Rate limiter returns 429 when submissions exceed rateLimitMaxPerMinute', async () => {
  await withTestServer({ rateLimitMaxPerMinute: 2, duplicateWindowMs: 0 }, async (baseUrl) => {
    const validPayload = {
      name: 'Rate Test',
      email: 'ratetest@example.com',
      serviceArea: 'Web & Mobile Application',
      projectSummary: 'Testing rate limit enforcement across repeated requests.',
    };

    const r1 = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });
    const r2 = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });
    const r3 = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    assert.equal(r1.status, 201);
    assert.equal(r2.status, 201);
    assert.equal(r3.status, 429);
  });
});

test('GET /api/health returns minimal status without leaking internal configuration and includes security headers', async () => {
  await withTestServer({ webhookUrl: 'https://secret-webhook.example/hook' }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    const body = (await res.json()) as Record<string, unknown>;
    assert.deepEqual(body, { status: 'ok' });
    assert.equal('webhookConfigured' in body, false);
  });
});

test('Route-aware HTML handler serves SSR HTML, unique canonicals/titles, 301 redirects, and real 404 statuses without homepage canonical', async () => {
  await withTestServer({ enableRouteHtml: true, trustProxy: true }, async (baseUrl) => {
    // 1. Indexable routes return 200 with route-specific title, canonical, JSON-LD, and SSR <h1>
    const routeExpectations = [
      {
        path: '/',
        title: 'Skyars — Software, IoT &amp; Applied AI Engineering',
        canonical: 'https://skyars.com/',
        headingSnippet: 'Software, connected hardware,',
      },
      {
        path: '/services',
        title: 'Services &amp; Capabilities — Skyars Engineering',
        canonical: 'https://skyars.com/services',
        headingSnippet: 'Practical engineering across',
      },
      {
        path: '/about',
        title: 'About &amp; Engineering Process — Skyars',
        canonical: 'https://skyars.com/about',
        headingSnippet: 'Rooted in Bhavnagar.',
      },
      {
        path: '/careers',
        title: 'Careers &amp; Engineering Internships — Skyars',
        canonical: 'https://skyars.com/careers',
        headingSnippet: 'Early-career engineering',
      },
      {
        path: '/contact',
        title: 'Start a Project Conversation — Skyars',
        canonical: 'https://skyars.com/contact',
        headingSnippet: 'Tell us what you are',
      },
      {
        path: '/privacy',
        title: 'Privacy &amp; Data Handling — Skyars',
        canonical: 'https://skyars.com/privacy',
        headingSnippet: 'Transparent data handling for',
      },
    ];

    for (const item of routeExpectations) {
      const res = await fetch(`${baseUrl}${item.path}`);
      assert.equal(res.status, 200, `Expected 200 for ${item.path}`);
      const html = await res.text();
      assert.ok(html.includes(`<title>${item.title}</title>`), `Missing route title on ${item.path}`);
      assert.ok(
        html.includes(`<link rel="canonical" href="${item.canonical}" />`),
        `Missing route canonical on ${item.path}`
      );
      assert.ok(
        html.includes('<meta name="robots" content="index, follow" />'),
        `Missing index, follow robots tag on ${item.path}`
      );
      assert.ok(
        html.includes(item.headingSnippet),
        `Missing server-rendered heading content "${item.headingSnippet}" on ${item.path}`
      );
      assert.ok(
        html.includes('"@graph"'),
        `Missing @graph JSON-LD structured data on ${item.path}`
      );
    }

    // Legacy .in and www hosts permanently redirect to the primary .com host, preserving path and query.
    const legacyHostResponse = await fetch(`${baseUrl}/services`, {
      headers: { 'x-forwarded-host': 'skyars.in' },
      redirect: 'manual',
    });
    assert.equal(legacyHostResponse.status, 301);
    assert.equal(legacyHostResponse.headers.get('location'), 'https://skyars.com/services');

    const wwwResponse = await fetch(`${baseUrl}/contact?source=www`, {
      headers: { 'x-forwarded-host': 'www.skyars.com' },
      redirect: 'manual',
    });
    assert.equal(wwwResponse.status, 301);
    assert.equal(wwwResponse.headers.get('location'), 'https://skyars.com/contact?source=www');

    // The primary sitemap and its robots.txt declaration must be publicly served.
    const sitemapResponse = await fetch(`${baseUrl}/sitemap.xml`);
    const robotsResponse = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(sitemapResponse.status, 200);
    assert.equal(robotsResponse.status, 200);
    const [sitemap, robots] = await Promise.all([
      sitemapResponse.text(),
      robotsResponse.text(),
    ]);
    assert.ok(sitemap.includes('<loc>https://skyars.com/</loc>'));
    assert.equal(sitemap.includes('https://skyars.in/'), false);
    assert.ok(robots.includes('Sitemap: https://skyars.com/sitemap.xml'));
    assert.equal(robots.includes('skyars.in/sitemap'), false);

    // 2. Legacy /process route returns 301 redirect to /about#process
    const processRedirect = await fetch(`${baseUrl}/process`, { redirect: 'manual' });
    assert.equal(processRedirect.status, 301);
    assert.equal(processRedirect.headers.get('location'), '/about#process');

    // 3. Trailing slash /services/ returns 301 redirect to /services
    const slashRedirect = await fetch(`${baseUrl}/services/`, { redirect: 'manual' });
    assert.equal(slashRedirect.status, 301);
    assert.equal(slashRedirect.headers.get('location'), '/services');

    // 4. Unknown page route returns real HTTP 404 with noindex, nofollow, no canonical link, and NotFoundPage markup
    const unknownRes = await fetch(`${baseUrl}/non-existent-route`);
    assert.equal(unknownRes.status, 404);
    const unknownHtml = await unknownRes.text();
    assert.ok(unknownHtml.includes('<meta name="robots" content="noindex, nofollow" />'));
    assert.equal(unknownHtml.includes('rel="canonical"'), false);
    assert.equal(unknownHtml.includes('property="og:url"'), false);
    assert.ok(unknownHtml.includes('This route does not exist on'));
    assert.ok(unknownHtml.includes('/non-existent-route'));

    // 5. Missing static asset returns real HTTP 404 (not SPA HTML)
    const missingAsset = await fetch(`${baseUrl}/assets/does-not-exist.png`);
    assert.equal(missingAsset.status, 404);

    // 6. Unknown API endpoint returns real HTTP 404 JSON
    const missingApi = await fetch(`${baseUrl}/api/unknown-endpoint`);
    assert.equal(missingApi.status, 404);
  });
});

