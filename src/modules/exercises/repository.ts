import type { ExerciseListQuery } from './schemas.js';

export interface ExerciseRow {
  id: string;
  slug: string;
  name_tr: string;
  name_en: string;
  aliases_json: string;
  summary_tr: string;
  summary_en: string;
  category: string;
  equipment_id: string;
  equipment_name_tr: string;
  equipment_name_en: string;
  equipment_icon_key: string;
  level: string;
  mechanic: string;
  force: string;
  laterality: string;
  tracking_type: string;
  met_value: number;
  sfr_score: number;
  fatigue_level: string;
  default_rest_seconds: number;
  recommended_rep_range: string;
  instructions_tr_json: string;
  instructions_en_json: string;
  tips_tr_json: string;
  tips_en_json: string;
  common_mistakes_tr_json: string;
  common_mistakes_en_json: string;
  image_url: string | null;
  thumbnail_url: string | null;
  animated_url: string | null;
  frames_json: string;
  frame_interval_ms: number;
  visual_status: string;
  theme: string;
  is_popular: number;
  updated_at: string;
}

export interface ExerciseMuscleRow {
  exercise_id: string;
  muscle_id: string;
  name_tr: string;
  name_en: string;
  parent_group: string;
  svg_region_id: string;
  role: string;
  activation_score: number;
  stimulation_level: string;
  tension_profile: string;
  note_tr: string;
  note_en: string;
}

const BASE_SELECT = `
  SELECT
    e.*,
    eq.name_tr AS equipment_name_tr,
    eq.name_en AS equipment_name_en,
    eq.icon_key AS equipment_icon_key
  FROM exercises e
  JOIN equipments eq ON eq.id = e.equipment_id
`;

export async function getCatalogVersion(db: D1Database): Promise<string> {
  const row = await db
    .prepare(`SELECT value FROM catalog_meta WHERE key = 'catalog_version'`)
    .first<{ value: string }>();
  return row?.value ?? '0.0.0';
}

export async function fetchMusclesForExercises(
  db: D1Database,
  exerciseIds: string[]
): Promise<Map<string, ExerciseMuscleRow[]>> {
  const map = new Map<string, ExerciseMuscleRow[]>();
  if (exerciseIds.length === 0) return map;

  const placeholders = exerciseIds.map(() => '?').join(', ');
  const sql = `
    SELECT
      em.exercise_id,
      em.muscle_id,
      m.name_tr,
      m.name_en,
      m.parent_group,
      m.svg_region_id,
      em.role,
      em.activation_score,
      em.stimulation_level,
      em.tension_profile,
      em.note_tr,
      em.note_en
    FROM exercise_muscles em
    JOIN muscles m ON m.id = em.muscle_id
    WHERE em.exercise_id IN (${placeholders})
    ORDER BY em.activation_score DESC
  `;

  const result = await db
    .prepare(sql)
    .bind(...exerciseIds)
    .all<ExerciseMuscleRow>();

  for (const row of result.results) {
    const list = map.get(row.exercise_id) ?? [];
    list.push(row);
    map.set(row.exercise_id, list);
  }
  return map;
}

