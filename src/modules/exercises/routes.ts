import { Hono } from 'hono';
import type { Env } from '../../types/env.js';
import { ExerciseListQuerySchema, LangSchema, SyncQuerySchema } from './schemas.js';
import {
  fetchMusclesForExercises,
  findAlternativeExercises,
  findExerciseById,
  getCatalogVersion,
  listExercises,
  syncExercisesSince,
} from './repository.js';
import { serializeExercise } from './service.js';

export const exercisesRouter = new Hono<{ Bindings: Env }>();

exercisesRouter.get('/', async (c) => {
  const parsed = ExerciseListQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json(
      {
        error: {
          code: 'INVALID_QUERY',
          message: 'Invalid query parameters.',
          details: parsed.error.flatten().fieldErrors,
        },
      },
      400
    );
  }

  const query = parsed.data;
  const [{ rows, total }, catalogVersion] = await Promise.all([
    listExercises(c.env.DB, query),
    getCatalogVersion(c.env.DB),
  ]);

  const musclesMap = await fetchMusclesForExercises(
    c.env.DB,
    rows.map((r) => r.id)
  );

  const data = rows.map((row) =>
    serializeExercise(row, musclesMap.get(row.id) ?? [], query.lang)
  );

  c.header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  c.header('ETag', `"${catalogVersion}-p${query.page}-l${query.limit}-t${total}"`);

  return c.json({
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / query.limit)),
      catalog_version: catalogVersion,
    },
  });
});

exercisesRouter.get('/sync', async (c) => {
  const parsed = SyncQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return c.json(
      {
        error: {
          code: 'INVALID_SYNC_QUERY',
          message: 'Query parameter "since" must be a valid ISO-8601 datetime.',
          details: parsed.error.flatten().fieldErrors,
        },
      },
      400
    );
  }

  const { since, lang } = parsed.data;
  const [rows, catalogVersion] = await Promise.all([
    syncExercisesSince(c.env.DB, since),
    getCatalogVersion(c.env.DB),
  ]);

  const musclesMap = await fetchMusclesForExercises(
    c.env.DB,
    rows.map((r) => r.id)
  );

  return c.json({
    data: rows.map((row) => serializeExercise(row, musclesMap.get(row.id) ?? [], lang)),
    meta: {
      since: since ?? null,
      count: rows.length,
      catalog_version: catalogVersion,
    },
  });
});

exercisesRouter.get('/:id', async (c) => {
  const langParsed = LangSchema.safeParse(c.req.query('lang'));
  const lang = langParsed.success ? langParsed.data : 'tr';
  const id = c.req.param('id');

  const [row, catalogVersion] = await Promise.all([
    findExerciseById(c.env.DB, id),
    getCatalogVersion(c.env.DB),
  ]);

  if (!row) {
    return c.json(
      {
        error: {
          code: 'EXERCISE_NOT_FOUND',
          message: `Exercise "${id}" was not found.`,
        },
      },
      404
    );
  }

  const musclesMap = await fetchMusclesForExercises(c.env.DB, [row.id]);
  c.header('Cache-Control', 'public, max-age=600, stale-while-revalidate=1200');
  c.header('ETag', `"${catalogVersion}-${row.id}-${row.updated_at}"`);

  return c.json({
    data: serializeExercise(row, musclesMap.get(row.id) ?? [], lang),
    meta: {
      catalog_version: catalogVersion,
    },
  });
});

exercisesRouter.get('/:id/alternatives', async (c) => {
  const langParsed = LangSchema.safeParse(c.req.query('lang'));
  const lang = langParsed.success ? langParsed.data : 'tr';
  const id = c.req.param('id');

  const existing = await findExerciseById(c.env.DB, id);
  if (!existing) {
    return c.json(
      {
        error: {
          code: 'EXERCISE_NOT_FOUND',
          message: `Exercise "${id}" was not found.`,
        },
      },
      404
    );
  }

  const [altRows, catalogVersion] = await Promise.all([
    findAlternativeExercises(c.env.DB, existing.id, 6),
    getCatalogVersion(c.env.DB),
  ]);

  const musclesMap = await fetchMusclesForExercises(
    c.env.DB,
    altRows.map((r) => r.id)
  );

  return c.json({
    data: altRows.map((row) => ({
      ...serializeExercise(row, musclesMap.get(row.id) ?? [], lang),
      match_reason: {
        shared_primary_muscle_id: row.shared_muscle_id,
        activation_score: row.matched_activation_score,
      },
    })),
    meta: {
      count: altRows.length,
      catalog_version: catalogVersion,
    },
  });
});
