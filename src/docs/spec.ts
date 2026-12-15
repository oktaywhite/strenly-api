const ERROR_EXAMPLE_400 = {
  error: {
    code: 'INVALID_QUERY',
    message: 'Invalid query parameters.',
    details: { min_activation: ['Number must be less than or equal to 100'] },
  },
};

const ERROR_EXAMPLE_404 = {
  error: {
    code: 'EXERCISE_NOT_FOUND',
    message: 'Exercise "unknown-slug" was not found.',
  },
};

const ERROR_EXAMPLE_429 = {
  error: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Rate limit exceeded. Retry after the reset window.',
    details: { retry_after_seconds: 60 },
  },
};

const ERROR_EXAMPLE_500 = {
  error: {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred.',
  },
};

const SAMPLE_EXERCISE = {
  id: 'barbell-bench-press',
  slug: 'barbell-bench-press',
  name: 'Barbell Bench Press',
  name_en: 'Barbell Bench Press',
  aliases: ['Flat Bench', 'Chest Press'],
  summary: 'Foundational compound horizontal press targeting the mid chest, front delts, and triceps.',
  category: 'strength',
  tracking_type: 'weight_reps',
  laterality: 'bilateral',
  mechanic: 'compound',
  force: 'push',
  level: 'intermediate',
  equipment: { id: 'barbell', name: 'Barbell', icon_key: 'barbell' },
  metrics: {
    met_value: 5.5,
    sfr_score: 4,
    fatigue_level: 'high',
    default_rest_seconds: 150,
    recommended_rep_range: '5-10',
  },
  muscles: [
    {
      muscle_id: 'mid_chest',
      name: 'Mid Chest',
      parent_group: 'chest',
      svg_region_id: 'front_chest_mid',
      role: 'primary',
      activation_score: 94,
      stimulation_level: 'very_high',
      tension_profile: 'lengthened',
      note: 'Delivers heavy loaded stretch and high tension across sternocostal pec fibers.',
    },
    {
      muscle_id: 'anterior_deltoid',
      name: 'Anterior Deltoid',
      parent_group: 'shoulders',
      svg_region_id: 'front_deltoid_anterior',
      role: 'secondary',
      activation_score: 68,
      stimulation_level: 'high',
      tension_profile: 'lengthened',
      note: 'Strongly assists driving the bar off the chest.',
    },
  ],
  instructions: [
    'Lie flat on a bench with feet planted firmly and scapulae gently retracted.',
    'Lower the bar under control to the lower-mid chest with elbows tucked around 45 degrees.',
    'Press the bar back up smoothly while keeping upper back tight on the bench.',
  ],
  tips: ['Avoid bouncing the bar off the chest; maintain tension at the bottom.'],
  common_mistakes: ['Flaring elbows to 90 degrees', 'Lifting glutes off the bench'],
  media: {
    image_url: 'https://strenly-exercise-api.oktaywhite.workers.dev/barbell-bench-press.webp',
    thumbnail_url: 'https://strenly-exercise-api.oktaywhite.workers.dev/thumbs/barbell-bench-press.webp',
    animated_url: 'https://strenly-exercise-api.oktaywhite.workers.dev/anim/barbell-bench-press.webp',
    frames: [
      'https://strenly-exercise-api.oktaywhite.workers.dev/frames/barbell-bench-press-1.webp',
      'https://strenly-exercise-api.oktaywhite.workers.dev/frames/barbell-bench-press-2.webp',
    ],
    frame_interval_ms: 900,
    visual_status: 'verified',
    theme: 'dark-lime-alien',
  },
  is_popular: true,
  updated_at: '2026-12-15T09:00:00Z',
};

function jsonResponse(description: string, schema: Record<string, unknown>, example: unknown) {
  return {
    description,
    content: {
      'application/json': {
        schema,
        example,
      },
    },
  };
}

function errorResponses(codes: Array<'400' | '404' | '429' | '500'>) {
  const map: Record<string, unknown> = {};
  if (codes.includes('400')) {
    map['400'] = jsonResponse('Invalid query or request parameter', { $ref: '#/components/schemas/ErrorResponse' }, ERROR_EXAMPLE_400);
  }
  if (codes.includes('404')) {
    map['404'] = jsonResponse('Requested resource not found', { $ref: '#/components/schemas/ErrorResponse' }, ERROR_EXAMPLE_404);
  }
  if (codes.includes('429')) {
    map['429'] = jsonResponse('Rate limit exceeded', { $ref: '#/components/schemas/ErrorResponse' }, ERROR_EXAMPLE_429);
  }
  if (codes.includes('500')) {
    map['500'] = jsonResponse('Unexpected server error', { $ref: '#/components/schemas/ErrorResponse' }, ERROR_EXAMPLE_500);
  }
  return map;
}

