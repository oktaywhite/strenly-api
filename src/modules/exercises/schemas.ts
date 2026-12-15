import { z } from 'zod';

export const LangSchema = z.enum(['tr', 'en', 'all']).default('tr');

const BooleanQuerySchema = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1');

export const ExerciseListQuerySchema = z.object({
  lang: LangSchema,
  q: z.string().trim().min(1).max(100).optional(),
  muscle: z.string().trim().min(1).max(60).optional(),
  muscle_group: z.enum(['chest', 'shoulders', 'back', 'arms', 'legs', 'core']).optional(),
  equipment: z.string().trim().min(1).max(40).optional(),
  category: z
    .enum(['strength', 'cardio', 'stretching', 'plyometrics', 'powerlifting', 'olympic_weightlifting'])
    .optional(),
  level: z.enum(['beginner', 'intermediate', 'expert']).optional(),
  mechanic: z.enum(['compound', 'isolation']).optional(),
  force: z.enum(['push', 'pull', 'static']).optional(),
  laterality: z.enum(['bilateral', 'unilateral']).optional(),
  tracking_type: z
    .enum(['weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration', 'distance_duration'])
    .optional(),
  min_activation: z.coerce.number().int().min(1).max(100).optional(),
  popular: BooleanQuerySchema.optional(),
  has_visual: BooleanQuerySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ExerciseListQuery = z.infer<typeof ExerciseListQuerySchema>;

export const SyncQuerySchema = z.object({
  since: z.string().datetime().optional(),
  lang: LangSchema,
});

export const AdminExerciseMuscleInputSchema = z.object({
  muscle_id: z.string().min(1),
  role: z.enum(['primary', 'secondary', 'stabilizer']),
  activation_score: z.number().int().min(1).max(100),
  stimulation_level: z.enum(['very_high', 'high', 'moderate', 'low']),
  tension_profile: z.enum(['lengthened', 'mid_range', 'shortened']),
  note_tr: z.string().min(1),
  note_en: z.string().min(1),
});

export const AdminCreateExerciseSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be kebab-case'),
  name_tr: z.string().min(2),
  name_en: z.string().min(2),
  aliases: z.array(z.string()).default([]),
  summary_tr: z.string().min(5),
  summary_en: z.string().min(5),
  category: z.enum([
    'strength',
    'cardio',
    'stretching',
    'plyometrics',
    'powerlifting',
    'olympic_weightlifting',
  ]),
  equipment_id: z.string().min(1),
  level: z.enum(['beginner', 'intermediate', 'expert']),
  mechanic: z.enum(['compound', 'isolation']),
  force: z.enum(['push', 'pull', 'static']),
  laterality: z.enum(['bilateral', 'unilateral']),
  tracking_type: z.enum([
    'weight_reps',
    'bodyweight_reps',
    'assisted_bodyweight',
    'duration',
    'distance_duration',
  ]),
  met_value: z.number().positive().max(25),
  sfr_score: z.number().int().min(1).max(5),
  fatigue_level: z.enum(['low', 'moderate', 'high']),
  default_rest_seconds: z.number().int().min(15).max(600),
  recommended_rep_range: z.string().min(1).max(20),
  instructions_tr: z.array(z.string()).default([]),
  instructions_en: z.array(z.string()).default([]),
  tips_tr: z.array(z.string()).default([]),
  tips_en: z.array(z.string()).default([]),
  common_mistakes_tr: z.array(z.string()).default([]),
  common_mistakes_en: z.array(z.string()).default([]),
  visual_status: z.enum(['pending', 'generated', 'verified']).default('pending'),
  is_popular: z.boolean().default(false),
  muscles: z.array(AdminExerciseMuscleInputSchema).min(1),
});
