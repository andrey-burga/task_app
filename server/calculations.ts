export interface MacroGoals {
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
}

export interface BmrInput {
  weight_kg: number;
  height_cm?: number | null;
  age?: number | null;
  is_male?: boolean;
  body_fat_pct?: number | null;
}

export interface NutritionProfileInput {
  age: number;
  weight: number;
  height: number;
  sex: string;
  activity_level: string;
  goal: string;
  body_fat_pct?: number | null;
}

export interface BmiResult {
  bmi: number;
  classification: "Desconocido" | "Bajo peso" | "Normal" | "Sobrepeso" | "Obesidad";
}

export interface SkinfoldInputs {
  triceps?: number | null;
  biceps?: number | null;
  subscapular?: number | null;
  suprailiac?: number | null;
  abdominal?: number | null;
  thigh?: number | null;
  calf?: number | null;
  chest?: number | null;
  iliac_crest?: number | null;
  axilla?: number | null;
}

export interface PerimeterInputs {
  waist?: number | null;
  neck?: number | null;
  arm_flexed?: number | null;
  calf?: number | null;
  shoulder?: number | null;
  chest?: number | null;
  abdomen?: number | null;
  hip?: number | null;
  arm_relaxed?: number | null;
  forearm?: number | null;
  thigh?: number | null;
}

export interface BreadthInputs {
  humerus?: number | null;
  femur?: number | null;
  biacromial?: number | null;
  wrist?: number | null;
  biiliocristal?: number | null;
  ankle?: number | null;
}

export interface BasicMeasurementInputs {
  weight: number;
  height: number;
  heart_rate?: number | null;
  systolic_pressure?: number | null;
  diastolic_pressure?: number | null;
}

export interface SomatotypeResult {
  endomorphy: number;
  mesomorphy: number;
  ectomorphy: number;
  somatochart_x: number;
  somatochart_y: number;
  classification: string;
}

export interface AssessmentCalculationInput {
  assessmentId: number;
  weightKg: number;
  heightCm: number;
  age: number;
  isMale: boolean;
  activityLevel: string;
  skinfolds?: SkinfoldInputs | null;
  perimeters?: PerimeterInputs | null;
  breadths?: BreadthInputs | null;
}

export interface AssessmentCalculationOutput {
  id: number;
  assessment_id: number;
  bmi: number | null;
  body_density: number | null;
  body_fat_percentage: number | null;
  fat_mass: number | null;
  lean_mass: number | null;
  skeletal_muscle_mass: number | null;
  bone_mass: number | null;
  residual_mass: number | null;
  skin_mass: number | null;
  ffmi: number | null;
  fmi: number | null;
  bmr: number | null;
  tdee: number | null;
  ideal_weight: number | null;
  visceral_fat: number | null;
  body_age: number | null;
  metabolic_age: number | null;
  somatotype: string | null;
}

export interface DynamicReportInput {
  assessmentId: number;
  measuredAt: string;
  nextVisit: string | null;
  notes: string | null;
  recommendations: string | null;
  patient: {
    id: number | null;
    username: string;
    email: string;
    age: number;
    sex: string;
    activityLevel: string;
    goal: string;
    targetCalories: number | null;
  };
  measurements: BasicMeasurementInputs | null;
  skinfolds?: SkinfoldInputs | null;
  perimeters?: PerimeterInputs | null;
  breadths?: BreadthInputs | null;
}

export interface DynamicReport {
  assessment_id: number;
  measured_at: string;
  next_visit: string | null;
  patient: {
    id: number | null;
    username: string;
    email: string;
    age: number;
    sex: string;
    goal: string;
  };
  anthropometry_summary: {
    weight_kg: number;
    height_cm: number;
    bmi: number;
    bmi_classification: BmiResult["classification"];
    sum_6_skinfolds_mm: number | null;
  };
  body_composition: {
    density: number | null;
    body_fat_percentage: number | null;
    fat_mass_kg: number | null;
    lean_mass_kg: number | null;
    skeletal_muscle_mass_kg: number | null;
    bone_mass_kg: number | null;
    residual_mass_kg: number | null;
    skin_mass_kg: number | null;
    ffmi: number | null;
    normalized_ffmi: number | null;
    fmi: number | null;
  };
  muscularity_corrected_perimeters: {
    arm_corrected_cm: number | null;
    thigh_corrected_cm: number | null;
    calf_corrected_cm: number | null;
  };
  health_ratios: {
    waist_hip_ratio: number | null;
    waist_height_ratio: number | null;
    risk_level: "Indeterminado" | "Bajo" | "Elevado";
  };
  somatotype: SomatotypeResult;
  energy_expenditure: {
    bmr_kcal: number;
    tdee_kcal: number;
    target_calories: number | null;
  };
  vitals: {
    heart_rate: number | null;
    systolic_pressure: number | null;
    diastolic_pressure: number | null;
  };
  charts: Record<string, never>;
  notes: string | null;
  recommendations: string | null;
}

