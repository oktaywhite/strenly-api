import { Hono } from 'hono';
import type { Env } from '../../types/env.js';
import type { LangMode } from '../../types/api.js';
import { LangSchema } from '../exercises/schemas.js';
import { getCatalogVersion } from '../exercises/repository.js';

interface MuscleRow {
  id: string;
  name_tr: string;
  name_en: string;
  scientific_name: string;
  parent_group: string;
  body_part: string;
  anatomy_view: string;
  svg_region_id: string;
  function_tr: string;
  function_en: string;
  recommended_weekly_sets_min: number;
  recommended_weekly_sets_max: number;
  optimal_rep_range: string;
  recovery_hours: number;
  training_frequency_per_week: string;
  exercise_count?: number;
}

interface MuscleExerciseRow {
  id: string;
  slug: string;
  name_tr: string;
  name_en: string;
  equipment_id: string;
  equipment_name_tr: string;
  equipment_name_en: string;
  level: string;
  mechanic: string;
  laterality: string;
  tracking_type: string;
  sfr_score: number;
  role: string;
  activation_score: number;
  stimulation_level: string;
  tension_profile: string;
  note_tr: string;
  note_en: string;
  thumbnail_url: string | null;
  animated_url: string | null;
  visual_status: string;
}

function serializeMuscle(row: MuscleRow, lang: LangMode) {
  const base = {
    id: row.id,
    scientific_name: row.scientific_name,
    parent_group: row.parent_group,
    body_part: row.body_part,
    anatomy_view: row.anatomy_view,
    svg_region_id: row.svg_region_id,
    training_guide: {
      recommended_weekly_sets_min: row.recommended_weekly_sets_min,
      recommended_weekly_sets_max: row.recommended_weekly_sets_max,
      optimal_rep_range: row.optimal_rep_range,
      recovery_hours: row.recovery_hours,
      training_frequency_per_week: row.training_frequency_per_week,
    },
    ...(row.exercise_count !== undefined ? { exercise_count: Number(row.exercise_count) } : {}),
  };

  if (lang === 'all') {
    return {
      ...base,
      name_tr: row.name_tr,
      name_en: row.name_en,
      function_tr: row.function_tr,
      function_en: row.function_en,
    };
  }

  return {
    ...base,
    name: lang === 'tr' ? row.name_tr : row.name_en,
    name_en: row.name_en,
    function: lang === 'tr' ? row.function_tr : row.function_en,
  };
}

export const musclesRouter = new Hono<{ Bindings: Env }>();

musclesRouter.get('/', async (c) => {
  const langParsed = LangSchema.safeParse(c.req.query('lang'));
  const lang = langParsed.success ? langParsed.data : 'tr';
  const view = c.req.query('view');
  const group = c.req.query('group');

  const where: string[] = [];
  const params: unknown[] = [];
  if (view === 'front' || view === 'back') {
    where.push(`(m.anatomy_view = ? OR m.anatomy_view = 'both')`);
    params.push(view);
  }
  if (group) {
    where.push(`m.parent_group = ?`);
    params.push(group);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `
    SELECT
      m.*,
      COUNT(em.exercise_id) AS exercise_count
    FROM muscles m
    LEFT JOIN exercise_muscles em ON em.muscle_id = m.id
    ${whereClause}
    GROUP BY m.id
    ORDER BY m.parent_group ASC, m.id ASC
  `;

  const [res, catalogVersion] = await Promise.all([
    c.env.DB.prepare(sql).bind(...params).all<MuscleRow>(),
    getCatalogVersion(c.env.DB),
  ]);

  c.header('Cache-Control', 'public, max-age=600, stale-while-revalidate=1200');

  return c.json({
    data: res.results.map((m) => serializeMuscle(m, lang)),
    meta: {
      count: res.results.length,
      catalog_version: catalogVersion,
    },
  });
});

musclesRouter.get('/:id', async (c) => {
  const langParsed = LangSchema.safeParse(c.req.query('lang'));
  const lang = langParsed.success ? langParsed.data : 'tr';
  const id = c.req.param('id');
  const roleFilter = c.req.query('role');

  const [muscleRow, catalogVersion] = await Promise.all([
    c.env.DB.prepare(`SELECT * FROM muscles WHERE id = ? LIMIT 1`).bind(id).first<MuscleRow>(),
    getCatalogVersion(c.env.DB),
  ]);

  if (!muscleRow) {
    return c.json(
      {
        error: {
          code: 'MUSCLE_NOT_FOUND',
          message: `Muscle "${id}" was not found.`,
        },
      },
      404
    );
  }

  const roleClause =
    roleFilter === 'primary' || roleFilter === 'secondary' || roleFilter === 'stabilizer'
      ? 'AND em.role = ?'
      : '';
  const bindParams: unknown[] = roleClause ? [id, roleFilter] : [id];

  const exSql = `
    SELECT
      e.id,
      e.slug,
      e.name_tr,
      e.name_en,
      e.equipment_id,
      eq.name_tr AS equipment_name_tr,
      eq.name_en AS equipment_name_en,
      e.level,
      e.mechanic,
      e.laterality,
      e.tracking_type,
      e.sfr_score,
      em.role,
      em.activation_score,
      em.stimulation_level,
      em.tension_profile,
      em.note_tr,
      em.note_en,
      e.thumbnail_url,
      e.animated_url,
      e.visual_status
    FROM exercise_muscles em
    JOIN exercises e ON e.id = em.exercise_id
    JOIN equipments eq ON eq.id = e.equipment_id
    WHERE em.muscle_id = ? ${roleClause}
    ORDER BY em.activation_score DESC, e.sfr_score DESC, e.name_en ASC
  `;

  const exRes = await c.env.DB.prepare(exSql).bind(...bindParams).all<MuscleExerciseRow>();

  c.header('Cache-Control', 'public, max-age=600, stale-while-revalidate=1200');

  return c.json({
    data: {
      muscle: serializeMuscle(muscleRow, lang),
      exercises: exRes.results.map((ex) => ({
        id: ex.id,
        slug: ex.slug,
        ...(lang === 'all'
          ? { name_tr: ex.name_tr, name_en: ex.name_en }
          : { name: lang === 'tr' ? ex.name_tr : ex.name_en, name_en: ex.name_en }),
        equipment: {
          id: ex.equipment_id,
          name: lang === 'tr' ? ex.equipment_name_tr : ex.equipment_name_en,
        },
        level: ex.level,
        mechanic: ex.mechanic,
        laterality: ex.laterality,
        tracking_type: ex.tracking_type,
        sfr_score: ex.sfr_score,
        role: ex.role,
        activation_score: ex.activation_score,
        stimulation_level: ex.stimulation_level,
        tension_profile: ex.tension_profile,
        stimulation_note: lang === 'tr' ? ex.note_tr : ex.note_en,
        thumbnail_url: ex.thumbnail_url,
        animated_url: ex.animated_url,
        visual_status: ex.visual_status,
      })),
    },
    meta: {
      count: exRes.results.length,
      catalog_version: catalogVersion,
    },
  });
});
