import { Hono } from 'hono';
import type { Env } from '../../types/env.js';
import { LangSchema } from '../exercises/schemas.js';
import { getCatalogVersion } from '../exercises/repository.js';

interface CountRow {
  id: string;
  count: number;
}

interface EquipmentFilterRow {
  id: string;
  name_tr: string;
  name_en: string;
  icon_key: string;
  exercise_count: number;
}

const MUSCLE_GROUP_LABELS: Record<string, { tr: string; en: string }> = {
  chest: { tr: 'Göğüs', en: 'Chest' },
  shoulders: { tr: 'Omuz', en: 'Shoulders' },
  back: { tr: 'Sırt', en: 'Back' },
  arms: { tr: 'Kol', en: 'Arms' },
  legs: { tr: 'Bacak & Kalça', en: 'Legs & Glutes' },
  core: { tr: 'Karın & Core', en: 'Core & Abs' },
};

const LEVEL_LABELS: Record<string, { tr: string; en: string }> = {
  beginner: { tr: 'Başlangıç', en: 'Beginner' },
  intermediate: { tr: 'Orta', en: 'Intermediate' },
  expert: { tr: 'İleri', en: 'Expert' },
};

const TRACKING_LABELS: Record<string, { tr: string; en: string }> = {
  weight_reps: { tr: 'Ağırlık & Tekrar', en: 'Weight & Reps' },
  bodyweight_reps: { tr: 'Vücut Ağırlığı & Tekrar', en: 'Bodyweight Reps' },
  assisted_bodyweight: { tr: 'Destekli Vücut Ağırlığı', en: 'Assisted Bodyweight' },
  duration: { tr: 'Süre', en: 'Duration' },
  distance_duration: { tr: 'Mesafe & Süre', en: 'Distance & Duration' },
};

export const filtersRouter = new Hono<{ Bindings: Env }>();

filtersRouter.get('/', async (c) => {
  const langParsed = LangSchema.safeParse(c.req.query('lang'));
  const lang = langParsed.success ? langParsed.data : 'tr';

  const [equipmentsRes, groupsRes, levelsRes, trackingRes, categoriesRes, catalogVersion] =
    await Promise.all([
      c.env.DB.prepare(`
        SELECT eq.id, eq.name_tr, eq.name_en, eq.icon_key, COUNT(e.id) AS exercise_count
        FROM equipments eq
        LEFT JOIN exercises e ON e.equipment_id = eq.id
        GROUP BY eq.id
        ORDER BY exercise_count DESC, eq.id ASC
      `).all<EquipmentFilterRow>(),
      c.env.DB.prepare(`
        SELECT m.parent_group AS id, COUNT(DISTINCT em.exercise_id) AS count
        FROM muscles m
        LEFT JOIN exercise_muscles em ON em.muscle_id = m.id
        GROUP BY m.parent_group
        ORDER BY m.parent_group ASC
      `).all<CountRow>(),
      c.env.DB.prepare(`
        SELECT level AS id, COUNT(*) AS count FROM exercises GROUP BY level ORDER BY count DESC
      `).all<CountRow>(),
      c.env.DB.prepare(`
        SELECT tracking_type AS id, COUNT(*) AS count FROM exercises GROUP BY tracking_type ORDER BY count DESC
      `).all<CountRow>(),
      c.env.DB.prepare(`
        SELECT category AS id, COUNT(*) AS count FROM exercises GROUP BY category ORDER BY count DESC
      `).all<CountRow>(),
      getCatalogVersion(c.env.DB),
    ]);

  c.header('Cache-Control', 'public, max-age=600, stale-while-revalidate=1200');

  return c.json({
    data: {
      equipments: equipmentsRes.results.map((eq) => ({
        id: eq.id,
        name: lang === 'tr' ? eq.name_tr : eq.name_en,
        ...(lang === 'all' ? { name_tr: eq.name_tr, name_en: eq.name_en } : {}),
        icon_key: eq.icon_key,
        exercise_count: Number(eq.exercise_count),
      })),
      muscle_groups: groupsRes.results.map((g) => ({
        id: g.id,
        name:
          lang === 'tr'
            ? (MUSCLE_GROUP_LABELS[g.id]?.tr ?? g.id)
            : (MUSCLE_GROUP_LABELS[g.id]?.en ?? g.id),
        exercise_count: Number(g.count),
      })),
      levels: levelsRes.results.map((l) => ({
        id: l.id,
        name:
          lang === 'tr'
            ? (LEVEL_LABELS[l.id]?.tr ?? l.id)
            : (LEVEL_LABELS[l.id]?.en ?? l.id),
        exercise_count: Number(l.count),
      })),
      tracking_types: trackingRes.results.map((t) => ({
        id: t.id,
        name:
          lang === 'tr'
            ? (TRACKING_LABELS[t.id]?.tr ?? t.id)
            : (TRACKING_LABELS[t.id]?.en ?? t.id),
        exercise_count: Number(t.count),
      })),
      categories: categoriesRes.results.map((cat) => ({
        id: cat.id,
        exercise_count: Number(cat.count),
      })),
    },
    meta: {
      catalog_version: catalogVersion,
    },
  });
});