const ACTIVITY_FACTORS: Readonly<Record<string, number>> = {
  sedentario: 1.2,
  sedentary: 1.2,
  ligero: 1.375,
  light: 1.375,
  moderado: 1.55,
  moderate: 1.55,
  activo: 1.725,
  active: 1.725,
  high: 1.725,
  muy_activo: 1.9,
  very_active: 1.9,
  athlete: 1.9,
};

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function toFinitePositive(value: number | null | undefined): number | null {
  if (value === null || value === undefined || typeof value !== "number") return null;
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function isMaleSex(sex?: string | null): boolean {
  const normalized = (sex || "male").trim().toLowerCase();
  return ["male", "m", "masculino", "hombre", "true"].includes(normalized);
}

/**
 * Normalizes height values when callers pass meters (e.g. 1.75) instead of centimeters (175).
 */
export function normalizeHeightCm(height: number): number {
  if (!Number.isFinite(height) || height <= 0) return 0;
  return height < 3 ? height * 100 : height;
}

/**
 * Normalizes height values to meters when callers pass centimeters (e.g. 175 -> 1.75).
 */
export function normalizeHeightM(height: number): number {
  if (!Number.isFinite(height) || height <= 0) return 0;
  return height > 3 ? height / 100 : height;
}

export function calculateSmartBmr(params: BmrInput): number {
  const { weight_kg, height_cm, age, is_male = true, body_fat_pct } = params;
  if (!Number.isFinite(weight_kg) || weight_kg <= 0) {
    throw new Error("El peso debe ser mayor a cero.");
  }

  if (
    body_fat_pct !== null &&
    body_fat_pct !== undefined &&
    Number.isFinite(body_fat_pct) &&
    body_fat_pct >= 2.0 &&
    body_fat_pct < 85.0
  ) {
    const leanMassKg = weight_kg * (1 - body_fat_pct / 100);
    return roundTo(370 + 21.6 * leanMassKg, 2);
  }

  const normalizedHeightCm = height_cm ? normalizeHeightCm(height_cm) : 0;
  if (
    !Number.isFinite(normalizedHeightCm) ||
    normalizedHeightCm <= 0 ||
    age === null ||
    age === undefined ||
    !Number.isFinite(age) ||
    age <= 0
  ) {
    throw new Error("La altura y la edad deben ser valores positivos.");
  }

  const baseBmr = 10 * weight_kg + 6.25 * normalizedHeightCm - 5 * age;
  const bmr = is_male ? baseBmr + 5 : baseBmr - 161;
  return roundTo(Math.max(400, bmr), 2);
}

export function calculateTdee(bmr: number, activityLevel: string): number {
  if (!Number.isFinite(bmr) || bmr <= 0) {
    throw new Error("El BMR debe ser un número mayor que cero.");
  }

  const cleanLevel = (activityLevel || "moderate").trim().toLowerCase();
  const factor = ACTIVITY_FACTORS[cleanLevel] ?? 1.55;
  return roundTo(bmr * factor, 2);
}

export function adjustForGoal(calories: number, goal: string): number {
  if (!Number.isFinite(calories) || calories <= 0) return 1200;
  switch ((goal || "maintenance").trim().toLowerCase()) {
    case "fat_loss":
      return calories - 500;
    case "muscle_gain":
      return calories + 300;
    case "recomposition":
      return calories - 200;
    case "performance":
      return calories + 250;
    case "maintenance":
    default:
      return calories;
  }
}

export function generateNutritionGoals(profile: NutritionProfileInput): MacroGoals {
  if (!Number.isFinite(profile.weight) || profile.weight <= 0) {
    throw new Error("El peso debe ser mayor a cero.");
  }
  const normalizedHeightCm = normalizeHeightCm(profile.height);
  if (normalizedHeightCm <= 0 || !Number.isFinite(profile.age) || profile.age <= 0) {
    throw new Error("La altura y la edad deben ser valores positivos.");
  }

  const bmr = calculateSmartBmr({
    weight_kg: profile.weight,
    height_cm: normalizedHeightCm,
    age: profile.age,
    is_male: isMaleSex(profile.sex),
    body_fat_pct: profile.body_fat_pct,
  });

  const tdee = calculateTdee(bmr, profile.activity_level);
  const targetCalories = Math.max(1200, adjustForGoal(tdee, profile.goal));

  const protein = profile.weight * 2.2;
  const fats = profile.weight * 0.8;
  const remainingCalories = Math.max(0, targetCalories - protein * 4 - fats * 9);
  const carbs = remainingCalories / 4;

  return {
    calories_goal: Math.round(targetCalories),
    protein_goal: Math.round(protein),
    carbs_goal: Math.round(carbs),
    fats_goal: Math.round(fats),
  };
}

export function calculateBmi(weightKg: number, heightInput: number): BmiResult {
  const heightM = normalizeHeightM(heightInput);
  if (!Number.isFinite(weightKg) || weightKg <= 0 || heightM <= 0) {
    return { bmi: 0, classification: "Desconocido" };
  }

  const bmi = roundTo(weightKg / (heightM * heightM), 2);
  let classification: BmiResult["classification"] = "Normal";
  if (bmi < 18.5) classification = "Bajo peso";
  else if (bmi < 25.0) classification = "Normal";
  else if (bmi < 30.0) classification = "Sobrepeso";
  else classification = "Obesidad";

  return { bmi, classification };
}

/**
 * Computes Jackson & Pollock 7-site body density (g/cm³).
 * Requires all 7 positive skinfolds (chest, axilla, triceps, subscapular, abdominal, suprailiac, thigh)
 * so partial site sets never produce artificially inflated densities or negative Siri fat percentages.
 */
export function calculateJacksonPollock7(
  skinfolds: SkinfoldInputs,
  age: number,
  isMale: boolean
): number {
  const chest = toFinitePositive(skinfolds.chest);
  const axilla = toFinitePositive(skinfolds.axilla);
  const triceps = toFinitePositive(skinfolds.triceps);
  const subscapular = toFinitePositive(skinfolds.subscapular);
  const abdominal = toFinitePositive(skinfolds.abdominal);
  const suprailiac = toFinitePositive(skinfolds.suprailiac);
  const thigh = toFinitePositive(skinfolds.thigh);

  if (!chest || !axilla || !triceps || !subscapular || !abdominal || !suprailiac || !thigh) {
    return 0;
  }

  const safeAge = Number.isFinite(age) && age > 0 ? age : 25;
  const sum7 = chest + axilla + triceps + subscapular + abdominal + suprailiac + thigh;
  if (sum7 <= 0) return 0;

  const density = isMale
    ? 1.112 - 0.00043499 * sum7 + 0.00000055 * sum7 * sum7 - 0.00028826 * safeAge
    : 1.097 - 0.00046971 * sum7 + 0.00000056 * sum7 * sum7 - 0.0001282 * safeAge;

  if (!Number.isFinite(density) || density < 0.94 || density > 1.12) {
    return 0;
  }

  return roundTo(density, 5);
}

export function siriFatPercentage(density: number): number {
  if (!Number.isFinite(density) || density < 0.94 || density > 1.12) return 0;
  const rawPct = (4.95 / density - 4.5) * 100;
  if (!Number.isFinite(rawPct)) return 0;
  return roundTo(clamp(rawPct, 2.0, 75.0), 2);
}

export function calculateNavyBodyFat(params: {
  isMale: boolean;
  waistCm: number | null | undefined;
  neckCm: number | null | undefined;
  heightCm: number;
  hipCm?: number | null | undefined;
}): number | null {
  const waist = toFinitePositive(params.waistCm);
  const neck = toFinitePositive(params.neckCm);
  const heightCm = normalizeHeightCm(params.heightCm);
  if (!waist || !neck || heightCm <= 0) return null;

  if (params.isMale) {
    if (waist <= neck) return null;
    const denominator = 1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(heightCm);
    if (!Number.isFinite(denominator) || denominator <= 0) return null;
    const pct = 495 / denominator - 450;
    if (!Number.isFinite(pct) || pct <= 0) return null;
    return roundTo(clamp(pct, 2.0, 75.0), 2);
  }

  const hip = toFinitePositive(params.hipCm);
  if (!hip || waist + hip <= neck) return null;
  const denominator =
    1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(heightCm);
  if (!Number.isFinite(denominator) || denominator <= 0) return null;
  const pct = 495 / denominator - 450;
  if (!Number.isFinite(pct) || pct <= 0) return null;
  return roundTo(clamp(pct, 2.0, 75.0), 2);
}

export function calculateSomatochartCoords(
  endomorphy: number,
  mesomorphy: number,
  ectomorphy: number
): { x: number; y: number } {
  if (
    !Number.isFinite(endomorphy) ||
    !Number.isFinite(mesomorphy) ||
    !Number.isFinite(ectomorphy)
  ) {
    return { x: 0, y: 0 };
  }
  return {
    x: roundTo(ectomorphy - endomorphy, 2),
    y: roundTo(2 * mesomorphy - (endomorphy + ectomorphy), 2),
  };
}

function classifySomatotypeZone(endo: number, meso: number, ecto: number): string {
  const maxVal = Math.max(endo, meso, ecto);
  const minVal = Math.min(endo, meso, ecto);

  if (maxVal - minVal <= 1.0) {
    return "Central";
  }

  if (meso - endo > 0.5 && meso - ecto > 0.5) {
    if (Math.abs(endo - ecto) <= 0.5) return "Mesomorfo Balanceado";
    return endo > ecto ? "Endo-Mesomorfo" : "Ecto-Mesomorfo";
  }

  if (endo - meso > 0.5 && endo - ecto > 0.5) {
    if (Math.abs(meso - ecto) <= 0.5) return "Endomorfo Balanceado";
    return meso > ecto ? "Meso-Endomorfo" : "Ecto-Endomorfo";
  }

  if (ecto - endo > 0.5 && ecto - meso > 0.5) {
    if (Math.abs(endo - meso) <= 0.5) return "Ectomorfo Balanceado";
    return meso > endo ? "Meso-Ectomorfo" : "Endo-Ectomorfo";
  }

  if (Math.abs(endo - meso) <= 0.5 && endo > ecto + 0.5) {
    return "Endomorfo-Mesomorfo";
  }
  if (Math.abs(meso - ecto) <= 0.5 && meso > endo + 0.5) {
    return "Mesomorfo-Ectomorfo";
  }
  if (Math.abs(endo - ecto) <= 0.5 && endo > meso + 0.5) {
    return "Endomorfo-Ectomorfo";
  }

  return "Balanceado";
}

export function calculateSomatotypeHeathCarter(
  skinfolds: SkinfoldInputs,
  perimeters: PerimeterInputs,
  breadths: BreadthInputs,
  heightInput: number,
  weightKg: number
): SomatotypeResult {
  const heightCm = normalizeHeightCm(heightInput);
  if (heightCm <= 0 || !Number.isFinite(weightKg) || weightKg <= 0) {
    return {
      endomorphy: 0,
      mesomorphy: 0,
      ectomorphy: 0,
      somatochart_x: 0,
      somatochart_y: 0,
      classification: "Indeterminado",
    };
  }

  const triceps = toFinitePositive(skinfolds.triceps);
  const subscapular = toFinitePositive(skinfolds.subscapular);
  const suprailiac = toFinitePositive(skinfolds.suprailiac);
  const calfSkinfold = toFinitePositive(skinfolds.calf);
  const humerus = toFinitePositive(breadths.humerus);
  const femur = toFinitePositive(breadths.femur);
  const armFlexed = toFinitePositive(perimeters.arm_flexed);
  const calfPerimeter = toFinitePositive(perimeters.calf);

  if (
    !triceps ||
    !subscapular ||
    !suprailiac ||
    !calfSkinfold ||
    !humerus ||
    !femur ||
    !armFlexed ||
    !calfPerimeter
  ) {
    return {
      endomorphy: 0,
      mesomorphy: 0,
      ectomorphy: 0,
      somatochart_x: 0,
      somatochart_y: 0,
      classification: "Indeterminado",
    };
  }

  const sum3 = (triceps + subscapular + suprailiac) * (170.18 / heightCm);
  const endo = -0.7182 + 0.1451 * sum3 - 0.00068 * sum3 * sum3 + 0.0000014 * Math.pow(sum3, 3);

  const armCorrected = Math.max(0, armFlexed - triceps / 10);
  const calfCorrected = Math.max(0, calfPerimeter - calfSkinfold / 10);
  // Canonical Heath-Carter mesomorphy formula: 0.858*H + 0.601*F + 0.188*CAG + 0.161*CCG - 0.131*stature + 4.5
  const meso =
    0.858 * humerus +
    0.601 * femur +
    0.188 * armCorrected +
    0.161 * calfCorrected -
    0.131 * heightCm +
    4.5;

  const hwr = heightCm / Math.cbrt(weightKg);
  let ecto = 0.1;
  if (hwr >= 40.75) ecto = 0.732 * hwr - 28.58;
  else if (hwr > 38.25) ecto = 0.463 * hwr - 17.63;

  const endomorphy = roundTo(Math.max(0.1, endo), 2);
  const mesomorphy = roundTo(Math.max(0.1, meso), 2);
  const ectomorphy = roundTo(Math.max(0.1, ecto), 2);
  const coords = calculateSomatochartCoords(endomorphy, mesomorphy, ectomorphy);
  const classification = classifySomatotypeZone(endomorphy, mesomorphy, ectomorphy);

  return {
    endomorphy,
    mesomorphy,
    ectomorphy,
    somatochart_x: coords.x,
    somatochart_y: coords.y,
    classification,
  };
}

export function calculateAssessmentResult(
  params: AssessmentCalculationInput
): AssessmentCalculationOutput {
  const { assessmentId, weightKg, age, isMale, activityLevel, skinfolds, perimeters, breadths } =
    params;
  const heightCm = normalizeHeightCm(params.heightCm);
  const heightM = heightCm / 100.0;
  const safeWeightKg = Number.isFinite(weightKg) && weightKg > 0 ? weightKg : 0;
  const safeAge = Number.isFinite(age) && age > 0 ? age : 25;

  const { bmi } = calculateBmi(safeWeightKg, heightM);

  let density: number | null = null;
  let bodyFatPct: number | null = null;

  if (skinfolds) {
    const jpDensity = calculateJacksonPollock7(skinfolds, safeAge, isMale);
    if (jpDensity > 0) {
      density = jpDensity;
      const siriPct = siriFatPercentage(jpDensity);
      bodyFatPct = siriPct > 0 ? siriPct : null;
    }
  }

  if (bodyFatPct === null && perimeters && heightCm > 0) {
    bodyFatPct = calculateNavyBodyFat({
      isMale,
      waistCm: perimeters.waist,
      neckCm: perimeters.neck,
      heightCm,
      hipCm: perimeters.hip,
    });
  }

  const fatMass =
    bodyFatPct !== null && safeWeightKg > 0
      ? roundTo(Math.min(safeWeightKg, safeWeightKg * (bodyFatPct / 100)), 2)
      : null;
  const leanMass =
    fatMass !== null && safeWeightKg > 0
      ? roundTo(Math.max(0, safeWeightKg - fatMass), 2)
      : null;
  const ffmi =
    leanMass !== null && heightM > 0 ? roundTo(leanMass / (heightM * heightM), 2) : null;
  const fmi = fatMass !== null && heightM > 0 ? roundTo(fatMass / (heightM * heightM), 2) : null;

  const targetFat = isMale ? 12.0 : 22.0;
  const idealWeight =
    leanMass !== null && leanMass > 0 ? roundTo(leanMass / (1 - targetFat / 100), 2) : null;

  const bmr =
    safeWeightKg > 0 && heightCm > 0
      ? calculateSmartBmr({
          weight_kg: safeWeightKg,
          height_cm: heightCm,
          age: safeAge,
          is_male: isMale,
          body_fat_pct: bodyFatPct,
        })
      : null;
  const tdee = bmr !== null ? calculateTdee(bmr, activityLevel) : null;

  let somatotype: string | null = null;
  if (skinfolds && perimeters && breadths && safeWeightKg > 0 && heightCm > 0) {
    const soma = calculateSomatotypeHeathCarter(
      skinfolds,
      perimeters,
      breadths,
      heightCm,
      safeWeightKg
    );
    somatotype = soma.classification === "Indeterminado" ? null : soma.classification;
  }

  return {
    id: assessmentId,
    assessment_id: assessmentId,
    bmi: bmi > 0 ? bmi : null,
    body_density: density,
    body_fat_percentage: bodyFatPct,
    fat_mass: fatMass,
    lean_mass: leanMass,
    skeletal_muscle_mass: leanMass !== null ? roundTo(leanMass * 0.52, 2) : null,
    bone_mass: safeWeightKg > 0 ? roundTo(safeWeightKg * 0.14, 2) : null,
    residual_mass: safeWeightKg > 0 ? roundTo(safeWeightKg * 0.21, 2) : null,
    skin_mass: safeWeightKg > 0 ? roundTo(safeWeightKg * 0.06, 2) : null,
    ffmi,
    fmi,
    bmr,
    tdee,
    ideal_weight: idealWeight,
    visceral_fat: bodyFatPct !== null ? roundTo(Math.max(1, bodyFatPct * 0.35), 1) : null,
    body_age: safeAge,
    metabolic_age: safeAge,
    somatotype,
  };
}

export function buildDynamicReport(input: DynamicReportInput): DynamicReport {
  const m = input.measurements;
  const s = input.skinfolds || {};
  const p = input.perimeters || {};
  const b = input.breadths || {};

  const weightKg = toFinitePositive(m?.weight) ?? 0;
  const heightCm = m?.height ? normalizeHeightCm(m.height) : 0;
  const heightM = heightCm > 0 ? heightCm / 100 : 0;
  const age = Number.isFinite(input.patient.age) && input.patient.age > 0 ? input.patient.age : 25;
  const isMale = isMaleSex(input.patient.sex);

  const calc = calculateAssessmentResult({
    assessmentId: input.assessmentId,
    weightKg,
    heightCm,
    age,
    isMale,
    activityLevel: input.patient.activityLevel,
    skinfolds: s,
    perimeters: p,
    breadths: b,
  });

  const { bmi, classification } = calculateBmi(weightKg, heightM);

  const sf6Keys: Array<keyof SkinfoldInputs> = [
    "triceps",
    "subscapular",
    "suprailiac",
    "abdominal",
    "thigh",
    "calf",
  ];
  const sf6Values = sf6Keys
    .map((k) => toFinitePositive(s[k]))
    .filter((v): v is number => v !== null);
  const sum6Skinfolds =
    sf6Values.length === sf6Keys.length
      ? roundTo(
          sf6Values.reduce((acc, v) => acc + v, 0),
          2
        )
      : null;

  const normalizedFfmi =
    calc.ffmi !== null && heightM > 0 ? roundTo(calc.ffmi + 6.1 * (1.8 - heightM), 2) : null;

  const armRelaxed = toFinitePositive(p.arm_relaxed);
  const tricepsSf = toFinitePositive(s.triceps);
  const thighPerimeter = toFinitePositive(p.thigh);
  const thighSf = toFinitePositive(s.thigh);
  const calfPerimeter = toFinitePositive(p.calf);
  const calfSf = toFinitePositive(s.calf);

  const armCorrected =
    armRelaxed !== null && tricepsSf !== null
      ? roundTo(Math.max(0, armRelaxed - Math.PI * (tricepsSf / 10)), 2)
      : null;
  const thighCorrected =
    thighPerimeter !== null && thighSf !== null
      ? roundTo(Math.max(0, thighPerimeter - Math.PI * (thighSf / 10)), 2)
      : null;
  const calfCorrected =
    calfPerimeter !== null && calfSf !== null
      ? roundTo(Math.max(0, calfPerimeter - Math.PI * (calfSf / 10)), 2)
      : null;

  const waist = toFinitePositive(p.waist);
  const hip = toFinitePositive(p.hip);
  const whr = waist !== null && hip !== null ? roundTo(waist / hip, 2) : null;
  const whtr = waist !== null && heightCm > 0 ? roundTo(waist / heightCm, 2) : null;
  const riskLevel: DynamicReport["health_ratios"]["risk_level"] =
    whtr === null ? "Indeterminado" : whtr < 0.5 ? "Bajo" : "Elevado";

  const somatotype = calculateSomatotypeHeathCarter(s, p, b, heightCm, weightKg);

  return {
    assessment_id: input.assessmentId,
    measured_at: input.measuredAt,
    next_visit: input.nextVisit,
    patient: {
      id: input.patient.id,
      username: input.patient.username,
      email: input.patient.email,
      age,
      sex: input.patient.sex,
      goal: input.patient.goal || "maintenance",
    },
    anthropometry_summary: {
      weight_kg: weightKg,
      height_cm: roundTo(heightCm, 1),
      bmi,
      bmi_classification: classification,
      sum_6_skinfolds_mm: sum6Skinfolds,
    },
    body_composition: {
      density: calc.body_density,
      body_fat_percentage: calc.body_fat_percentage,
      fat_mass_kg: calc.fat_mass,
      lean_mass_kg: calc.lean_mass,
      skeletal_muscle_mass_kg: calc.skeletal_muscle_mass,
      bone_mass_kg: calc.bone_mass,
      residual_mass_kg: calc.residual_mass,
      skin_mass_kg: calc.skin_mass,
      ffmi: calc.ffmi,
      normalized_ffmi: normalizedFfmi,
      fmi: calc.fmi,
    },
    muscularity_corrected_perimeters: {
      arm_corrected_cm: armCorrected,
      thigh_corrected_cm: thighCorrected,
      calf_corrected_cm: calfCorrected,
    },
    health_ratios: {
      waist_hip_ratio: whr,
      waist_height_ratio: whtr,
      risk_level: riskLevel,
    },
    somatotype,
    energy_expenditure: {
      bmr_kcal: Math.round(calc.bmr ?? 0),
      tdee_kcal: Math.round(calc.tdee ?? 0),
      target_calories: input.patient.targetCalories,
    },
    vitals: {
      heart_rate: m?.heart_rate ?? null,
      systolic_pressure: m?.systolic_pressure ?? null,
      diastolic_pressure: m?.diastolic_pressure ?? null,
    },
    charts: {},
    notes: input.notes,
    recommendations: input.recommendations,
  };
}

function escapePdfText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const cleaned = text.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];
  const paragraphs = cleaned.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      if (word.length > maxChars) {
        if (current) {
          lines.push(current);
          current = "";
        }
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
        continue;
      }
      const next = current ? `${current} ${word}` : word;
      if (next.length <= maxChars) {
        current = next;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function formatMetric(value: number | null | undefined, unit: string, fallback = "N/D"): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return fallback;
  return unit ? `${value} ${unit}` : String(value);
}

