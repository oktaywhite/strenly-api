import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EXERCISES_SEED, type ExerciseMuscleSeed, type ExerciseSeed } from '../src/db/data/exercises.js';
import type {
  ExerciseCategory,
  ExerciseForce,
  ExerciseLaterality,
  ExerciseLevel,
  ExerciseMechanic,
  FatigueLevel,
  StimulationLevel,
  TensionProfile,
  TrackingType,
} from '../src/types/api.js';

const SOURCE_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

interface RawFreeExercise {
  id: string;
  name: string;
  force?: string | null;
  level?: string | null;
  mechanic?: string | null;
  equipment?: string | null;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  instructions?: string[];
  category?: string | null;
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapEquipment(raw: string | null | undefined, nameLower: string): string {
  if (nameLower.includes('pull-up') || nameLower.includes('pullup') || nameLower.includes('chin-up')) {
    return 'pullup_bar';
  }
  if (nameLower.includes('dip') && (raw === 'body only' || !raw)) {
    return 'parallel_bars';
  }
  switch ((raw ?? '').toLowerCase()) {
    case 'barbell':
      return 'barbell';
    case 'dumbbell':
      return 'dumbbell';
    case 'cable':
      return 'cable';
    case 'machine':
      return 'machine';
    case 'body only':
      return 'bodyweight';
    case 'e-z curl bar':
      return 'ez_bar';
    case 'kettlebells':
      return 'kettlebell';
    case 'bands':
      return 'band';
    case 'medicine ball':
      return 'medicine_ball';
    case 'exercise ball':
      return 'exercise_ball';
    case 'foam roll':
      return 'foam_roller';
    default:
      return 'other';
  }
}

function mapCategory(raw: string | null | undefined): ExerciseCategory {
  switch ((raw ?? '').toLowerCase()) {
    case 'cardio':
      return 'cardio';
    case 'stretching':
      return 'stretching';
    case 'plyometrics':
      return 'plyometrics';
    case 'powerlifting':
      return 'powerlifting';
    case 'olympic weightlifting':
      return 'olympic_weightlifting';
    default:
      return 'strength';
  }
}

function mapLevel(raw: string | null | undefined): ExerciseLevel {
  switch ((raw ?? '').toLowerCase()) {
    case 'beginner':
      return 'beginner';
    case 'expert':
      return 'expert';
    default:
      return 'intermediate';
  }
}

function mapMechanic(raw: string | null | undefined): ExerciseMechanic {
  return (raw ?? '').toLowerCase() === 'isolation' ? 'isolation' : 'compound';
}

function mapForce(raw: string | null | undefined): ExerciseForce {
  switch ((raw ?? '').toLowerCase()) {
    case 'push':
      return 'push';
    case 'pull':
      return 'pull';
    default:
      return 'static';
  }
}

function detectLaterality(nameLower: string): ExerciseLaterality {
  const unilateralHints = [
    'one-arm',
    'one arm',
    'single-arm',
    'single arm',
    'one-leg',
    'one leg',
    'single-leg',
    'single leg',
    'unilateral',
    'alternating',
    'lunge',
    'split squat',
    'bulgarian',
    'step-up',
    'step up',
    'concentration curl',
  ];
  return unilateralHints.some((hint) => nameLower.includes(hint)) ? 'unilateral' : 'bilateral';
}

function detectTrackingType(
  category: ExerciseCategory,
  equipmentId: string,
  force: ExerciseForce,
  nameLower: string
): TrackingType {
  if (category === 'cardio') {
    return nameLower.includes('run') || nameLower.includes('jog') || nameLower.includes('row') || nameLower.includes('cycl')
      ? 'distance_duration'
      : 'duration';
  }
  if (category === 'stretching' || force === 'static' || nameLower.includes('plank') || nameLower.includes('hold') || nameLower.includes('stretch')) {
    return 'duration';
  }
  if (nameLower.includes('assisted')) {
    return 'assisted_bodyweight';
  }
  if (equipmentId === 'bodyweight' || equipmentId === 'pullup_bar' || equipmentId === 'parallel_bars') {
    return 'bodyweight_reps';
  }
  return 'weight_reps';
}

function mapSubMuscle(rawMuscle: string, nameLower: string): string | null {
  const m = rawMuscle.toLowerCase();
  if (m === 'chest') {
    if (nameLower.includes('incline') || nameLower.includes('low-to-high')) return 'upper_chest';
    if (nameLower.includes('decline') || nameLower.includes('dip')) return 'lower_chest';
    return 'mid_chest';
  }
  if (m === 'shoulders') {
    if (nameLower.includes('lateral') || nameLower.includes('side raise') || nameLower.includes('upright row')) {
      return 'lateral_deltoid';
    }
    if (nameLower.includes('rear') || nameLower.includes('reverse fly') || nameLower.includes('face pull') || nameLower.includes('bent-over raise')) {
      return 'posterior_deltoid';
    }
    return 'anterior_deltoid';
  }
  if (m === 'lats') return 'lats';
  if (m === 'middle back') return 'mid_back';
  if (m === 'lower back') return 'erector_spinae';
  if (m === 'traps' || m === 'neck') return 'upper_trapezius';
  if (m === 'biceps') {
    if (nameLower.includes('hammer') || nameLower.includes('cross-body')) return 'brachialis';
    if (nameLower.includes('preacher') || nameLower.includes('concentration') || nameLower.includes('spider')) {
      return 'biceps_short_head';
    }
    return 'biceps_long_head';
  }
  if (m === 'triceps') {
    if (nameLower.includes('overhead') || nameLower.includes('french') || nameLower.includes('skull')) {
      return 'triceps_long_head';
    }
    return 'triceps_lateral_medial';
  }
  if (m === 'forearms') return 'forearms';
  if (m === 'quadriceps') return 'quadriceps';
  if (m === 'hamstrings') return 'hamstrings';
  if (m === 'glutes' || m === 'abductors') return 'glutes';
  if (m === 'adductors') return 'adductors';
  if (m === 'calves') return 'calves';
  if (m === 'abdominals') {
    if (nameLower.includes('twist') || nameLower.includes('oblique') || nameLower.includes('side bend') || nameLower.includes('side plank') || nameLower.includes('woodchop')) {
      return 'obliques';
    }
    if (nameLower.includes('plank') || nameLower.includes('vacuum') || nameLower.includes('dead bug') || nameLower.includes('bird dog')) {
      return 'transverse_abdominis';
    }
    return 'rectus_abdominis';
  }
  return null;
}

function stimulationFromScore(score: number): StimulationLevel {
  if (score >= 90) return 'very_high';
  if (score >= 70) return 'high';
  if (score >= 45) return 'moderate';
  return 'low';
}

function detectTensionProfile(mechanic: ExerciseMechanic, equipmentId: string, nameLower: string): TensionProfile {
  if (nameLower.includes('incline') || nameLower.includes('overhead') || nameLower.includes('rdl') || nameLower.includes('romanian') || nameLower.includes('fly') || nameLower.includes('stretch')) {
    return 'lengthened';
  }
  if (equipmentId === 'cable' || nameLower.includes('curl') || nameLower.includes('extension') || nameLower.includes('pushdown') || nameLower.includes('raise')) {
    return 'shortened';
  }
  return mechanic === 'compound' ? 'lengthened' : 'mid_range';
}

function buildMuscleLinks(raw: RawFreeExercise, mechanic: ExerciseMechanic, equipmentId: string): ExerciseMuscleSeed[] {
  const nameLower = raw.name.toLowerCase();
  const tensionProfile = detectTensionProfile(mechanic, equipmentId, nameLower);
  const seen = new Set<string>();
  const links: ExerciseMuscleSeed[] = [];

  for (const pm of raw.primaryMuscles ?? []) {
    const mapped = mapSubMuscle(pm, nameLower);
    if (!mapped || seen.has(mapped)) continue;
    seen.add(mapped);
    const score = mechanic === 'isolation' ? 92 : 88;
    links.push({
      muscle_id: mapped,
      role: 'primary',
      activation_score: score,
      stimulation_level: stimulationFromScore(score),
      tension_profile: tensionProfile,
      note_tr: `${raw.name} hareketinin birincil hedef kası olarak yüksek gerilim alır.`,
      note_en: `Primary target muscle receiving high mechanical tension during ${raw.name}.`,
    });
  }

  for (const sm of raw.secondaryMuscles ?? []) {
    const mapped = mapSubMuscle(sm, nameLower);
    if (!mapped || seen.has(mapped)) continue;
    seen.add(mapped);
    const score = mechanic === 'compound' ? 58 : 42;
    links.push({
      muscle_id: mapped,
      role: 'secondary',
      activation_score: score,
      stimulation_level: stimulationFromScore(score),
      tension_profile: 'mid_range',
      note_tr: `Hareket boyunca yardımcı (sinerjist) kas olarak destek sağlar.`,
      note_en: `Provides synergistic secondary support throughout the movement.`,
    });
  }

  if (links.length === 0) {
    links.push({
      muscle_id: 'transverse_abdominis',
      role: 'primary',
      activation_score: 75,
      stimulation_level: 'high',
      tension_profile: 'mid_range',
      note_tr: 'Gövde stabilizasyonunu ve hareket kontrolünü destekler.',
      note_en: 'Supports core stabilization and movement control.',
    });
  }

  return links;
}

const MUSCLE_TR_LABELS: Record<string, string> = {
  upper_chest: 'Üst Göğüs',
  mid_chest: 'Göğüs',
  lower_chest: 'Alt Göğüs',
  anterior_deltoid: 'Ön Omuz',
  lateral_deltoid: 'Yan Omuz',
  posterior_deltoid: 'Arka Omuz',
  lats: 'Kanat / Sırt',
  upper_trapezius: 'Üst Trapez',
  mid_back: 'Orta Sırt',
  erector_spinae: 'Bel',
  biceps_long_head: 'Biceps',
  biceps_short_head: 'Biceps',
  brachialis: 'Brachialis',
  triceps_long_head: 'Triceps',
  triceps_lateral_medial: 'Triceps',
  forearms: 'Ön Kol',
  quadriceps: 'Ön Bacak',
  hamstrings: 'Arka Bacak',
  glutes: 'Kalça',
  adductors: 'İç Bacak',
  calves: 'Baldır',
  rectus_abdominis: 'Karın',
  obliques: 'Yan Karın',
  transverse_abdominis: 'Derin Core',
};

const EQUIPMENT_TR_LABELS: Record<string, string> = {
  barbell: 'halter',
  dumbbell: 'dambıl',
  cable: 'kablo',
  machine: 'makine',
  bodyweight: 'vücut ağırlığı',
  ez_bar: 'Z-Bar',
  kettlebell: 'kettlebell',
  band: 'direnç bandı',
  pullup_bar: 'barfiks demiri',
  parallel_bars: 'paralel bar',
  medicine_ball: 'sağlık topu',
  exercise_ball: 'pilates topu',
  foam_roller: 'foam roller',
  other: 'özel ekipman',
};

async function main() {
  console.log(`Fetching public-domain exercise catalog from ${SOURCE_URL}...`);
  const res = await fetch(SOURCE_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch catalog: HTTP ${res.status}`);
  }
  const rawList = (await res.json()) as RawFreeExercise[];

  const curatedIds = new Set(EXERCISES_SEED.map((e) => e.id));
  const curatedNames = new Set(EXERCISES_SEED.map((e) => e.name_en.toLowerCase()));
  const usedSlugs = new Set<string>(curatedIds);

  const imported: ExerciseSeed[] = [];

  for (const raw of rawList) {
    if (!raw.name || curatedNames.has(raw.name.toLowerCase())) continue;

    let slug = toSlug(raw.name);
    if (!slug) continue;
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${toSlug(raw.id).slice(0, 8)}`;
    }
    if (usedSlugs.has(slug)) continue;
    usedSlugs.add(slug);

    const nameLower = raw.name.toLowerCase();
    const equipmentId = mapEquipment(raw.equipment, nameLower);
    const category = mapCategory(raw.category);
    const level = mapLevel(raw.level);
    const mechanic = mapMechanic(raw.mechanic);
    const force = mapForce(raw.force);
    const laterality = detectLaterality(nameLower);
    const trackingType = detectTrackingType(category, equipmentId, force, nameLower);
    const muscles = buildMuscleLinks(raw, mechanic, equipmentId);

    const primaryMuscleId = muscles[0]?.muscle_id ?? 'mid_chest';
    const primaryTr = MUSCLE_TR_LABELS[primaryMuscleId] ?? 'Kas';
    const equipTr = EQUIPMENT_TR_LABELS[equipmentId] ?? 'ekipman';
    const fatigue: FatigueLevel =
      category === 'powerlifting' || category === 'olympic_weightlifting'
        ? 'high'
        : mechanic === 'compound'
          ? 'moderate'
          : 'low';
    const sfrScore = mechanic === 'isolation' ? 5 : fatigue === 'high' ? 3 : 4;
    const metValue =
      category === 'cardio' || category === 'plyometrics'
        ? 7.0
        : category === 'stretching'
          ? 2.5
          : mechanic === 'compound'
            ? 5.0
            : 3.6;

    const instructionsEn = (raw.instructions ?? []).filter((s) => s.trim().length > 0);

    imported.push({
      id: slug,
      name_tr: raw.name,
      name_en: raw.name,
      aliases: [raw.id.replaceAll('_', ' ')],
      summary_tr: `${primaryTr} odaklı ${equipTr} egzersizi (${mechanic === 'compound' ? 'çok eklemli' : 'izole'}).`,
      summary_en: `${mechanic === 'compound' ? 'Compound' : 'Isolation'} ${category.replaceAll('_', ' ')} exercise targeting ${primaryMuscleId.replaceAll('_', ' ')}.`,
      category,
      equipment_id: equipmentId,
      level,
      mechanic,
      force,
      laterality,
      tracking_type: trackingType,
      met_value: metValue,
      sfr_score: sfrScore,
      fatigue_level: fatigue,
      default_rest_seconds: mechanic === 'compound' ? 120 : 75,
      recommended_rep_range:
        trackingType === 'duration'
          ? '30-60s'
          : mechanic === 'compound'
            ? '6-12'
            : '10-15',
      instructions_tr: instructionsEn,
      instructions_en: instructionsEn,
      tips_tr: ['Hareket boyunca kontrollü tempo ve tam hareket açıklığı koruyun.'],
      tips_en: ['Maintain controlled tempo and full range of motion throughout each rep.'],
      common_mistakes_tr: ['Momentum kullanarak ağırlığı savurmak'],
      common_mistakes_en: ['Using body momentum instead of target muscle control'],
      visual_status: 'pending',
      is_popular: false,
      muscles,
    });
  }

  const outPath = resolve(process.cwd(), 'src/db/data/imported-exercises.json');
  writeFileSync(outPath, JSON.stringify(imported, null, 2), 'utf8');
  console.log(
    `Imported ${imported.length} additional real exercises -> ${outPath} (Total catalog: ${EXERCISES_SEED.length + imported.length} exercises).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
