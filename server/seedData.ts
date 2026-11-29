import bcrypt from "bcryptjs";
import {
  calculateAssessmentResult,
  generateNutritionGoals,
  type AssessmentCalculationOutput,
} from "./calculations.js";
import type {
  AssessmentRecord,
  FinancialAccountRecord,
  FocusSessionRecord,
  FoodRecord,
  InstallmentPlanRecord,
  MealEntryRecord,
  TaskRecord,
  TransactionRecord,
  UserProfileRecord,
  UserRecord,
} from "./store.js";

export interface SeedDataset {
  users: UserRecord[];
  profiles: UserProfileRecord[];
  tasks: TaskRecord[];
  focusSessions: FocusSessionRecord[];
  foods: FoodRecord[];
  meals: MealEntryRecord[];
  assessments: AssessmentRecord[];
  assessmentResults: AssessmentCalculationOutput[];
  accounts: FinancialAccountRecord[];
  transactions: TransactionRecord[];
  installments: InstallmentPlanRecord[];
}

export function createSeedDataset(): SeedDataset {
  const todayIso = new Date().toISOString();
  const todayStr = todayIso.split("T")[0];
  const yesterdayDate = new Date(Date.now() - 86400000);
  const yesterdayIso = yesterdayDate.toISOString();
  const yesterdayDateStr = yesterdayIso.split("T")[0];
  const twoDaysAgoIso = new Date(Date.now() - 2 * 86400000).toISOString();
  const nextWeekIso = new Date(Date.now() + 7 * 86400000).toISOString();
  const twoWeeksIso = new Date(Date.now() + 14 * 86400000).toISOString();
  const daysAgoIso = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
  const daysAgoStr = (days: number) => daysAgoIso(days).split("T")[0];

  const defaultPasswordHash = bcrypt.hashSync("123456", 10);

  const users: UserRecord[] = [
    {
      id: 1,
      username: "carlos_mendoza",
      email: "nutri@kawsay.app",
      password: defaultPasswordHash,
      role: "nutritionist",
      avatar_url: null,
      status: "active",
      nutritionist_id: null,
      first_name: "Carlos",
      last_name: "Mendoza",
      plan: "clinical",
      plan_status: "active",
      plan_expires_at: null,
    },
    {
      id: 2,
      username: "maria_perez",
      email: "maria@kawsay.app",
      password: defaultPasswordHash,
      role: "client",
      avatar_url: null,
      status: "active",
      nutritionist_id: 1,
      first_name: "María",
      last_name: "Pérez",
      plan: "free",
      plan_status: "active",
      plan_expires_at: null,
    },
    {
      id: 3,
      username: "cliente_demo",
      email: "cliente@kawsay.app",
      password: defaultPasswordHash,
      role: "client",
      avatar_url: null,
      status: "active",
      nutritionist_id: 1,
      first_name: "Andrey",
      last_name: "Burga",
      plan: "pro",
      plan_status: "active",
      plan_expires_at: null,
    },
    {
      id: 4,
      username: "lucia_parcial",
      email: "lucia@kawsay.app",
      password: defaultPasswordHash,
      role: "client",
      avatar_url: null,
      status: "active",
      nutritionist_id: 1,
      first_name: "Lucía",
      last_name: "Quispe",
      plan: "free",
      plan_status: "active",
      plan_expires_at: null,
    },
    {
      id: 5,
      username: "admin_kawsay",
      email: "admin@kawsay.app",
      password: defaultPasswordHash,
      role: "admin",
      avatar_url: null,
      status: "active",
      nutritionist_id: null,
      first_name: "Admin",
      last_name: "Kawsay",
      plan: "clinical",
      plan_status: "active",
      plan_expires_at: null,
    },
  ];

  const seedProfileInputs = [
    { id: 1, user_id: 1, age: 32, weight: 76, height: 178, sex: "male", activity_level: "moderate", goal: "maintenance" },
    { id: 2, user_id: 2, age: 27, weight: 62, height: 165, sex: "female", activity_level: "moderate", goal: "fat_loss" },
    { id: 3, user_id: 3, age: 25, weight: 74, height: 175, sex: "male", activity_level: "activo", goal: "muscle_gain" },
    { id: 4, user_id: 4, age: 29, weight: 68, height: 162, sex: "female", activity_level: "ligero", goal: "recomposition" },
    { id: 5, user_id: 5, age: 35, weight: 72, height: 174, sex: "male", activity_level: "moderate", goal: "maintenance" },
  ];

  const profiles: UserProfileRecord[] = seedProfileInputs.map((p) => ({
    ...p,
    ...generateNutritionGoals(p),
  }));
  const profileByUserId = new Map(profiles.map((p) => [p.user_id, p]));

  const tasks: TaskRecord[] = [
    {
      id: 1,
      title: "Preparar almuerzo alto en proteína",
      description: "Pechuga de pollo con arroz integral y brócoli",
      completed: true,
      created_at: todayIso,
      completed_at: todayIso,
      user_id: 3,
      priority: "media",
      category: "salud",
      due_date: todayStr,
      focus_sessions: 1,
      focus_minutes: 25,
    },
    {
      id: 2,
      title: "Entrenamiento de fuerza (45 min)",
      description: "Rutina de tren superior e hidratación",
      completed: true,
      created_at: yesterdayIso,
      completed_at: yesterdayIso,
      user_id: 3,
      priority: "alta",
      category: "salud",
      due_date: yesterdayDateStr,
      focus_sessions: 1,
      focus_minutes: 45,
    },
    {
      id: 3,
      title: "Caminata aeróbica 8,000 pasos",
      description: "Cardio de baja intensidad",
      completed: true,
      created_at: twoDaysAgoIso,
      completed_at: twoDaysAgoIso,
      user_id: 3,
      priority: "media",
      category: "salud",
      due_date: daysAgoStr(2),
      focus_sessions: 1,
      focus_minutes: 25,
    },
    {
      id: 4,
      title: "Registrar peso corporal en ayunas",
      description: "Actualizar medición semanal para control ISAK",
      completed: false,
      created_at: todayIso,
      completed_at: null,
      user_id: 3,
      priority: "alta",
      category: "salud",
      due_date: todayStr,
      focus_sessions: 0,
      focus_minutes: 0,
    },
    {
      id: 5,
      title: "Revisar cierre de tarjetas y cuotas del mes",
      description: "Validar flujo neto en el módulo financiero",
      completed: false,
      created_at: todayIso,
      completed_at: null,
      user_id: 3,
      priority: "alta",
      category: "finanzas",
      due_date: todayStr,
      focus_sessions: 1,
      focus_minutes: 25,
    },
    {
      id: 6,
      title: "Bloque de enfoque: planificación semanal",
      description: "Definir entregables prioritarios y agenda",
      completed: false,
      created_at: yesterdayIso,
      completed_at: null,
      user_id: 3,
      priority: "media",
      category: "trabajo",
      due_date: nextWeekIso.split("T")[0],
      focus_sessions: 2,
      focus_minutes: 50,
    },
    {
      id: 7,
      title: "Conciliar presupuesto de supermercado",
      description: "Ajustar compras semanales de proteína",
      completed: true,
      created_at: daysAgoIso(4),
      completed_at: daysAgoIso(4),
      user_id: 3,
      priority: "baja",
      category: "finanzas",
      due_date: daysAgoStr(4),
      focus_sessions: 1,
      focus_minutes: 25,
    },
    {
      id: 8,
      title: "Lectura técnica 30 minutos",
      description: "Avanzar capítulo pendiente",
      completed: true,
      created_at: daysAgoIso(6),
      completed_at: daysAgoIso(6),
      user_id: 3,
      priority: "baja",
      category: "personal",
      due_date: daysAgoStr(6),
      focus_sessions: 1,
      focus_minutes: 30,
    },
    {
      id: 9,
      title: "Tomar 2.5L de agua",
      description: "Meta diaria de hidratación",
      completed: false,
      created_at: todayIso,
      completed_at: null,
      user_id: 2,
      priority: "alta",
      category: "salud",
      due_date: todayStr,
      focus_sessions: 0,
      focus_minutes: 0,
    },
    {
      id: 10,
      title: "Preparar colación de media tarde",
      description: "Yogurt griego con fresas y almendras",
      completed: true,
      created_at: todayIso,
      completed_at: todayIso,
      user_id: 2,
      priority: "media",
      category: "salud",
      due_date: todayStr,
      focus_sessions: 1,
      focus_minutes: 25,
    },
  ];

  const focusSessions: FocusSessionRecord[] = [
    { id: 1, user_id: 3, task_id: 1, minutes: 25, completed_at: todayIso, date: todayStr },
    { id: 2, user_id: 3, task_id: 5, minutes: 25, completed_at: todayIso, date: todayStr },
    { id: 3, user_id: 3, task_id: 2, minutes: 45, completed_at: yesterdayIso, date: yesterdayDateStr },
    { id: 4, user_id: 3, task_id: 3, minutes: 25, completed_at: twoDaysAgoIso, date: daysAgoStr(2) },
    { id: 5, user_id: 3, task_id: 6, minutes: 50, completed_at: daysAgoIso(3), date: daysAgoStr(3) },
    { id: 6, user_id: 3, task_id: 7, minutes: 25, completed_at: daysAgoIso(4), date: daysAgoStr(4) },
    { id: 7, user_id: 3, task_id: 8, minutes: 30, completed_at: daysAgoIso(6), date: daysAgoStr(6) },
    { id: 8, user_id: 3, task_id: null, minutes: 50, completed_at: daysAgoIso(8), date: daysAgoStr(8) },
    { id: 9, user_id: 2, task_id: 10, minutes: 25, completed_at: todayIso, date: todayStr },
  ];

  const foods: FoodRecord[] = [
    { id: 1, name: "Pechuga de pollo a la plancha", calories_per_100g: 165, protein_per_100g: 31, carbs_per_100g: 0, fats_per_100g: 3.6 },
    { id: 2, name: "Arroz blanco cocido", calories_per_100g: 130, protein_per_100g: 2.7, carbs_per_100g: 28, fats_per_100g: 0.3 },
    { id: 3, name: "Arroz integral cocido", calories_per_100g: 112, protein_per_100g: 2.6, carbs_per_100g: 23.5, fats_per_100g: 0.9 },
    { id: 4, name: "Huevo entero", calories_per_100g: 155, protein_per_100g: 13, carbs_per_100g: 1.1, fats_per_100g: 11 },
    { id: 5, name: "Avena en hojuelas", calories_per_100g: 389, protein_per_100g: 16.9, carbs_per_100g: 66.3, fats_per_100g: 6.9 },
    { id: 6, name: "Salmón fresco", calories_per_100g: 208, protein_per_100g: 20, carbs_per_100g: 0, fats_per_100g: 13 },
    { id: 7, name: "Plátano / Banana", calories_per_100g: 89, protein_per_100g: 1.1, carbs_per_100g: 22.8, fats_per_100g: 0.3 },
    { id: 8, name: "Manzana roja", calories_per_100g: 52, protein_per_100g: 0.3, carbs_per_100g: 13.8, fats_per_100g: 0.2 },
    { id: 9, name: "Palta / Aguacate", calories_per_100g: 160, protein_per_100g: 2, carbs_per_100g: 8.5, fats_per_100g: 14.7 },
    { id: 10, name: "Brócoli al vapor", calories_per_100g: 35, protein_per_100g: 2.4, carbs_per_100g: 7.2, fats_per_100g: 0.4 },
    { id: 11, name: "Pan integral", calories_per_100g: 247, protein_per_100g: 13, carbs_per_100g: 41, fats_per_100g: 3.4 },
    { id: 12, name: "Leche descremada", calories_per_100g: 35, protein_per_100g: 3.4, carbs_per_100g: 5, fats_per_100g: 0.1 },
    { id: 13, name: "Yogurt griego natural", calories_per_100g: 97, protein_per_100g: 9, carbs_per_100g: 3.6, fats_per_100g: 5 },
    { id: 14, name: "Carne de res magra", calories_per_100g: 217, protein_per_100g: 26, carbs_per_100g: 0, fats_per_100g: 12 },
    { id: 15, name: "Atún en agua", calories_per_100g: 116, protein_per_100g: 26, carbs_per_100g: 0, fats_per_100g: 0.8 },
    { id: 16, name: "Papa cocida", calories_per_100g: 87, protein_per_100g: 1.9, carbs_per_100g: 20, fats_per_100g: 0.1 },
    { id: 17, name: "Camote / Batata", calories_per_100g: 86, protein_per_100g: 1.6, carbs_per_100g: 20.1, fats_per_100g: 0.1 },
    { id: 18, name: "Quinoa cocida", calories_per_100g: 120, protein_per_100g: 4.4, carbs_per_100g: 21.3, fats_per_100g: 1.9 },
    { id: 19, name: "Lentejas cocidas", calories_per_100g: 116, protein_per_100g: 9, carbs_per_100g: 20, fats_per_100g: 0.4 },
    { id: 20, name: "Almendras", calories_per_100g: 579, protein_per_100g: 21, carbs_per_100g: 22, fats_per_100g: 50 },
    { id: 21, name: "Aceite de oliva", calories_per_100g: 884, protein_per_100g: 0, carbs_per_100g: 0, fats_per_100g: 100 },
    { id: 22, name: "Queso fresco", calories_per_100g: 264, protein_per_100g: 18, carbs_per_100g: 3, fats_per_100g: 20 },
    { id: 23, name: "Pechuga de pavo", calories_per_100g: 135, protein_per_100g: 29, carbs_per_100g: 0, fats_per_100g: 1.5 },
    { id: 24, name: "Fresas / Frutillas", calories_per_100g: 32, protein_per_100g: 0.7, carbs_per_100g: 7.7, fats_per_100g: 0.3 },
  ];

  const meals: MealEntryRecord[] = [
    { id: 1, user_id: 1, food_id: 5, meal_type: "breakfast", grams: 60, date: todayStr, created_at: todayIso },
    { id: 2, user_id: 1, food_id: 1, meal_type: "lunch", grams: 180, date: todayStr, created_at: todayIso },
    { id: 3, user_id: 1, food_id: 2, meal_type: "lunch", grams: 150, date: todayStr, created_at: todayIso },
    { id: 4, user_id: 2, food_id: 13, meal_type: "breakfast", grams: 150, date: todayStr, created_at: todayIso },
    { id: 5, user_id: 2, food_id: 1, meal_type: "lunch", grams: 140, date: todayStr, created_at: todayIso },
    { id: 6, user_id: 3, food_id: 5, meal_type: "breakfast", grams: 70, date: todayStr, created_at: todayIso },
    { id: 7, user_id: 3, food_id: 4, meal_type: "breakfast", grams: 120, date: todayStr, created_at: todayIso },
    { id: 8, user_id: 3, food_id: 1, meal_type: "lunch", grams: 200, date: todayStr, created_at: todayIso },
    { id: 9, user_id: 3, food_id: 3, meal_type: "lunch", grams: 180, date: todayStr, created_at: todayIso },
    { id: 10, user_id: 3, food_id: 6, meal_type: "dinner", grams: 160, date: yesterdayDateStr, created_at: yesterdayIso },
    { id: 11, user_id: 3, food_id: 20, meal_type: "snack", grams: 25, date: todayStr, created_at: todayIso },
  ];

  const assessments: AssessmentRecord[] = [
    {
      id: 1,
      patient_id: 2,
      nutritionist_id: 1,
      measured_at: new Date(Date.now() - 30 * 86400000).toISOString(),
      next_visit: null,
      notes: "Evaluación inicial ISAK Nivel 1.",
      recommendations: "Mantener déficit calórico moderado de 300 kcal y 120g de proteína diarios.",
      measurements: { id: 1, assessment_id: 1, weight: 64.2, height: 165, heart_rate: 70, systolic_pressure: 115, diastolic_pressure: 75 },
      skinfolds: { id: 1, assessment_id: 1, triceps: 16, biceps: 9, subscapular: 14, suprailiac: 18, abdominal: 21, thigh: 24, calf: 13, chest: 11, iliac_crest: 17, axilla: 12 },
      perimeters: { id: 1, assessment_id: 1, waist: 74, neck: 33, arm_flexed: 28, calf: 35, shoulder: 98, chest: 89, abdomen: 79, hip: 97, arm_relaxed: 26.5, forearm: 23, thigh: 54 },
      breadths: { id: 1, assessment_id: 1, humerus: 6.1, femur: 8.9, biacromial: 36, wrist: 5.2, biiliocristal: 27, ankle: 6.6 },
    },
    {
      id: 2,
      patient_id: 2,
      nutritionist_id: 1,
      measured_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      next_visit: nextWeekIso,
      notes: "Control mensual favorable. Reducción notable en pliegue abdominal y suprailiaco.",
      recommendations: "Continuar con entrenamiento de fuerza 4x/semana y aumentar ingesta hídrica.",
      measurements: { id: 2, assessment_id: 2, weight: 62.0, height: 165, heart_rate: 66, systolic_pressure: 112, diastolic_pressure: 72 },
      skinfolds: { id: 2, assessment_id: 2, triceps: 14, biceps: 7.5, subscapular: 12, suprailiac: 14.5, abdominal: 17, thigh: 21, calf: 11.5, chest: 9.5, iliac_crest: 14, axilla: 10 },
      perimeters: { id: 2, assessment_id: 2, waist: 71, neck: 32.5, arm_flexed: 28.5, calf: 35.2, shoulder: 98.5, chest: 88, abdomen: 75.5, hip: 95.5, arm_relaxed: 26.8, forearm: 23.2, thigh: 53.5 },
      breadths: { id: 2, assessment_id: 2, humerus: 6.1, femur: 8.9, biacromial: 36, wrist: 5.2, biiliocristal: 27, ankle: 6.6 },
    },
    {
      id: 3,
      patient_id: 3,
      nutritionist_id: 1,
      measured_at: new Date(Date.now() - 5 * 86400000).toISOString(),
      next_visit: twoWeeksIso,
      notes: "Control ISAK de seguimiento. Disminución clara de pliegues centrales y ganancia de perímetro braquial.",
      recommendations: "Superávit controlado de +250 kcal con énfasis en carbohidratos post-entreno y 155g proteína/día.",
      measurements: { id: 3, assessment_id: 3, weight: 74.0, height: 175, heart_rate: 60, systolic_pressure: 116, diastolic_pressure: 74 },
      skinfolds: { id: 3, assessment_id: 3, triceps: 9.5, biceps: 5.0, subscapular: 10.5, suprailiac: 11.5, abdominal: 14.5, thigh: 13.5, calf: 7.5, chest: 8.0, iliac_crest: 12.0, axilla: 8.5 },
      perimeters: { id: 3, assessment_id: 3, waist: 78, neck: 37.8, arm_flexed: 35.8, calf: 37.6, shoulder: 115.5, chest: 99.5, abdomen: 80.5, hip: 94.5, arm_relaxed: 32.8, forearm: 28.2, thigh: 57.4 },
      breadths: { id: 3, assessment_id: 3, humerus: 7.1, femur: 9.8, biacromial: 41, wrist: 5.8, biiliocristal: 28.5, ankle: 7.3 },
    },
    {
      id: 4,
      patient_id: 4,
      nutritionist_id: 1,
      measured_at: new Date(Date.now() - 1 * 86400000).toISOString(),
      next_visit: twoWeeksIso,
      notes: "Evaluación parcial sin paquímetro ni plicómetro completo; estimación por perímetros (US Navy).",
      recommendations: "Priorizar 1.8g/kg de proteína y caminata diaria de 30 minutos.",
      measurements: { id: 4, assessment_id: 4, weight: 68.0, height: 162, heart_rate: 74, systolic_pressure: null, diastolic_pressure: null },
      skinfolds: { id: 4, assessment_id: 4, triceps: 18, biceps: null, subscapular: null, suprailiac: null, abdominal: null, thigh: null, calf: null, chest: null, iliac_crest: null, axilla: null },
      perimeters: { id: 4, assessment_id: 4, waist: 80, neck: 34, arm_flexed: null, calf: null, shoulder: null, chest: null, abdomen: null, hip: 102, arm_relaxed: 29, forearm: null, thigh: null },
      breadths: null,
    },
    {
      id: 5,
      patient_id: 3,
      nutritionist_id: 1,
      measured_at: new Date(Date.now() - 45 * 86400000).toISOString(),
      next_visit: null,
      notes: "Evaluación base ISAK Nivel 1 al iniciar programa de recomposición corporal.",
      recommendations: "Ajustar proteína a 2.0 g/kg y registrar entrenamientos de fuerza 4 días por semana.",
      measurements: { id: 5, assessment_id: 5, weight: 76.2, height: 175, heart_rate: 66, systolic_pressure: 120, diastolic_pressure: 78 },
      skinfolds: { id: 5, assessment_id: 5, triceps: 12.5, biceps: 6.5, subscapular: 13.5, suprailiac: 16.0, abdominal: 19.5, thigh: 16.5, calf: 9.5, chest: 10.5, iliac_crest: 16.0, axilla: 11.0 },
      perimeters: { id: 5, assessment_id: 5, waist: 82.0, neck: 37.5, arm_flexed: 34.6, calf: 37.1, shoulder: 114.0, chest: 98.5, abdomen: 84.0, hip: 96.5, arm_relaxed: 32.0, forearm: 27.8, thigh: 56.8 },
      breadths: { id: 5, assessment_id: 5, humerus: 7.1, femur: 9.8, biacromial: 41, wrist: 5.8, biiliocristal: 28.5, ankle: 7.3 },
    },
  ];

  const assessmentResults: AssessmentCalculationOutput[] = assessments.map((a) => {
    const prof = profileByUserId.get(a.patient_id);
    const isMale = prof ? ["male", "m"].includes(prof.sex.toLowerCase()) : true;
    return calculateAssessmentResult({
      assessmentId: a.id,
      weightKg: a.measurements?.weight ?? 70,
      heightCm: a.measurements?.height ?? 170,
      age: prof?.age ?? 25,
      isMale,
      activityLevel: prof?.activity_level ?? "moderate",
      skinfolds: a.skinfolds,
      perimeters: a.perimeters,
      breadths: a.breadths,
    });
  });

  const accounts: FinancialAccountRecord[] = [
    { id: 1, user_id: 3, name: "Cuenta Corriente", type: "debit", balance: 2450.0 },
    { id: 2, user_id: 3, name: "Fondo de Ahorro", type: "savings", balance: 4800.0 },
    { id: 3, user_id: 3, name: "Tarjeta Crédito", type: "credit", balance: -420.0, credit_limit: 2500 },
    { id: 4, user_id: 2, name: "Cuenta Personal", type: "debit", balance: 1850.0 },
  ];

  const transactions: TransactionRecord[] = [
    { id: 1, user_id: 3, account_id: 1, amount: 3400, type: "income", category: "Salario", description: "Nómina mensual", is_fixed: true, date: todayStr },
    { id: 2, user_id: 3, account_id: 1, amount: 650, type: "expense", category: "Vivienda", description: "Alquiler mensual", is_fixed: true, date: todayStr },
    { id: 3, user_id: 3, account_id: 1, amount: 240, type: "expense", category: "Alimentación", description: "Supermercado y proteínas", is_fixed: false, date: yesterdayDateStr },
    { id: 4, user_id: 3, account_id: 3, amount: 180, type: "expense", category: "Deporte", description: "Membresía gimnasio y suplementos", is_fixed: true, date: yesterdayDateStr },
    { id: 5, user_id: 2, account_id: 4, amount: 2200, type: "income", category: "Salario", description: "Ingreso mensual", is_fixed: true, date: todayStr },
  ];

  const installments: InstallmentPlanRecord[] = [
    {
      id: 1,
      user_id: 3,
      account_id: 3,
      description: "Mancuernas ajustables y banco",
      total_amount: 900,
      installments_count: 6,
      paid_installments: 2,
      interest_rate: 0,
      start_date: yesterdayDateStr,
    },
    {
      id: 2,
      user_id: 3,
      account_id: 3,
      description: "Plan anual evaluación ISAK y coaching",
      total_amount: 600,
      installments_count: 12,
      paid_installments: 8,
      interest_rate: 0,
      start_date: yesterdayDateStr,
    },
  ];

  return {
    users,
    profiles,
    tasks,
    focusSessions,
    foods,
    meals,
    assessments,
    assessmentResults,
    accounts,
    transactions,
    installments,
  };
}
