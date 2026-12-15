import { safeJsonParse, type LangMode } from '../../types/api.js';
import type { ExerciseMuscleRow, ExerciseRow } from './repository.js';

export function serializeMuscleLink(row: ExerciseMuscleRow, lang: LangMode) {
  const base = {
    muscle_id: row.muscle_id,
    parent_group: row.parent_group,
    svg_region_id: row.svg_region_id,
    role: row.role,
    activation_score: row.activation_score,
    stimulation_level: row.stimulation_level,
    tension_profile: row.tension_profile,
  };

  if (lang === 'all') {
    return {
      ...base,
      name_tr: row.name_tr,
      name_en: row.name_en,
      note_tr: row.note_tr,
      note_en: row.note_en,
    };
  }

  return {
    ...base,
    name: lang === 'tr' ? row.name_tr : row.name_en,
    note: lang === 'tr' ? row.note_tr : row.note_en,
  };
}

export function serializeExercise(
  row: ExerciseRow,
  muscles: ExerciseMuscleRow[],
  lang: LangMode
) {
  const aliases = safeJsonParse<string[]>(row.aliases_json, []);
  const instructionsTr = safeJsonParse<string[]>(row.instructions_tr_json, []);
  const instructionsEn = safeJsonParse<string[]>(row.instructions_en_json, []);
  const tipsTr = safeJsonParse<string[]>(row.tips_tr_json, []);
  const tipsEn = safeJsonParse<string[]>(row.tips_en_json, []);
  const mistakesTr = safeJsonParse<string[]>(row.common_mistakes_tr_json, []);
  const mistakesEn = safeJsonParse<string[]>(row.common_mistakes_en_json, []);
  const frames = safeJsonParse<string[]>(row.frames_json, []);

  const common = {
    id: row.id,
    slug: row.slug,
    aliases,
    category: row.category,
    tracking_type: row.tracking_type,
    laterality: row.laterality,
    mechanic: row.mechanic,
    force: row.force,
    level: row.level,
    equipment:
      lang === 'all'
        ? {
            id: row.equipment_id,
            name_tr: row.equipment_name_tr,
            name_en: row.equipment_name_en,
            icon_key: row.equipment_icon_key,
          }
        : {
            id: row.equipment_id,
            name: lang === 'tr' ? row.equipment_name_tr : row.equipment_name_en,
            icon_key: row.equipment_icon_key,
          },
    metrics: {
      met_value: row.met_value,
      sfr_score: row.sfr_score,
      fatigue_level: row.fatigue_level,
      default_rest_seconds: row.default_rest_seconds,
      recommended_rep_range: row.recommended_rep_range,
    },
    muscles: muscles.map((m) => serializeMuscleLink(m, lang)),
    media: {
      image_url: row.image_url,
      thumbnail_url: row.thumbnail_url,
      animated_url: row.animated_url,
      frames,
      frame_interval_ms: row.frame_interval_ms,
      visual_status: row.visual_status,
      theme: row.theme,
    },
    is_popular: row.is_popular === 1,
    updated_at: row.updated_at,
  };

  if (lang === 'all') {
    return {
      ...common,
      name_tr: row.name_tr,
      name_en: row.name_en,
      summary_tr: row.summary_tr,
      summary_en: row.summary_en,
      instructions_tr: instructionsTr,
      instructions_en: instructionsEn,
      tips_tr: tipsTr,
      tips_en: tipsEn,
      common_mistakes_tr: mistakesTr,
      common_mistakes_en: mistakesEn,
    };
  }

  return {
    ...common,
    name: lang === 'tr' ? row.name_tr : row.name_en,
    name_en: row.name_en,
    summary: lang === 'tr' ? row.summary_tr : row.summary_en,
    instructions: lang === 'tr' ? instructionsTr : instructionsEn,
    tips: lang === 'tr' ? tipsTr : tipsEn,
    common_mistakes: lang === 'tr' ? mistakesTr : mistakesEn,
  };
}