export async function listExercises(
  db: D1Database,
  query: ExerciseListQuery
): Promise<{ rows: ExerciseRow[]; total: number }> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (query.q) {
    const like = `%${query.q.toLowerCase()}%`;
    where.push(
      `(LOWER(e.name_tr) LIKE ? OR LOWER(e.name_en) LIKE ? OR LOWER(e.aliases_json) LIKE ? OR LOWER(e.id) LIKE ?)`
    );
    params.push(like, like, like, like);
  }

  if (query.muscle) {
    if (query.min_activation !== undefined) {
      where.push(
        `EXISTS (SELECT 1 FROM exercise_muscles em WHERE em.exercise_id = e.id AND em.muscle_id = ? AND em.activation_score >= ?)`
      );
      params.push(query.muscle, query.min_activation);
    } else {
      where.push(
        `EXISTS (SELECT 1 FROM exercise_muscles em WHERE em.exercise_id = e.id AND em.muscle_id = ?)`
      );
      params.push(query.muscle);
    }
  } else if (query.min_activation !== undefined) {
    where.push(
      `EXISTS (SELECT 1 FROM exercise_muscles em WHERE em.exercise_id = e.id AND em.activation_score >= ?)`
    );
    params.push(query.min_activation);
  }

  if (query.muscle_group) {
    where.push(
      `EXISTS (SELECT 1 FROM exercise_muscles em JOIN muscles m ON m.id = em.muscle_id WHERE em.exercise_id = e.id AND m.parent_group = ?)`
    );
    params.push(query.muscle_group);
  }

  if (query.equipment) {
    where.push(`e.equipment_id = ?`);
    params.push(query.equipment);
  }
  if (query.category) {
    where.push(`e.category = ?`);
    params.push(query.category);
  }
  if (query.level) {
    where.push(`e.level = ?`);
    params.push(query.level);
  }
  if (query.mechanic) {
    where.push(`e.mechanic = ?`);
    params.push(query.mechanic);
  }
  if (query.force) {
    where.push(`e.force = ?`);
    params.push(query.force);
  }
  if (query.laterality) {
    where.push(`e.laterality = ?`);
    params.push(query.laterality);
  }
  if (query.tracking_type) {
    where.push(`e.tracking_type = ?`);
    params.push(query.tracking_type);
  }
  if (query.popular !== undefined) {
    where.push(`e.is_popular = ?`);
    params.push(query.popular ? 1 : 0);
  }
  if (query.has_visual !== undefined) {
    where.push(query.has_visual ? `e.visual_status = 'verified'` : `e.visual_status != 'verified'`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS total FROM exercises e ${whereClause}`)
    .bind(...params)
    .first<{ total: number }>();

  const offset = (query.page - 1) * query.limit;
  const rowsResult = await db
    .prepare(
      `${BASE_SELECT} ${whereClause} ORDER BY e.is_popular DESC, e.sfr_score DESC, e.name_en ASC LIMIT ? OFFSET ?`
    )
    .bind(...params, query.limit, offset)
    .all<ExerciseRow>();

  return {
    rows: rowsResult.results,
    total: Number(countRow?.total ?? 0),
  };
}

export async function findExerciseById(db: D1Database, id: string): Promise<ExerciseRow | null> {
  const row = await db
    .prepare(`${BASE_SELECT} WHERE e.id = ? OR e.slug = ? LIMIT 1`)
    .bind(id, id)
    .first<ExerciseRow>();
  return row ?? null;
}

export async function findAlternativeExercises(
  db: D1Database,
  exerciseId: string,
  limit = 6
): Promise<Array<ExerciseRow & { shared_muscle_id: string; matched_activation_score: number }>> {
  const sql = `
    WITH target_primary AS (
      SELECT muscle_id
      FROM exercise_muscles
      WHERE exercise_id = ? AND role = 'primary'
      ORDER BY activation_score DESC
      LIMIT 1
    )
    SELECT
      e.*,
      eq.name_tr AS equipment_name_tr,
      eq.name_en AS equipment_name_en,
      eq.icon_key AS equipment_icon_key,
      em.muscle_id AS shared_muscle_id,
      em.activation_score AS matched_activation_score
    FROM exercises e
    JOIN equipments eq ON eq.id = e.equipment_id
    JOIN exercise_muscles em ON em.exercise_id = e.id
    JOIN target_primary tp ON tp.muscle_id = em.muscle_id
    WHERE e.id != ?
    ORDER BY em.activation_score DESC, e.sfr_score DESC
    LIMIT ?
  `;
  const result = await db
    .prepare(sql)
    .bind(exerciseId, exerciseId, limit)
    .all<ExerciseRow & { shared_muscle_id: string; matched_activation_score: number }>();

  return result.results;
}

export async function syncExercisesSince(
  db: D1Database,
  since?: string
): Promise<ExerciseRow[]> {
  if (!since) {
    const res = await db
      .prepare(`${BASE_SELECT} ORDER BY e.updated_at DESC, e.id ASC`)
      .all<ExerciseRow>();
    return res.results;
  }

  const res = await db
    .prepare(`${BASE_SELECT} WHERE e.updated_at > ? ORDER BY e.updated_at ASC`)
    .bind(since)
    .all<ExerciseRow>();
  return res.results;
}
