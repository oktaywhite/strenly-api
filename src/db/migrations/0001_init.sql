-- Strenly Standalone Exercise API — Initial Cloudflare D1 (SQLite) Schema
-- Supports Bilingual (TR/EN), Interactive Anatomical Muscle Map, Activation/Stimulation Scoring,
-- Workout Tracker Metadata, Tap-to-Play Animated WebP Media, and Mobile/Browser Offline Delta Sync.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS equipments (
  id TEXT PRIMARY KEY,
  name_tr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  icon_key TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS muscles (
  id TEXT PRIMARY KEY,
  name_tr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  parent_group TEXT NOT NULL CHECK (parent_group IN ('chest', 'shoulders', 'back', 'arms', 'legs', 'core')),
  body_part TEXT NOT NULL CHECK (body_part IN ('upper', 'lower', 'core')),
  anatomy_view TEXT NOT NULL CHECK (anatomy_view IN ('front', 'back', 'both')),
  svg_region_id TEXT NOT NULL,
  function_tr TEXT NOT NULL,
  function_en TEXT NOT NULL,
  recommended_weekly_sets_min INTEGER NOT NULL,
  recommended_weekly_sets_max INTEGER NOT NULL,
  optimal_rep_range TEXT NOT NULL,
  recovery_hours INTEGER NOT NULL,
  training_frequency_per_week TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercises (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_tr TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases_json TEXT NOT NULL DEFAULT '[]',
  summary_tr TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('strength', 'cardio', 'stretching', 'plyometrics', 'powerlifting', 'olympic_weightlifting')),
  equipment_id TEXT NOT NULL REFERENCES equipments(id),
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'expert')),
  mechanic TEXT NOT NULL CHECK (mechanic IN ('compound', 'isolation')),
  force TEXT NOT NULL CHECK (force IN ('push', 'pull', 'static')),
  laterality TEXT NOT NULL CHECK (laterality IN ('bilateral', 'unilateral')),
  tracking_type TEXT NOT NULL CHECK (tracking_type IN ('weight_reps', 'bodyweight_reps', 'assisted_bodyweight', 'duration', 'distance_duration')),
  met_value REAL NOT NULL,
  sfr_score INTEGER NOT NULL CHECK (sfr_score BETWEEN 1 AND 5),
  fatigue_level TEXT NOT NULL CHECK (fatigue_level IN ('low', 'moderate', 'high')),
  default_rest_seconds INTEGER NOT NULL,
  recommended_rep_range TEXT NOT NULL,
  instructions_tr_json TEXT NOT NULL DEFAULT '[]',
  instructions_en_json TEXT NOT NULL DEFAULT '[]',
  tips_tr_json TEXT NOT NULL DEFAULT '[]',
  tips_en_json TEXT NOT NULL DEFAULT '[]',
  common_mistakes_tr_json TEXT NOT NULL DEFAULT '[]',
  common_mistakes_en_json TEXT NOT NULL DEFAULT '[]',
  image_url TEXT,
  thumbnail_url TEXT,
  animated_url TEXT,
  frames_json TEXT NOT NULL DEFAULT '[]',
  frame_interval_ms INTEGER NOT NULL DEFAULT 900,
  visual_status TEXT NOT NULL DEFAULT 'pending' CHECK (visual_status IN ('pending', 'generated', 'verified')),
  theme TEXT NOT NULL DEFAULT 'dark-lime-alien',
  is_popular INTEGER NOT NULL DEFAULT 0 CHECK (is_popular IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercise_muscles (
  exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  muscle_id TEXT NOT NULL REFERENCES muscles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('primary', 'secondary', 'stabilizer')),
  activation_score INTEGER NOT NULL CHECK (activation_score BETWEEN 1 AND 100),
  stimulation_level TEXT NOT NULL CHECK (stimulation_level IN ('very_high', 'high', 'moderate', 'low')),
  tension_profile TEXT NOT NULL CHECK (tension_profile IN ('lengthened', 'mid_range', 'shortened')),
  note_tr TEXT NOT NULL,
  note_en TEXT NOT NULL,
  PRIMARY KEY (exercise_id, muscle_id)
);

CREATE TABLE IF NOT EXISTS catalog_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Indexes for fast multi-filter queries, muscle-map ranking, and offline delta sync
CREATE INDEX IF NOT EXISTS idx_exercises_equipment ON exercises(equipment_id);
CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);
CREATE INDEX IF NOT EXISTS idx_exercises_level ON exercises(level);
CREATE INDEX IF NOT EXISTS idx_exercises_tracking ON exercises(tracking_type);
CREATE INDEX IF NOT EXISTS idx_exercises_popular ON exercises(is_popular);
CREATE INDEX IF NOT EXISTS idx_exercises_visual_status ON exercises(visual_status);
CREATE INDEX IF NOT EXISTS idx_exercises_updated_at ON exercises(updated_at);
CREATE INDEX IF NOT EXISTS idx_exercise_muscles_muscle_rank ON exercise_muscles(muscle_id, activation_score DESC);
CREATE INDEX IF NOT EXISTS idx_exercise_muscles_exercise_rank ON exercise_muscles(exercise_id, activation_score DESC);
CREATE INDEX IF NOT EXISTS idx_muscles_parent_group ON muscles(parent_group);
