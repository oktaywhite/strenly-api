import { Hono } from 'hono';
import type { Env } from '../../types/env.js';
import { AdminCreateExerciseSchema } from '../exercises/schemas.js';

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export const adminRouter = new Hono<{ Bindings: Env }>();

adminRouter.use('*', async (c, next) => {
  const expectedKey = c.env.ADMIN_API_KEY;
  if (!expectedKey) {
    return c.json(
      {
        error: {
          code: 'ADMIN_DISABLED',
          message: 'Admin API key is not configured on this environment.',
        },
      },
      503
    );
  }

  const providedKey = c.req.header('X-API-Key') ?? '';
  if (!providedKey || !constantTimeEquals(providedKey, expectedKey)) {
    return c.json(
      {
        error: {
          code: 'UNAUTHORIZED',
          message: 'Valid X-API-Key header is required.',
        },
      },
      401
    );
  }

  await next();
});

adminRouter.post('/exercises', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AdminCreateExerciseSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: {
          code: 'INVALID_BODY',
          message: 'Invalid exercise payload.',
          details: parsed.error.flatten().fieldErrors,
        },
      },
      400
    );
  }

  const ex = parsed.data;
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT OR REPLACE INTO exercises (
      id, slug, name_tr, name_en, aliases_json, summary_tr, summary_en,
      category, equipment_id, level, mechanic, force, laterality, tracking_type,
      met_value, sfr_score, fatigue_level, default_rest_seconds, recommended_rep_range,
      instructions_tr_json, instructions_en_json, tips_tr_json, tips_en_json,
      common_mistakes_tr_json, common_mistakes_en_json,
      visual_status, theme, is_popular, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'dark-lime-alien', ?, ?)`
  )
    .bind(
      ex.id,
      ex.id,
      ex.name_tr,
      ex.name_en,
      JSON.stringify(ex.aliases),
      ex.summary_tr,
      ex.summary_en,
      ex.category,
      ex.equipment_id,
      ex.level,
      ex.mechanic,
      ex.force,
      ex.laterality,
      ex.tracking_type,
      ex.met_value,
      ex.sfr_score,
      ex.fatigue_level,
      ex.default_rest_seconds,
      ex.recommended_rep_range,
      JSON.stringify(ex.instructions_tr),
      JSON.stringify(ex.instructions_en),
      JSON.stringify(ex.tips_tr),
      JSON.stringify(ex.tips_en),
      JSON.stringify(ex.common_mistakes_tr),
      JSON.stringify(ex.common_mistakes_en),
      ex.visual_status,
      ex.is_popular ? 1 : 0,
      now
    )
    .run();

  await c.env.DB.prepare(`DELETE FROM exercise_muscles WHERE exercise_id = ?`).bind(ex.id).run();

  for (const m of ex.muscles) {
    await c.env.DB.prepare(
      `INSERT INTO exercise_muscles (exercise_id, muscle_id, role, activation_score, stimulation_level, tension_profile, note_tr, note_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        ex.id,
        m.muscle_id,
        m.role,
        m.activation_score,
        m.stimulation_level,
        m.tension_profile,
        m.note_tr,
        m.note_en
      )
      .run();
  }

  await c.env.DB.prepare(`INSERT OR REPLACE INTO catalog_meta (key, value) VALUES ('last_updated_at', ?)`)
    .bind(now)
    .run();

  return c.json({ data: { id: ex.id, updated_at: now } }, 201);
});

adminRouter.delete('/exercises/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare(`DELETE FROM exercises WHERE id = ?`).bind(id).run();
  if (!res.meta.changes) {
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
  return c.json({ data: { deleted: true, id } });
});