interface PdfLineSpec {
  text: string;
  bold?: boolean;
  fontSize?: number;
  spaceBefore?: number;
  dividerAfter?: boolean;
}

export function generateAssessmentPdfBuffer(report: DynamicReport): Buffer {
  const specs: PdfLineSpec[] = [];

  const addSection = (heading: string) => {
    specs.push({
      text: heading.toUpperCase(),
      bold: true,
      fontSize: 11,
      spaceBefore: 10,
      dividerAfter: true,
    });
  };

  const addLine = (text: string, fontSize = 9.5) => {
    for (const wrapped of wrapText(text, 88)) {
      specs.push({ text: wrapped, fontSize });
    }
  };

  specs.push({
    text: `Evaluacion Antropometrica #${report.assessment_id}  |  Fecha: ${String(report.measured_at).split("T")[0]}`,
    bold: true,
    fontSize: 10,
  });
  specs.push({
    text: `Paciente: ${report.patient.username} (${report.patient.email || "sin email"})`,
    fontSize: 9.5,
  });
  specs.push({
    text: `Edad: ${report.patient.age} anos  |  Sexo: ${report.patient.sex}  |  Objetivo: ${report.patient.goal}`,
    fontSize: 9.5,
  });
  if (report.next_visit) {
    specs.push({
      text: `Proxima cita programada: ${String(report.next_visit).split("T")[0]}`,
      fontSize: 9.5,
    });
  }

  addSection("1. Resumen Antropometrico y Signos Vitales");
  addLine(
    `Peso: ${formatMetric(report.anthropometry_summary.weight_kg, "kg")}  |  Estatura: ${formatMetric(report.anthropometry_summary.height_cm, "cm")}  |  IMC: ${formatMetric(report.anthropometry_summary.bmi, "kg/m2")} (${report.anthropometry_summary.bmi_classification})`
  );
  addLine(
    `Suma 6 Pliegues ISAK: ${formatMetric(report.anthropometry_summary.sum_6_skinfolds_mm, "mm")}  |  Frec. Cardiaca: ${formatMetric(report.vitals.heart_rate, "ppm")}  |  Presion Arterial: ${
      report.vitals.systolic_pressure && report.vitals.diastolic_pressure
        ? `${report.vitals.systolic_pressure}/${report.vitals.diastolic_pressure} mmHg`
        : "N/D"
    }`
  );

  addSection("2. Composicion Corporal y Fraccionamiento");
  addLine(
    `Densidad Corporal: ${formatMetric(report.body_composition.density, "g/cm3")}  |  Grasa Corporal: ${formatMetric(report.body_composition.body_fat_percentage, "%")} (${formatMetric(report.body_composition.fat_mass_kg, "kg")})`
  );
  addLine(
    `Masa Libre de Grasa: ${formatMetric(report.body_composition.lean_mass_kg, "kg")}  |  Masa Muscular Esq.: ${formatMetric(report.body_composition.skeletal_muscle_mass_kg, "kg")}`
  );
  addLine(
    `Masa Osea: ${formatMetric(report.body_composition.bone_mass_kg, "kg")}  |  Masa Residual: ${formatMetric(report.body_composition.residual_mass_kg, "kg")}  |  Masa Piel: ${formatMetric(report.body_composition.skin_mass_kg, "kg")}`
  );
  addLine(
    `FFMI: ${formatMetric(report.body_composition.ffmi, "kg/m2")}  |  FFMI Normalizado: ${formatMetric(report.body_composition.normalized_ffmi, "kg/m2")}  |  FMI: ${formatMetric(report.body_composition.fmi, "kg/m2")}`
  );

  addSection("3. Perimetros Corregidos, Indices de Salud y Somatotipo");
  addLine(
    `Brazo Corregido: ${formatMetric(report.muscularity_corrected_perimeters.arm_corrected_cm, "cm")}  |  Muslo Corregido: ${formatMetric(report.muscularity_corrected_perimeters.thigh_corrected_cm, "cm")}  |  Pantorrilla Corregida: ${formatMetric(report.muscularity_corrected_perimeters.calf_corrected_cm, "cm")}`
  );
  addLine(
    `Indice Cintura/Cadera: ${formatMetric(report.health_ratios.waist_hip_ratio, "")}  |  Indice Cintura/Talla: ${formatMetric(report.health_ratios.waist_height_ratio, "")}  |  Riesgo Cardiometabolico: ${report.health_ratios.risk_level}`
  );
  addLine(
    report.somatotype.classification === "Indeterminado"
      ? "Somatotipo Heath-Carter: Indeterminado (requiere pliegues, diametros y perimetros completos)"
      : `Somatotipo Heath-Carter: ${report.somatotype.classification} (Endo: ${report.somatotype.endomorphy} / Meso: ${report.somatotype.mesomorphy} / Ecto: ${report.somatotype.ectomorphy})  |  Somatocarta (X, Y): (${report.somatotype.somatochart_x}, ${report.somatotype.somatochart_y})`
  );

  addSection("4. Gasto Energetico");
  addLine(
    `Tasa Metabolica Basal (BMR): ${report.energy_expenditure.bmr_kcal} kcal/dia  |  Gasto Total (TDEE): ${report.energy_expenditure.tdee_kcal} kcal/dia  |  Meta Calorica: ${
      report.energy_expenditure.target_calories !== null
        ? `${report.energy_expenditure.target_calories} kcal/dia`
        : "N/D"
    }`
  );

  addSection("5. Notas Clinicas y Recomendaciones");
  addLine(`Notas: ${report.notes || "Sin observaciones adicionales."}`);
  addLine(`Recomendaciones: ${report.recommendations || "Mantener plan nutricional y control periodico."}`);

  return renderPaginatedPdf("Informe Antropometrico ISAK - Kawsay", specs);
}