export function getOpenApiSpec(baseUrl: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Strenly Exercise API',
      version: '1.0.0',
      description:
        'Production REST API for fitness applications, interactive anatomical muscle maps, and workout trackers. Global edge delivery with bilingual EN/TR data, 0–100 muscle activation scores, tap-to-play WebP animations, and offline delta sync.',
    },
    servers: [{ url: baseUrl, description: 'Production Edge Server' }],
    components: {
      schemas: {
        ErrorResponse: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string', description: 'Machine-readable error code (e.g. INVALID_QUERY, EXERCISE_NOT_FOUND, RATE_LIMIT_EXCEEDED)' },
                message: { type: 'string', description: 'Human-readable error explanation' },
                details: { type: 'object', description: 'Optional field-level validation or retry metadata' },
              },
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer', description: 'Current 1-indexed page number' },
            limit: { type: 'integer', description: 'Requested page size (max 100)' },
            total: { type: 'integer', description: 'Total matching exercises across all pages' },
            total_pages: { type: 'integer', description: 'Total available pages' },
            catalog_version: { type: 'string', description: 'Active catalog snapshot version' },
          },
        },
        Equipment: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Equipment slug (e.g. barbell, dumbbell, cable)' },
            name: { type: 'string', description: 'Localized equipment label' },
            icon_key: { type: 'string', description: 'Icon identifier for UI mapping' },
          },
        },
        ExerciseMetrics: {
          type: 'object',
          properties: {
            met_value: { type: 'number', description: 'Metabolic Equivalent of Task for calorie estimation' },
            sfr_score: { type: 'integer', minimum: 1, maximum: 5, description: 'Stimulus-to-Fatigue Ratio (1 = high systemic fatigue, 5 = optimal hypertrophy efficiency)' },
            fatigue_level: { type: 'string', enum: ['low', 'moderate', 'high'], description: 'Systemic CNS and recovery fatigue rating' },
            default_rest_seconds: { type: 'integer', description: 'Recommended rest timer duration between sets' },
            recommended_rep_range: { type: 'string', description: 'Suggested hypertrophy/strength rep range (e.g. 8-12)' },
          },
        },
        MuscleActivation: {
          type: 'object',
          properties: {
            muscle_id: { type: 'string', description: 'Anatomical sub-muscle ID (e.g. lateral_deltoid, upper_chest)' },
            name: { type: 'string', description: 'Localized anatomical muscle name' },
            parent_group: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'], description: 'Top-level muscle group' },
            svg_region_id: { type: 'string', description: 'Interactive anatomy SVG path/region identifier' },
            role: { type: 'string', enum: ['primary', 'secondary', 'stabilizer'], description: 'Functional role during the movement' },
            activation_score: { type: 'integer', minimum: 1, maximum: 100, description: '0–100 biomechanical muscle stimulation intensity score' },
            stimulation_level: { type: 'string', enum: ['very_high', 'high', 'moderate', 'low'], description: 'Readable intensity tier derived from activation_score' },
            tension_profile: { type: 'string', enum: ['lengthened', 'mid_range', 'shortened'], description: 'Phase of the lift where peak mechanical tension occurs' },
            note: { type: 'string', description: 'Localized technical cue explaining how this exercise stimulates the muscle' },
          },
        },
        ExerciseMedia: {
          type: 'object',
          properties: {
            image_url: { type: ['string', 'null'], description: 'Full 16:9 side-by-side WebP illustration URL (null if pending)' },
            thumbnail_url: { type: ['string', 'null'], description: 'Lightweight 400x400 static WebP thumbnail (~6 KB)' },
            animated_url: { type: ['string', 'null'], description: 'Tap-to-play 2-frame 900ms Animated WebP (~30 KB)' },
            frames: { type: 'array', items: { type: 'string' }, description: 'Aligned [start, peak] WebP frame URLs for custom crossfade playback' },
            frame_interval_ms: { type: 'integer', description: 'Recommended frame interval in milliseconds (900)' },
            visual_status: { type: 'string', enum: ['pending', 'generated', 'verified'], description: 'Media availability status' },
          },
        },
        Exercise: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Unique kebab-case exercise identifier' },
            slug: { type: 'string', description: 'URL-safe slug matching id' },
            name: { type: 'string', description: 'Localized exercise title (EN or TR)' },
            name_en: { type: 'string', description: 'Canonical English title' },
            aliases: { type: 'array', items: { type: 'string' }, description: 'Alternative search names and abbreviations' },
            summary: { type: 'string', description: 'Concise one-line exercise summary' },
            category: { type: 'string', enum: ['strength', 'cardio', 'stretching', 'plyometrics', 'powerlifting', 'olympic_weightlifting'] },
            tracking_type: { type: 'string', enum: ['weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration', 'distance_duration'], description: 'Workout logger input mode' },
            laterality: { type: 'string', enum: ['bilateral', 'unilateral'], description: 'Two-sided vs single-limb movement' },
            mechanic: { type: 'string', enum: ['compound', 'isolation'] },
            force: { type: 'string', enum: ['push', 'pull', 'static'] },
            level: { type: 'string', enum: ['beginner', 'intermediate', 'expert'] },
            equipment: { $ref: '#/components/schemas/Equipment' },
            metrics: { $ref: '#/components/schemas/ExerciseMetrics' },
            muscles: { type: 'array', items: { $ref: '#/components/schemas/MuscleActivation' } },
            instructions: { type: 'array', items: { type: 'string' }, description: 'Step-by-step execution instructions' },
            tips: { type: 'array', items: { type: 'string' }, description: 'Coaching and mind-muscle cues' },
            common_mistakes: { type: 'array', items: { type: 'string' }, description: 'Frequent form errors to avoid' },
            media: { $ref: '#/components/schemas/ExerciseMedia' },
            is_popular: { type: 'boolean', description: 'True for foundational flagship gym movements' },
            updated_at: { type: 'string', format: 'date-time', description: 'Last update timestamp (ISO-8601) for delta sync' },
          },
        },
        MuscleTrainingGuide: {
          type: 'object',
          properties: {
            recommended_weekly_sets_min: { type: 'integer', description: 'Minimum effective weekly working sets' },
            recommended_weekly_sets_max: { type: 'integer', description: 'Maximum recoverable weekly working sets' },
            optimal_rep_range: { type: 'string', description: 'Optimal hypertrophy rep range' },
            recovery_hours: { type: 'integer', description: 'Average muscular recovery window in hours' },
            training_frequency_per_week: { type: 'string', description: 'Recommended sessions per week (e.g. 2-4)' },
          },
        },
        MuscleDetail: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Anatomical sub-muscle ID' },
            name: { type: 'string', description: 'Localized muscle name' },
            scientific_name: { type: 'string', description: 'Latin anatomical name' },
            parent_group: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'] },
            body_part: { type: 'string', enum: ['upper', 'lower', 'core'] },
            anatomy_view: { type: 'string', enum: ['front', 'back', 'both'], description: 'Which interactive body map view displays this region' },
            svg_region_id: { type: 'string', description: 'SVG element ID for click/tap binding' },
            function: { type: 'string', description: 'Biomechanical function description' },
            training_guide: { $ref: '#/components/schemas/MuscleTrainingGuide' },
            exercise_count: { type: 'integer', description: 'Total exercises targeting this muscle' },
          },
        },
        MuscleRankedExercise: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            equipment: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } } },
            role: { type: 'string', enum: ['primary', 'secondary', 'stabilizer'] },
            activation_score: { type: 'integer', minimum: 1, maximum: 100 },
            stimulation_level: { type: 'string', enum: ['very_high', 'high', 'moderate', 'low'] },
            tension_profile: { type: 'string', enum: ['lengthened', 'mid_range', 'shortened'] },
            sfr_score: { type: 'integer', minimum: 1, maximum: 5 },
            stimulation_note: { type: 'string' },
            thumbnail_url: { type: ['string', 'null'] },
            animated_url: { type: ['string', 'null'] },
          },
        },
      },
    },
    paths: {
      '/api/v1/health': {
        get: {
          tags: ['System'],
          summary: 'Service Status',
          description: 'Checks API operational status and global edge availability.',
          responses: {
            '200': jsonResponse(
              'API is operational',
              {
                type: 'object',
                properties: {
                  data: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', enum: ['healthy', 'degraded'] },
                      service: { type: 'string' },
                      version: { type: 'string' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
              {
                data: {
                  status: 'healthy',
                  service: 'strenly-exercise-api',
                  version: '1.0.0',
                  timestamp: '2026-12-15T09:00:00.000Z',
                },
              }
            ),
            ...errorResponses(['500']),
          },
        },
      },
      '/api/v1/meta': {
        get: {
          tags: ['System'],
          summary: 'Catalog Version',
          description: 'Returns the active catalog version, last update timestamp, and resource totals for client-side cache validation.',
          responses: {
            '200': jsonResponse(
              'Catalog version and totals',
              {
                type: 'object',
                properties: {
                  data: {
                    type: 'object',
                    properties: {
                      catalog_version: { type: 'string', description: 'Compare against local cache to decide whether to call /sync' },
                      last_updated_at: { type: 'string', format: 'date-time' },
                      total_exercises: { type: 'integer' },
                      total_muscles: { type: 'integer' },
                      total_equipments: { type: 'integer' },
                      supported_languages: { type: 'array', items: { type: 'string' } },
                    },
                  },
                },
              },
              {
                data: {
                  catalog_version: '2026.12.15-v2-full',
                  last_updated_at: '2026-12-15T09:00:00Z',
                  total_exercises: 914,
                  total_muscles: 24,
                  total_equipments: 14,
                  supported_languages: ['tr', 'en', 'all'],
                },
              }
            ),
            ...errorResponses(['500']),
          },
        },
      },
      '/api/v1/exercises': {
        get: {
          tags: ['Exercises'],
          summary: 'List & Filter Exercises',
          description: 'Search and filter across 900+ exercises by language, anatomical sub-muscle, activation threshold, equipment, difficulty, and workout tracking type.',
          'x-examples': [
            { label: 'Chest exercises (EN)', query: { muscle_group: 'chest', lang: 'en', limit: '10' } },
            { label: 'Turkish Cable search', query: { equipment: 'cable', lang: 'tr', limit: '10' } },
            { label: 'Exercises with animations', query: { has_visual: 'true', lang: 'en', limit: '10' } },
          ],
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language (en, tr, or all for bilingual payloads)' },
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search by exercise name, slug, or alias (e.g. bench, squat, lateral)' },
            { name: 'muscle', in: 'query', schema: { type: 'string' }, description: 'Target anatomical sub-muscle ID (e.g. lateral_deltoid, upper_chest)' },
            { name: 'muscle_group', in: 'query', schema: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'] }, description: 'Parent muscle group' },
            { name: 'equipment', in: 'query', schema: { type: 'string', enum: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight', 'ez_bar', 'kettlebell', 'band', 'pullup_bar', 'parallel_bars', 'medicine_ball', 'exercise_ball', 'foam_roller', 'other'] }, description: 'Equipment identifier' },
            { name: 'level', in: 'query', schema: { type: 'string', enum: ['beginner', 'intermediate', 'expert'] }, description: 'Difficulty level' },
            { name: 'tracking_type', in: 'query', schema: { type: 'string', enum: ['weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration', 'distance_duration'] }, description: 'Recommended workout logging format' },
            { name: 'min_activation', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 }, description: 'Minimum muscle activation score (1–100)' },
            { name: 'has_visual', in: 'query', schema: { type: 'string', enum: ['true', 'false'] }, description: 'Filter exercises that include instructional visual animations' },
            { name: 'popular', in: 'query', schema: { type: 'string', enum: ['true', 'false'] }, description: 'Filter foundational high-demand exercises' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number (1-indexed)' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Items per page (max 100)' },
          ],
          responses: {
            '200': jsonResponse(
              'Paginated list of matching exercises',
              {
                type: 'object',
                properties: {
                  data: { type: 'array', items: { $ref: '#/components/schemas/Exercise' } },
                  meta: { $ref: '#/components/schemas/PaginationMeta' },
                },
              },
              {
                data: [SAMPLE_EXERCISE],
                meta: { page: 1, limit: 10, total: 914, total_pages: 92, catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['400', '429', '500']),
          },
        },
      },
      '/api/v1/exercises/{id}': {
        get: {
          tags: ['Exercises'],
          summary: 'Get Exercise Detail',
          description: 'Returns step-by-step instructions, coaching cues, common mistakes, 0–100 muscle activation breakdown, biomechanical metrics, and WebP / Animated WebP media URLs.',
          'x-examples': [
            { label: 'Barbell Bench Press (EN)', path: { id: 'barbell-bench-press' }, query: { lang: 'en' } },
            { label: 'Horizontal Leg Press (TR)', path: { id: 'horizontal-leg-press' }, query: { lang: 'tr' } },
          ],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'barbell-bench-press' }, description: 'Exercise slug identifier' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': jsonResponse(
              'Complete exercise object',
              {
                type: 'object',
                properties: {
                  data: { $ref: '#/components/schemas/Exercise' },
                  meta: { type: 'object', properties: { catalog_version: { type: 'string' } } },
                },
              },
              {
                data: SAMPLE_EXERCISE,
                meta: { catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['404', '429', '500']),
          },
        },
      },
      '/api/v1/exercises/{id}/alternatives': {
        get: {
          tags: ['Exercises'],
          summary: 'Get Exercise Alternatives',
          description: 'Returns up to 6 high-activation alternative exercises targeting the same primary muscle when gym equipment is occupied or unavailable.',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'barbell-bench-press' }, description: 'Reference exercise slug' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': jsonResponse(
              'Ranked alternative exercises with shared primary muscle match reason',
              {
                type: 'object',
                properties: {
                  data: { type: 'array', items: { $ref: '#/components/schemas/Exercise' } },
                  meta: { type: 'object', properties: { count: { type: 'integer' }, catalog_version: { type: 'string' } } },
                },
              },
              {
                data: [
                  {
                    ...SAMPLE_EXERCISE,
                    id: 'cable-chest-fly',
                    name: 'Standing Cable Chest Fly',
                    match_reason: { shared_primary_muscle_id: 'mid_chest', activation_score: 95 },
                  },
                ],
                meta: { count: 6, catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['404', '429', '500']),
          },
        },
      },
      '/api/v1/exercises/sync': {
        get: {
          tags: ['Exercises'],
          summary: 'Offline Delta Sync',
          description: 'Returns only exercises updated after the provided ISO-8601 timestamp so Mobile & Web PWA clients can stay offline-first with minimal bandwidth.',
          parameters: [
            { name: 'since', in: 'query', schema: { type: 'string' }, description: 'ISO-8601 timestamp (omit for initial full sync)' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'all' }, description: 'Response language' },
          ],
          responses: {
            '200': jsonResponse(
              'Delta exercise payload',
              {
                type: 'object',
                properties: {
                  data: { type: 'array', items: { $ref: '#/components/schemas/Exercise' } },
                  meta: {
                    type: 'object',
                    properties: {
                      since: { type: ['string', 'null'] },
                      count: { type: 'integer' },
                      catalog_version: { type: 'string' },
                    },
                  },
                },
              },
              {
                data: [SAMPLE_EXERCISE],
                meta: { since: '2026-12-01T00:00:00Z', count: 1, catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['400', '429', '500']),
          },
        },
      },
      '/api/v1/muscles': {
        get: {
          tags: ['Anatomy Map'],
          summary: 'List Anatomical Sub-Muscles',
          description: 'Returns all 24 anatomical sub-muscles with scientific names, front/back anatomy view, SVG region IDs, weekly volume guides, and exercise counts.',
          'x-examples': [
            { label: 'Front anatomy regions', query: { view: 'front', lang: 'en' } },
            { label: 'Back anatomy regions', query: { view: 'back', lang: 'en' } },
          ],
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
            { name: 'view', in: 'query', schema: { type: 'string', enum: ['front', 'back'] }, description: 'Filter by front or back interactive body view' },
            { name: 'group', in: 'query', schema: { type: 'string', enum: ['chest', 'shoulders', 'back', 'arms', 'legs', 'core'] }, description: 'Parent muscle group' },
          ],
          responses: {
            '200': jsonResponse(
              'Anatomical sub-muscle catalog',
              {
                type: 'object',
                properties: {
                  data: { type: 'array', items: { $ref: '#/components/schemas/MuscleDetail' } },
                  meta: { type: 'object', properties: { count: { type: 'integer' }, catalog_version: { type: 'string' } } },
                },
              },
              {
                data: [
                  {
                    id: 'lateral_deltoid',
                    name: 'Lateral Deltoid',
                    scientific_name: 'Musculus Deltoideus (Pars Acromialis)',
                    parent_group: 'shoulders',
                    body_part: 'upper',
                    anatomy_view: 'both',
                    svg_region_id: 'deltoid_lateral',
                    exercise_count: 18,
                  },
                ],
                meta: { count: 24, catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['429', '500']),
          },
        },
      },
      '/api/v1/muscles/{id}': {
        get: {
          tags: ['Anatomy Map'],
          summary: 'Get Muscle & Ranked Exercises',
          description: 'Powers tapping any muscle on the interactive human body map: returns muscle anatomy, weekly set & recovery guidelines, and all exercises ranked by activation_score DESC.',
          'x-examples': [
            { label: 'Lateral Deltoid (EN)', path: { id: 'lateral_deltoid' }, query: { lang: 'en' } },
            { label: 'Upper Chest Primary Only', path: { id: 'upper_chest' }, query: { role: 'primary', lang: 'en' } },
          ],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string', default: 'lateral_deltoid' }, description: 'Anatomical sub-muscle ID' },
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
            { name: 'role', in: 'query', schema: { type: 'string', enum: ['primary', 'secondary', 'stabilizer'] }, description: 'Filter exercises by muscle role' },
          ],
          responses: {
            '200': jsonResponse(
              'Muscle anatomy and activation-ranked exercises',
              {
                type: 'object',
                properties: {
                  data: {
                    type: 'object',
                    properties: {
                      muscle: { $ref: '#/components/schemas/MuscleDetail' },
                      exercises: { type: 'array', items: { $ref: '#/components/schemas/MuscleRankedExercise' } },
                    },
                  },
                  meta: { type: 'object', properties: { count: { type: 'integer' }, catalog_version: { type: 'string' } } },
                },
              },
              {
                data: {
                  muscle: {
                    id: 'lateral_deltoid',
                    name: 'Lateral Deltoid',
                    scientific_name: 'Musculus Deltoideus (Pars Acromialis)',
                    svg_region_id: 'deltoid_lateral',
                    training_guide: {
                      recommended_weekly_sets_min: 12,
                      recommended_weekly_sets_max: 20,
                      optimal_rep_range: '10-20',
                      recovery_hours: 36,
                      training_frequency_per_week: '2-4',
                    },
                  },
                  exercises: [
                    {
                      id: 'cable-lateral-raise',
                      name: 'Cable Lateral Raise',
                      role: 'primary',
                      activation_score: 97,
                      stimulation_level: 'very_high',
                      tension_profile: 'lengthened',
                      sfr_score: 5,
                    },
                  ],
                },
                meta: { count: 18, catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['404', '429', '500']),
          },
        },
      },
      '/api/v1/filters': {
        get: {
          tags: ['Metadata'],
          summary: 'List Filter Facets',
          description: 'Returns localized equipments, muscle groups, difficulty levels, tracking types, and categories with live exercise counts.',
          parameters: [
            { name: 'lang', in: 'query', schema: { type: 'string', enum: ['en', 'tr', 'all'], default: 'en' }, description: 'Response language' },
          ],
          responses: {
            '200': jsonResponse(
              'Dynamic filter facets',
              {
                type: 'object',
                properties: {
                  data: {
                    type: 'object',
                    properties: {
                      equipments: { type: 'array', items: { $ref: '#/components/schemas/Equipment' } },
                      muscle_groups: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, exercise_count: { type: 'integer' } } } },
                      levels: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, exercise_count: { type: 'integer' } } } },
                      tracking_types: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, exercise_count: { type: 'integer' } } } },
                      categories: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, exercise_count: { type: 'integer' } } } },
                    },
                  },
                  meta: { type: 'object', properties: { catalog_version: { type: 'string' } } },
                },
              },
              {
                data: {
                  equipments: [{ id: 'barbell', name: 'Barbell', icon_key: 'barbell', exercise_count: 280 }],
                  muscle_groups: [{ id: 'chest', name: 'Chest', exercise_count: 112 }],
                  levels: [{ id: 'beginner', name: 'Beginner', exercise_count: 520 }],
                  tracking_types: [{ id: 'weight_reps', name: 'Weight & Reps', exercise_count: 680 }],
                  categories: [{ id: 'strength', exercise_count: 720 }],
                },
                meta: { catalog_version: '2026.12.15-v2-full' },
              }
            ),
            ...errorResponses(['429', '500']),
          },
        },
      },
    },
  };
}
