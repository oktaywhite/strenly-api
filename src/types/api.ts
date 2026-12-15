export type LangMode = 'tr' | 'en' | 'all';

export type ExerciseCategory =
  | 'strength'
  | 'cardio'
  | 'stretching'
  | 'plyometrics'
  | 'powerlifting'
  | 'olympic_weightlifting';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'expert';
export type ExerciseMechanic = 'compound' | 'isolation';
export type ExerciseForce = 'push' | 'pull' | 'static';
export type ExerciseLaterality = 'bilateral' | 'unilateral';
export type TrackingType =
  | 'weight_reps'
  | 'bodyweight_reps'
  | 'assisted_bodyweight'
  | 'duration'
  | 'distance_duration';

export type FatigueLevel = 'low' | 'moderate' | 'high';
export type VisualStatus = 'pending' | 'generated' | 'verified';
export type MuscleRole = 'primary' | 'secondary' | 'stabilizer';
export type StimulationLevel = 'very_high' | 'high' | 'moderate' | 'low';
export type TensionProfile = 'lengthened' | 'mid_range' | 'shortened';
export type MuscleParentGroup = 'chest' | 'shoulders' | 'back' | 'arms' | 'legs' | 'core';
export type BodyPart = 'upper' | 'lower' | 'core';
export type AnatomyView = 'front' | 'back' | 'both';

export interface ApiSuccessEnvelope<T> {
  data: T;
  meta: {
    catalog_version: string;
    page?: number;
    limit?: number;
    total?: number;
    total_pages?: number;
    since?: string;
    count?: number;
  };
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