export function generateSimplePdfBuffer(title: string, lines: string[]): Buffer {
  const specs: PdfLineSpec[] = [];
  for (const raw of lines) {
    const wrapped = wrapText(raw, 88);
    if (wrapped.length === 0) {
      specs.push({ text: "" });
    } else {
      for (const w of wrapped) {
        specs.push({ text: w, fontSize: 10 });
      }
    }
  }
  return renderPaginatedPdf(title, specs);
}

function renderPaginatedPdf(title: string, specs: PdfLineSpec[]): Buffer {
  const pageWidth = 595;
  const pageHeight = 842;
  const marginX = 48;
  const topStartY = 755;
  const bottomLimitY = 58;

  const pages: string[][] = [];
  let currentOps: string[] = [];
  let y = topStartY;

  const startNewPage = () => {
    currentOps = [
      // Top header bar rule
      "0.02 0.59 0.41 rg",
      `${marginX} ${pageHeight - 54} ${pageWidth - marginX * 2} 2 re f`,
      "0 0 0 rg",
      "BT",
      "/F2 15 Tf",
      `${marginX} ${pageHeight - 44} Td`,
      `(${escapePdfText(title)}) Tj`,
      "ET",
    ];
    y = topStartY;
    pages.push(currentOps);
  };

  startNewPage();

  for (const spec of specs) {
    const fontSize = spec.fontSize ?? 10;
    const lineHeight = fontSize + 5;
    const spaceBefore = spec.spaceBefore ?? 0;

    if (y - spaceBefore - lineHeight < bottomLimitY) {
      startNewPage();
    }
    y -= spaceBefore;

    if (spec.text) {
      const fontAlias = spec.bold ? "/F2" : "/F1";
      currentOps.push(
        "BT",
        `${fontAlias} ${fontSize} Tf`,
        `${marginX} ${y} Td`,
        `(${escapePdfText(spec.text)}) Tj`,
        "ET"
      );
    }

    if (spec.dividerAfter) {
      currentOps.push(
        "0.82 0.85 0.88 RG",
        "0.7 w",
        `${marginX} ${y - 4} m ${pageWidth - marginX} ${y - 4} l S`,
        "0 0 0 RG"
      );
      y -= 6;
    }

    y -= lineHeight;
  }

  // Add page footer numbering
  const totalPages = pages.length;
  pages.forEach((ops, idx) => {
    ops.push(
      "0.45 0.50 0.56 rg",
      "BT",
      "/F1 8 Tf",
      `${marginX} 32 Td`,
      `(Kawsay Health & Nutrition  |  Pagina ${idx + 1} de ${totalPages}) Tj`,
      "ET",
      "0 0 0 rg"
    );
  });

  // Assemble PDF objects:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, then per-page Page + Content objects
  const objects: string[] = [];
  const pageObjNumbers: number[] = [];
  const firstPageObjNum = 5;

  for (let i = 0; i < pages.length; i++) {
    pageObjNumbers.push(firstPageObjNum + i * 2);
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNumbers.map((n) => `${n} 0 R`).join(" ")}] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  pages.forEach((ops, idx) => {
    const pageObjNum = firstPageObjNum + idx * 2;
    const contentObjNum = pageObjNum + 1;
    const stream = ops.join("\n");
    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>\nendobj\n`
    );
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

export interface CrossPillarInsight {
  id: string;
  pillar: "nutrition" | "finance" | "productivity" | "recomposition";
  severity: "success" | "warning" | "info";
  title: string;
  description: string;
  metric_label: string;
  action_label: string;
  action_path: string;
}

export interface CrossPillarInsightInput {
  tasks: Array<{
    completed: boolean;
    category?: string;
    priority?: string;
    focus_minutes?: number;
  }>;
  currentStreak: number;
  todayFocusMinutes: number;
  nutritionToday: {
    calories: number;
    protein: number;
  };
  nutritionGoals: {
    calories_goal: number;
    protein_goal: number;
  } | null;
  assessments: Array<{
    measured_at: string;
    weight: number;
    body_fat_percentage: number | null;
    lean_mass: number | null;
  }>;
  finance: {
    monthlyIncome: number;
    monthlyExpenses: number;
    spendingPower: number;
    nextInstallmentDue: number;
    activeInstallmentPlans: number;
  };
}

export function generateCrossPillarInsights(
  input: CrossPillarInsightInput
): CrossPillarInsight[] {
  const insights: CrossPillarInsight[] = [];

  // 1. Productivity load & focus vs. daily protein / calorie support
  const pendingTasks = input.tasks.filter((t) => !t.completed);
  const healthOrHighTasks = pendingTasks.filter(
    (t) => t.category === "salud" || t.priority === "alta"
  );
  const completedCount = input.tasks.filter((t) => t.completed).length;

  if (input.nutritionGoals && input.nutritionGoals.protein_goal > 0) {
    const proteinPct = Math.round(
      (input.nutritionToday.protein / input.nutritionGoals.protein_goal) * 100
    );
    const remainingProtein = Math.max(
      0,
      Math.round(input.nutritionGoals.protein_goal - input.nutritionToday.protein)
    );

    if (proteinPct < 75) {
      const demandContext =
        healthOrHighTasks.length > 0
          ? `${healthOrHighTasks.length} tarea(s) prioritarias o de entrenamiento`
          : input.todayFocusMinutes > 0
          ? `${input.todayFocusMinutes} min de trabajo profundo hoy`
          : `${pendingTasks.length} pendiente(s) activos`;

      insights.push({
        id: "insight-nutrition-demand",
        pillar: "nutrition",
        severity: "warning",
        title: "Cobertura proteica pendiente frente a tu carga diaria",
        description: `Registras ${demandContext}, pero llevas ${Math.round(
          input.nutritionToday.protein
        )}g de ${input.nutritionGoals.protein_goal}g de proteína (${proteinPct}%). Te faltan ${remainingProtein}g para optimizar recuperación y saciedad.`,
        metric_label: `${proteinPct}% proteína`,
        action_label: "Registrar comida",
        action_path: "/nutrition",
      });
    } else {
      insights.push({
        id: "insight-nutrition-aligned",
        pillar: "nutrition",
        severity: "success",
        title: "Soporte proteico alineado con tu ejecución",
        description: `Cubriste el ${proteinPct}% de tu meta proteica (${Math.round(
          input.nutritionToday.protein
        )}g / ${input.nutritionGoals.protein_goal}g) acompañando ${completedCount} tarea(s) completadas y ${input.todayFocusMinutes} min de enfoque.`,
        metric_label: `${Math.round(input.nutritionToday.protein)}g proteína`,
        action_label: "Ver detalle nutricional",
        action_path: "/nutrition",
      });
    }
  } else {
    insights.push({
      id: "insight-nutrition-setup",
      pillar: "nutrition",
      severity: "info",
      title: "Configura tus metas calóricas para cruzar con tu rutina",
      description: `Completa tus datos antropométricos en Perfil para calcular tus gramos objetivo de proteína y energía diaria.`,
      metric_label: "Sin meta",
      action_label: "Configurar perfil",
      action_path: "/profile",
    });
  }

  // 2. Finance: Upcoming installment burden vs. monthly income & net margin
  const { monthlyIncome, spendingPower, nextInstallmentDue, activeInstallmentPlans } =
    input.finance;
  if (nextInstallmentDue > 0) {
    const installmentShare =
      monthlyIncome > 0 ? Math.round((nextInstallmentDue / monthlyIncome) * 100) : 100;
    const isTight =
      installmentShare >= 25 || (spendingPower > 0 && nextInstallmentDue > spendingPower * 0.5);

    insights.push({
      id: "insight-finance-installments",
      pillar: "finance",
      severity: isTight ? "warning" : "info",
      title: isTight
        ? "Presión de cuotas sobre tu flujo mensual"
        : "Compromisos en cuotas dentro de rango saludable",
      description:
        monthlyIncome > 0
          ? `Tus próximas cuotas (${activeInstallmentPlans} plan(es)) suman $${nextInstallmentDue.toFixed(
              2
            )}, equivalente al ${installmentShare}% de tu ingreso mensual ($${monthlyIncome.toFixed(
              2
            )}). Flujo libre actual: $${spendingPower.toFixed(2)}.`
          : `Tienes $${nextInstallmentDue.toFixed(
              2
            )} en cuotas proyectadas este mes sin ingresos mensuales registrados aún.`,
      metric_label: monthlyIncome > 0 ? `${installmentShare}% del ingreso` : `$${nextInstallmentDue.toFixed(0)} cuotas`,
      action_label: "Revisar proyecciones",
      action_path: "/finance",
    });
  } else if (monthlyIncome > 0) {
    insights.push({
      id: "insight-finance-clean",
      pillar: "finance",
      severity: "success",
      title: "Flujo mensual sin carga de cuotas",
      description: `Tus ingresos del mes ($${monthlyIncome.toFixed(
        2
      )}) no tienen cuotas pendientes asociadas, manteniendo un margen neto de $${spendingPower.toFixed(
        2
      )}.`,
      metric_label: `$${spendingPower.toFixed(0)} libres`,
      action_label: "Abrir Finanzas",
      action_path: "/finance",
    });
  } else {
    insights.push({
      id: "insight-finance-empty",
      pillar: "finance",
      severity: "info",
      title: "Registra tus ingresos y gastos del mes",
      description: `Añade tus movimientos financieros para que Kawsay calcule tu capacidad de ahorro frente a cuotas y objetivos de salud.`,
      metric_label: "Sin movimientos",
      action_label: "Ir a Finanzas",
      action_path: "/finance",
    });
  }

  // 3. Streak & Focus Consistency vs. ISAK Body Recomposition
  const sortedAssessments = [...input.assessments].sort((a, b) =>
    a.measured_at < b.measured_at ? -1 : 1
  );
  if (sortedAssessments.length >= 2) {
    const first = sortedAssessments[0];
    const latest = sortedAssessments[sortedAssessments.length - 1];
    const fatDelta =
      latest.body_fat_percentage !== null && first.body_fat_percentage !== null
        ? roundTo(latest.body_fat_percentage - first.body_fat_percentage, 1)
        : null;
    const leanDelta =
      latest.lean_mass !== null && first.lean_mass !== null
        ? roundTo(latest.lean_mass - first.lean_mass, 1)
        : null;

    if (fatDelta !== null && leanDelta !== null) {
      const positiveRecomp = fatDelta <= -0.3 && leanDelta >= -0.2;
      insights.push({
        id: "insight-recomposition-trend",
        pillar: "recomposition",
        severity: positiveRecomp ? "success" : "info",
        title: positiveRecomp
          ? "Recomposición positiva sostenida por tu constancia"
          : "Seguimiento antropométrico frente a tu racha",
        description: `Con ${input.currentStreak} día(s) de racha productiva, tu grasa corporal cambió ${
          fatDelta > 0 ? `+${fatDelta}` : fatDelta
        }% y tu masa magra ${leanDelta >= 0 ? `+${leanDelta}` : leanDelta} kg entre evaluaciones ISAK.`,
        metric_label: `${fatDelta > 0 ? `+${fatDelta}` : fatDelta}% grasa`,
        action_label: "Ver Somatocarta",
        action_path: "/body-composition",
      });
    }
  } else if (sortedAssessments.length === 1) {
    const only = sortedAssessments[0];
    insights.push({
      id: "insight-isak-baseline",
      pillar: "productivity",
      severity: "info",
      title: "Línea base ISAK lista para comparar evolución",
      description: `Mantienes ${input.currentStreak} día(s) de racha. Tu último control marcó ${
        only.body_fat_percentage !== null ? `${only.body_fat_percentage}% de grasa` : `${only.weight} kg`
      }; la siguiente sesión trazará tu trayectoria en la Somatocarta.`,
      metric_label: `${input.currentStreak}d racha`,
      action_label: "Ver informe ISAK",
      action_path: "/body-composition",
    });
  } else {
    insights.push({
      id: "insight-streak-momentum",
      pillar: "productivity",
      severity: input.currentStreak > 0 ? "success" : "info",
      title:
        input.currentStreak > 0
          ? `Racha activa de ${input.currentStreak} día(s)`
          : "Activa tu primera racha de enfoque",
      description:
        input.currentStreak > 0
          ? `Has sostenido hábitos diarios de forma consecutiva. Vincula tus tareas pendientes al temporizador Pomodoro para consolidar tu progreso.`
          : `Completa una tarea hoy o registra una sesión de enfoque de 25 minutos para iniciar tu racha productiva.`,
      metric_label: `${input.todayFocusMinutes} min hoy`,
      action_label: "Abrir Tareas",
      action_path: "/tasks",
    });
  }

  return insights.slice(0, 3);
}

