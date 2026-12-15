import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types/env.js';
import { exercisesRouter } from './modules/exercises/routes.js';
import { musclesRouter } from './modules/muscles/routes.js';
import { filtersRouter } from './modules/filters/routes.js';
import { adminRouter } from './modules/admin/routes.js';
import { getOpenApiSpec, renderScalarDocsHtml } from './docs/openapi.js';

export const app = new Hono<{ Bindings: Env }>();

// CORS for Mobile-First PWA & Browser clients
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const allowed: string = c.env.ALLOWED_ORIGINS || '*';
      if (allowed === '*') return origin || '*';
      const list = allowed.split(',').map((s: string) => s.trim());
      return list.includes(origin) ? origin : '';
    },
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'X-API-Key', 'If-None-Match'],
    exposeHeaders: ['ETag', 'Cache-Control'],
    maxAge: 86400,
  })
);

app.get('/', (c) =>
  c.json({
    service: 'strenly-exercise-api',
    version: c.env.API_VERSION ?? '1.0.0',
    docs: '/api/v1/docs',
    health: '/api/v1/health',
  })
);

app.get('/api/v1/health', async (c) => {
  try {
    const check = await c.env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
    return c.json({
      data: {
        status: check?.ok === 1 ? 'healthy' : 'degraded',
        service: 'strenly-exercise-api',
        version: c.env.API_VERSION ?? '1.0.0',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    return c.json(
      {
        error: {
          code: 'DB_UNAVAILABLE',
          message: 'Database health check failed.',
          details: err instanceof Error ? err.message : String(err),
        },
      },
      503
    );
  }
});

app.get('/api/v1/meta', async (c) => {
  const [metaRows, counts] = await Promise.all([
    c.env.DB.prepare(`SELECT key, value FROM catalog_meta`).all<{ key: string; value: string }>(),
    c.env.DB.prepare(`
      SELECT
        (SELECT COUNT(*) FROM exercises) AS total_exercises,
        (SELECT COUNT(*) FROM exercises WHERE visual_status = 'verified') AS verified_visuals,
        (SELECT COUNT(*) FROM exercises WHERE visual_status = 'pending') AS pending_visuals,
        (SELECT COUNT(*) FROM muscles) AS total_muscles,
        (SELECT COUNT(*) FROM equipments) AS total_equipments
    `).first<{
      total_exercises: number;
      verified_visuals: number;
      pending_visuals: number;
      total_muscles: number;
      total_equipments: number;
    }>(),
  ]);

  const metaMap = Object.fromEntries(metaRows.results.map((r) => [r.key, r.value]));

  return c.json({
    data: {
      catalog_version: metaMap['catalog_version'] ?? '0.0.0',
      last_updated_at: metaMap['last_updated_at'] ?? null,
      total_exercises: Number(counts?.total_exercises ?? 0),
      verified_visuals: Number(counts?.verified_visuals ?? 0),
      pending_visuals: Number(counts?.pending_visuals ?? 0),
      total_muscles: Number(counts?.total_muscles ?? 0),
      total_equipments: Number(counts?.total_equipments ?? 0),
      theme: 'dark-lime-alien',
      supported_languages: ['tr', 'en', 'all'],
    },
  });
});

app.route('/api/v1/exercises', exercisesRouter);
app.route('/api/v1/muscles', musclesRouter);
app.route('/api/v1/filters', filtersRouter);
app.route('/api/v1/admin', adminRouter);

app.get('/api/v1/openapi.json', (c) => {
  const url = new URL(c.req.url);
  return c.json(getOpenApiSpec(`${url.protocol}//${url.host}`));
});

app.get('/api/v1/docs', (c) => {
  return c.html(renderScalarDocsHtml('/api/v1/openapi.json'));
});

app.get('/media/*', async (c) => {
  const key = c.req.path.replace(/^\/media\//, '');
  if (!key || key.includes('..')) {
    return c.json({ error: { code: 'INVALID_MEDIA_KEY', message: 'Invalid media path.' } }, 400);
  }
  if (!c.env.MEDIA_BUCKET) {
    return c.json({ error: { code: 'MEDIA_UNAVAILABLE', message: 'R2 media bucket is not bound.' } }, 503);
  }
  const object = await c.env.MEDIA_BUCKET.get(key);
  if (!object) {
    return c.json({ error: { code: 'MEDIA_NOT_FOUND', message: `Asset "${key}" not found.` } }, 404);
  }
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', key.endsWith('.webp') ? 'image/webp' : 'application/octet-stream');
  }
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('ETag', object.httpEtag);
  return new Response(object.body, { headers });
});

app.notFound((c) =>
  c.json(
    {
      error: {
        code: 'NOT_FOUND',
        message: `Route "${c.req.path}" does not exist.`,
      },
    },
    404
  )
);

app.onError((err, c) => {
  console.error('[strenly-api] unhandled error:', err);
  return c.json(
    {
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
      },
    },
    500
  );
});

export default app;
