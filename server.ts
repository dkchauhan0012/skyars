import 'dotenv/config';
import fs from 'node:fs';
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './src/App.tsx';
import { resolveRouteLocation } from './src/router/Router.tsx';
import { getPageMetadataForHostname } from './src/content/site.ts';
import { injectRouteHeadAndBodyHtml } from './src/seo/structuredData.ts';
import {
  validateProjectInquiry,
  validateCareerApplication,
  buildProjectInquiryMailto,
  buildCareerApplicationMailto,
  type ProjectInquiryInput,
  type CareerApplicationInput,
} from './src/utils/inquiryValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface StoredRecord<T> {
  id: string;
  createdAt: string;
  payload: T;
  deliveryMode: 'webhook' | 'mailto-required';
}

export interface ServerOptions {
  webhookUrl?: string;
  webhookTimeoutMs?: number;
  rateLimitMaxPerMinute?: number;
  duplicateWindowMs?: number;
  trustProxy?: boolean | number | string;
  enableRouteHtml?: boolean;
  transformHtmlTemplate?: (url: string, html: string) => Promise<string>;
}

const STATIC_ASSET_EXTENSION_PATTERN =
  /\.(?:png|jpe?g|svg|webp|gif|ico|css|js|mjs|map|json|xml|txt|woff2?|ttf|otf|eot|mp4|webm|pdf|md)$/i;

export function registerHtmlRouteHandler(
  app: Express,
  options: {
    templatePath?: string;
    transformHtmlTemplate?: (url: string, html: string) => Promise<string>;
  } = {}
): void {
  const defaultTemplatePath =
    options.templatePath ?? path.resolve(__dirname, 'index.html');

  app.get('*', async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Do not intercept Vite internal endpoints or source module requests in dev
      if (
        req.path.startsWith('/@') ||
        req.path.startsWith('/__vite') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/')
      ) {
        next();
        return;
      }

      // Missing static assets with file extensions must return a real HTTP 404, never the SPA HTML shell
      if (STATIC_ASSET_EXTENSION_PATTERN.test(req.path)) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }

      const rawSearch = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      const resolved = resolveRouteLocation(req.path, rawSearch);

      // Canonical 301 redirect for legacy routes (/process -> /about#process) and trailing slashes (/services/ -> /services)
      if (resolved.redirectTo) {
        res.redirect(301, resolved.redirectTo);
        return;
      }

      let templateHtml = fs.readFileSync(defaultTemplatePath, 'utf8');
      if (options.transformHtmlTemplate) {
        templateHtml = await options.transformHtmlTemplate(req.originalUrl, templateHtml);
      }

      const renderedAppHtml = renderToString(
        React.createElement(App, {
          initialUrl: {
            pathname: resolved.pathname,
            search: resolved.search,
          },
        })
      );

      const routeMeta = getPageMetadataForHostname(resolved.meta, req.hostname);
      const finalHtml = injectRouteHeadAndBodyHtml(
        templateHtml,
        routeMeta,
        resolved.routeKey,
        renderedAppHtml
      );

      const statusCode = resolved.routeKey === '/404' ? 404 : 200;
      res
        .status(statusCode)
        .set('Content-Type', 'text/html; charset=utf-8')
        .send(finalHtml);
    } catch (error) {
      next(error);
    }
  });
}

/**
 * Creates the Skyars Express application.
 * Note: `inquiries` and `applications` are transient in-memory runtime validation buffers
 * (capped at 500 entries) and are not a durable database. Durable lead delivery is handled
 * via `CONTACT_WEBHOOK_URL` or client-side `mailto:info@skyars.com` handoff.
 */
