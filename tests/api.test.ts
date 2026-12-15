import { describe, expect, it, beforeAll } from 'vitest';
import { app } from '../src/index.js';
import type { Env } from '../src/types/env.js';
import { createTestD1 } from './helpers/mock-d1.js';

let env: Env;

beforeAll(() => {
  env = {
    DB: createTestD1(),
    API_VERSION: '1.0.0',
    CDN_BASE_URL: 'https://cdn.strenly.app',
    ALLOWED_ORIGINS: '*',
    ADMIN_API_KEY: 'test-secret-key-123',
  };
});

async function req(path: string, init?: RequestInit) {
  return app.request(path, init, env);
}

describe('Strenly Exercise API', () => {
  it('returns healthy status from /api/v1/health', async () => {
    const res = await req('/api/v1/health');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { status: string; service: string } };
    expect(body.data.status).toBe('healthy');
    expect(body.data.service).toBe('strenly-exercise-api');
  });

  it('returns accurate catalog counts (914 exercises, 6 verified visuals, 908 pending) from /api/v1/meta', async () => {
    const res = await req('/api/v1/meta');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: {
        total_exercises: number;
        verified_visuals: number;
        pending_visuals: number;
        total_muscles: number;
        total_equipments: number;
      };
    };
    expect(body.data.total_exercises).toBe(914);
    expect(body.data.verified_visuals).toBe(6);
    expect(body.data.pending_visuals).toBe(908);
    expect(body.data.total_muscles).toBe(24);
    expect(body.data.total_equipments).toBe(14);
  });

  it('lists and filters exercises in TR and EN with pagination', async () => {
    const res = await req('/api/v1/exercises?lang=tr&has_visual=true&limit=10');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: Array<{ id: string; media: { visual_status: string } }>;
      meta: { total: number };
    };
    expect(body.meta.total).toBe(6);
    expect(body.data.every((e) => e.media.visual_status === 'verified')).toBe(true);

    const searchRes = await req('/api/v1/exercises?q=lateral&lang=en');
    expect(searchRes.status).toBe(200);
    const searchBody = (await searchRes.json()) as {
      data: Array<{ id: string; name: string }>;
    };
    expect(searchBody.data.some((e) => e.id === 'cable-lateral-raise')).toBe(true);
    expect(searchBody.data.some((e) => e.id === 'dumbbell-lateral-raise')).toBe(true);
  });

  it('rejects invalid query params with 400', async () => {
    const res = await req('/api/v1/exercises?min_activation=999');
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('INVALID_QUERY');
  });

  it('returns full exercise detail with activation scores and 404 on unknown slug', async () => {
    const res = await req('/api/v1/exercises/cable-lateral-raise?lang=tr');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: {
        id: string;
        name: string;
        laterality: string;
        muscles: Array<{ muscle_id: string; activation_score: number }>;
      };
    };
    expect(body.data.id).toBe('cable-lateral-raise');
    expect(body.data.laterality).toBe('unilateral');
    expect(body.data.muscles[0]?.muscle_id).toBe('lateral_deltoid');
    expect(body.data.muscles[0]?.activation_score).toBe(97);

    const notFound = await req('/api/v1/exercises/does-not-exist');
    expect(notFound.status).toBe(404);
  });

  it('returns high-activation alternative exercises for /exercises/:id/alternatives', async () => {
    const res = await req('/api/v1/exercises/barbell-bench-press/alternatives?lang=tr');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: Array<{ id: string; match_reason: { shared_primary_muscle_id: string } }>;
    };
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((e) => e.id !== 'barbell-bench-press')).toBe(true);
    expect(body.data[0]?.match_reason.shared_primary_muscle_id).toBe('mid_chest');
  });

  it('supports offline delta sync via /api/v1/exercises/sync', async () => {
    const allRes = await req('/api/v1/exercises/sync?lang=all');
    expect(allRes.status).toBe(200);
    const allBody = (await allRes.json()) as { meta: { count: number } };
    expect(allBody.meta.count).toBe(914);

    const futureRes = await req('/api/v1/exercises/sync?since=2030-01-01T00:00:00Z');
    expect(futureRes.status).toBe(200);
    const futureBody = (await futureRes.json()) as { meta: { count: number } };
    expect(futureBody.meta.count).toBe(0);

    const badRes = await req('/api/v1/exercises/sync?since=not-a-date');
    expect(badRes.status).toBe(400);
  });

  it('serves interactive muscle map & activation-ranked exercises via /api/v1/muscles/:id', async () => {
    const listRes = await req('/api/v1/muscles?view=front&lang=tr');
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as { data: Array<{ anatomy_view: string }> };
    expect(listBody.data.length).toBeGreaterThan(10);
    expect(
      listBody.data.every((m) => m.anatomy_view === 'front' || m.anatomy_view === 'both')
    ).toBe(true);

    const detailRes = await req('/api/v1/muscles/lateral_deltoid?lang=tr');
    expect(detailRes.status).toBe(200);
    const detailBody = (await detailRes.json()) as {
      data: {
        muscle: { id: string; svg_region_id: string; training_guide: { recovery_hours: number } };
        exercises: Array<{ id: string; activation_score: number }>;
      };
    };
    expect(detailBody.data.muscle.id).toBe('lateral_deltoid');
    expect(detailBody.data.muscle.svg_region_id).toBe('deltoid_lateral');
    expect(detailBody.data.muscle.training_guide.recovery_hours).toBe(36);
    expect(detailBody.data.exercises[0]?.id).toBe('cable-lateral-raise');
    expect(detailBody.data.exercises[0]?.activation_score).toBe(97);

    const missingMuscle = await req('/api/v1/muscles/unknown_muscle');
    expect(missingMuscle.status).toBe(404);
  });

  it('serves localized filter facets via /api/v1/filters', async () => {
    const res = await req('/api/v1/filters?lang=tr');
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { equipments: unknown[]; muscle_groups: unknown[]; levels: unknown[] };
    };
    expect(body.data.equipments.length).toBe(14);
    expect(body.data.muscle_groups.length).toBe(6);
    expect(body.data.levels.length).toBeGreaterThanOrEqual(2);
  });

  it('protects /api/v1/admin/exercises with X-API-Key and supports create + delete', async () => {
    const unauth = await req('/api/v1/admin/exercises', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(unauth.status).toBe(401);

    const createRes = await req('/api/v1/admin/exercises', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': 'test-secret-key-123',
      },
      body: JSON.stringify({
        id: 'test-kettlebell-swing',
        name_tr: 'Kettlebell Swing',
        name_en: 'Kettlebell Swing',
        summary_tr: 'Patlayıcı kalça menteşe hareketi.',
        summary_en: 'Explosive hip-hinge kettlebell exercise.',
        category: 'strength',
        equipment_id: 'kettlebell',
        level: 'intermediate',
        mechanic: 'compound',
        force: 'pull',
        laterality: 'bilateral',
        tracking_type: 'weight_reps',
        met_value: 7.0,
        sfr_score: 4,
        fatigue_level: 'moderate',
        default_rest_seconds: 90,
        recommended_rep_range: '12-20',
        muscles: [
          {
            muscle_id: 'glutes',
            role: 'primary',
            activation_score: 92,
            stimulation_level: 'very_high',
            tension_profile: 'shortened',
            note_tr: 'Patlayıcı kalça kilitlenmesi sağlar.',
            note_en: 'Drives explosive hip lockout.',
          },
        ],
      }),
    });
    expect(createRes.status).toBe(201);

    const delRes = await req('/api/v1/admin/exercises/test-kettlebell-swing', {
      method: 'DELETE',
      headers: { 'X-API-Key': 'test-secret-key-123' },
    });
    expect(delRes.status).toBe(200);
  });

  it('serves OpenAPI spec and Scalar interactive docs', async () => {
    const specRes = await req('/api/v1/openapi.json');
    expect(specRes.status).toBe(200);
    const docsRes = await req('/api/v1/docs');
    expect(docsRes.status).toBe(200);
    expect(docsRes.headers.get('content-type')).toContain('text/html');
  });
});
