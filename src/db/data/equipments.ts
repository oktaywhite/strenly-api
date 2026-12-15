export interface EquipmentSeed {
  id: string;
  name_tr: string;
  name_en: string;
  icon_key: string;
}

export const EQUIPMENTS_SEED: EquipmentSeed[] = [
  { id: 'barbell', name_tr: 'Halter (Barbell)', name_en: 'Barbell', icon_key: 'barbell' },
  { id: 'dumbbell', name_tr: 'Dambıl (Dumbbell)', name_en: 'Dumbbell', icon_key: 'dumbbell' },
  { id: 'cable', name_tr: 'Kablo İstasyonu', name_en: 'Cable Machine', icon_key: 'cable' },
  { id: 'machine', name_tr: 'Ağırlık Makinesi', name_en: 'Machine', icon_key: 'machine' },
  { id: 'bodyweight', name_tr: 'Vücut Ağırlığı', name_en: 'Bodyweight', icon_key: 'bodyweight' },
  { id: 'ez_bar', name_tr: 'Z-Bar (EZ-Bar)', name_en: 'EZ-Bar', icon_key: 'ez-bar' },
  { id: 'kettlebell', name_tr: 'Kettlebell', name_en: 'Kettlebell', icon_key: 'kettlebell' },
  { id: 'band', name_tr: 'Direnç Bandı', name_en: 'Resistance Band', icon_key: 'band' },
  { id: 'pullup_bar', name_tr: 'Barfiks Demiri', name_en: 'Pull-Up Bar', icon_key: 'pullup-bar' },
  { id: 'parallel_bars', name_tr: 'Paralel Bar (Dips)', name_en: 'Parallel Bars', icon_key: 'parallel-bars' },
  { id: 'medicine_ball', name_tr: 'Sağlık Topu', name_en: 'Medicine Ball', icon_key: 'medicine-ball' },
  { id: 'exercise_ball', name_tr: 'Pilates Topu', name_en: 'Exercise Ball', icon_key: 'exercise-ball' },
  { id: 'foam_roller', name_tr: 'Foam Roller', name_en: 'Foam Roller', icon_key: 'foam-roller' },
  { id: 'other', name_tr: 'Diğer Ekipman', name_en: 'Other Equipment', icon_key: 'other' },
];