export function createApp(options: ServerOptions = {}): {
  app: Express;
  inquiries: StoredRecord<ProjectInquiryInput>[];
  applications: StoredRecord<CareerApplicationInput>[];
} {
  const app = express();
  const inquiries: StoredRecord<ProjectInquiryInput>[] = [];
  const applications: StoredRecord<CareerApplicationInput>[] = [];

  const rateLimitMax = options.rateLimitMaxPerMinute ?? 20;
  const webhookTimeoutMs = options.webhookTimeoutMs ?? 8000;
  const duplicateWindowMs = options.duplicateWindowMs ?? 60_000;
  const ipBuckets = new Map<string, { count: number; resetAt: number }>();
  const recentFingerprints = new Map<string, { expiresAt: number; mailtoUrl: string }>();

  app.disable('x-powered-by');

  // Configure reverse-proxy trust explicitly when behind a trusted proxy (never blindly by default)
  const resolvedTrustProxy =
    options.trustProxy !== undefined
      ? options.trustProxy
      : process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true'
        ? 1
        : false;
  app.set('trust proxy', resolvedTrustProxy);

  // Baseline security headers compatible with Google Fonts, inline JSON-LD, and preview iframe
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'on');
    next();
  });

  // Permanently consolidate the legacy .in domain and www alias on the primary .com origin.
  app.use((req: Request, res: Response, next: NextFunction) => {
    const hostname = req.hostname.toLowerCase().replace(/\.$/, '');
    if (hostname === 'skyars.in' || hostname === 'www.skyars.in' || hostname === 'www.skyars.com') {
      res.redirect(301, `https://skyars.com${req.originalUrl}`);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  // Handle payload too large or invalid JSON cleanly without leaking stack traces
  app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err && err.type === 'entity.too.large') {
      res.status(413).json({
        error: 'Request payload exceeds the 32KB limit.',
      });
      return;
    }
    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
      res.status(400).json({
        error: 'Malformed JSON request body.',
      });
      return;
    }
    next(err);
  });

  function pruneExpiredBuckets(now: number): void {
    if (ipBuckets.size >= 250) {
      for (const [key, bucket] of ipBuckets.entries()) {
        if (now > bucket.resetAt) {
          ipBuckets.delete(key);
        }
      }
      if (ipBuckets.size > 2000) {
        const oldestKey = ipBuckets.keys().next().value;
        if (oldestKey) {
          ipBuckets.delete(oldestKey);
        }
      }
    }

    if (recentFingerprints.size >= 100) {
      for (const [fp, entry] of recentFingerprints.entries()) {
        if (now > entry.expiresAt) {
          recentFingerprints.delete(fp);
        }
      }
    }
  }

  function checkRateLimit(req: Request, res: Response): boolean {
    const ip = req.ip || 'local';
    const now = Date.now();
    pruneExpiredBuckets(now);

    const current = ipBuckets.get(ip);
    if (!current || now > current.resetAt) {
      ipBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    if (current.count >= rateLimitMax) {
      res.status(429).json({
        error: 'Too many submissions from this address. Please wait a minute or email info@skyars.com directly.',
      });
      return false;
    }
    current.count += 1;
    return true;
  }

  function isDuplicateSubmission(fingerprint: string): { duplicate: boolean; mailtoUrl?: string } {
    if (duplicateWindowMs <= 0) return { duplicate: false };
    const now = Date.now();
    const existing = recentFingerprints.get(fingerprint);
    if (existing && now <= existing.expiresAt) {
      return { duplicate: true, mailtoUrl: existing.mailtoUrl };
    }
    return { duplicate: false };
  }

  function recordSubmissionFingerprint(fingerprint: string, mailtoUrl: string): void {
    if (duplicateWindowMs <= 0) return;
    recentFingerprints.set(fingerprint, {
      expiresAt: Date.now() + duplicateWindowMs,
      mailtoUrl,
    });
  }

  // Minimal health check that does not expose internal configuration or environment state
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
    });
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;

    const body = (req.body ?? {}) as Partial<ProjectInquiryInput> & {
      companyWebsite?: string;
    };

    // Reject automated bots filling the hidden honeypot field
    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      res.status(400).json({
        error: 'Automated submission rejected.',
      });
      return;
    }

    const normalized: ProjectInquiryInput = {
      name: typeof body.name === 'string' ? body.name.trim() : '',
      email: typeof body.email === 'string' ? body.email.trim() : '',
      organization: typeof body.organization === 'string' ? body.organization.trim() : '',
      serviceArea: typeof body.serviceArea === 'string' ? body.serviceArea.trim() : '',
      budgetRange: typeof body.budgetRange === 'string' ? body.budgetRange.trim() : '',
      timeline: typeof body.timeline === 'string' ? body.timeline.trim() : '',
      projectSummary: typeof body.projectSummary === 'string' ? body.projectSummary.trim() : '',
    };

    const validation = validateProjectInquiry(normalized);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the highlighted form fields and try again.',
        fieldErrors: validation.fieldErrors,
        firstInvalidField: validation.firstInvalidField,
      });
      return;
    }

    const mailtoUrl = buildProjectInquiryMailto(normalized);
    const fingerprint = `inq:${normalized.email.toLowerCase()}:${normalized.serviceArea}:${normalized.projectSummary}`;
    const dupCheck = isDuplicateSubmission(fingerprint);
    if (dupCheck.duplicate) {
      res.status(409).json({
        error:
          'This exact project inquiry was just submitted moments ago. You can use the prepared email link below to contact info@skyars.com directly.',
        duplicate: true,
        mailtoUrl: dupCheck.mailtoUrl ?? mailtoUrl,
      });
      return;
    }

    const webhookUrl = (options.webhookUrl ?? process.env.CONTACT_WEBHOOK_URL ?? '').trim();
    let deliveryMode: 'webhook' | 'mailto-required' = 'mailto-required';

    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(webhookTimeoutMs),
          body: JSON.stringify({
            type: 'project_inquiry',
            submittedAt: new Date().toISOString(),
            inquiry: normalized,
          }),
        });
        if (!webhookResponse.ok) {
          res.status(502).json({
            error:
              'Our notification relay could not complete delivery right now. Please send your inquiry directly to info@skyars.com using the prepared email link.',
            mailtoUrl,
          });
          return;
        }
        deliveryMode = 'webhook';
      } catch {
        res.status(502).json({
          error:
            'Unable to reach the configured notification relay. Please use the prepared email link to contact info@skyars.com directly.',
          mailtoUrl,
        });
        return;
      }
    }

    recordSubmissionFingerprint(fingerprint, mailtoUrl);

    const record: StoredRecord<ProjectInquiryInput> = {
      id: `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      payload: normalized,
      deliveryMode,
    };
    inquiries.push(record);
    if (inquiries.length > 500) {
      inquiries.shift();
    }

    res.status(201).json({
      status: 'validated',
      inquiryId: record.id,
      deliveryMode,
      mailtoUrl,
      message:
        deliveryMode === 'webhook'
          ? 'Your project inquiry has been forwarded to the Skyars engineering team.'
          : 'Your project details have been validated and formatted. Because no automated email relay is configured on this environment, please click "Open in Email Client" below to send your message directly to info@skyars.com.',
    });
  });

  app.post('/api/applications', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, res)) return;

    const body = (req.body ?? {}) as Partial<CareerApplicationInput> & {
      companyWebsite?: string;
    };

    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      res.status(400).json({
        error: 'Automated submission rejected.',
      });
      return;
    }

    const normalized: CareerApplicationInput = {
      fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
      email: typeof body.email === 'string' ? body.email.trim() : '',
      roleTitle: typeof body.roleTitle === 'string' ? body.roleTitle.trim() : '',
      portfolioUrl: typeof body.portfolioUrl === 'string' ? body.portfolioUrl.trim() : '',
      experienceNote: typeof body.experienceNote === 'string' ? body.experienceNote.trim() : '',
    };

    const validation = validateCareerApplication(normalized);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please check the highlighted application fields and try again.',
        fieldErrors: validation.fieldErrors,
        firstInvalidField: validation.firstInvalidField,
      });
      return;
    }

    const mailtoUrl = buildCareerApplicationMailto(normalized);
    const fingerprint = `app:${normalized.email.toLowerCase()}:${normalized.roleTitle}:${normalized.portfolioUrl}`;
    const dupCheck = isDuplicateSubmission(fingerprint);
    if (dupCheck.duplicate) {
      res.status(409).json({
        error:
          'This exact application was just submitted moments ago. You can use the prepared email link below to send your application to info@skyars.com.',
        duplicate: true,
        mailtoUrl: dupCheck.mailtoUrl ?? mailtoUrl,
      });
      return;
    }

    const webhookUrl = (options.webhookUrl ?? process.env.CONTACT_WEBHOOK_URL ?? '').trim();
    let deliveryMode: 'webhook' | 'mailto-required' = 'mailto-required';

    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(webhookTimeoutMs),
          body: JSON.stringify({
            type: 'career_application',
            submittedAt: new Date().toISOString(),
            application: normalized,
          }),
        });
        if (!webhookResponse.ok) {
          res.status(502).json({
            error:
              'Our application relay could not complete delivery right now. Please send your application directly to info@skyars.com using the prepared email link.',
            mailtoUrl,
          });
          return;
        }
        deliveryMode = 'webhook';
      } catch {
        res.status(502).json({
          error:
            'Unable to reach the configured application relay. Please use the prepared email link to contact info@skyars.com directly.',
          mailtoUrl,
        });
        return;
      }
    }

    recordSubmissionFingerprint(fingerprint, mailtoUrl);

    const record: StoredRecord<CareerApplicationInput> = {
      id: `app_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      payload: normalized,
      deliveryMode,
    };
    applications.push(record);
    if (applications.length > 500) {
      applications.shift();
    }

    res.status(201).json({
      status: 'validated',
      applicationId: record.id,
      deliveryMode,
      mailtoUrl,
      message:
        deliveryMode === 'webhook'
          ? 'Your application has been forwarded to the Skyars team.'
          : 'Your application details have been validated and formatted. To complete submission, please click "Send Application via Email" below to email info@skyars.com directly.',
    });
  });

  // Return real 404 JSON for any unknown /api/* route
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({
      error: 'API endpoint not found.',
    });
  });

  if (options.enableRouteHtml) {
    const publicDir = path.resolve(__dirname, 'public');
    app.use(express.static(publicDir, { index: false }));
    registerHtmlRouteHandler(app, {
      transformHtmlTemplate: options.transformHtmlTemplate,
    });
  }

  return { app, inquiries, applications };
}

export async function startServer(): Promise<void> {
  const { app } = createApp();
  const distIndexHtml = path.resolve(__dirname, 'dist', 'index.html');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (path.basename(__filename) === 'server.js' && fs.existsSync(distIndexHtml));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    registerHtmlRouteHandler(app, {
      templatePath: path.resolve(__dirname, 'index.html'),
      transformHtmlTemplate: (url, html) => vite.transformIndexHtml(url, html),
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    registerHtmlRouteHandler(app, {
      templatePath: path.join(distPath, 'index.html'),
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Skyars server listening on http://0.0.0.0:${port}`);
  });
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  startServer();
}

