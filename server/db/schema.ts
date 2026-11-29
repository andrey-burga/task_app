import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  serial,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull().unique(),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    role: text("role").notNull().default("client"),
    avatar_url: text("avatar_url"),
    status: text("status").notNull().default("active"),
    nutritionist_id: integer("nutritionist_id"),
    first_name: text("first_name"),
    last_name: text("last_name"),
    plan: text("plan").notNull().default("free"),
    plan_status: text("plan_status").notNull().default("active"),
    plan_expires_at: text("plan_expires_at"),
  },
  (t) => [index("idx_users_nutritionist_id").on(t.nutritionist_id)]
);

export const userProfilesTable = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id")
    .notNull()
    .unique()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  age: integer("age").notNull(),
  weight: doublePrecision("weight").notNull(),
  height: doublePrecision("height").notNull(),
  sex: text("sex").notNull(),
  activity_level: text("activity_level").notNull(),
  goal: text("goal").notNull(),
  calories_goal: doublePrecision("calories_goal").notNull(),
  protein_goal: doublePrecision("protein_goal").notNull(),
  carbs_goal: doublePrecision("carbs_goal").notNull(),
  fats_goal: doublePrecision("fats_goal").notNull(),
});

export const tasksTable = pgTable(
  "tasks",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    completed: boolean("completed").notNull().default(false),
    created_at: text("created_at").notNull(),
    completed_at: text("completed_at"),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    priority: text("priority").notNull().default("media"),
    category: text("category").notNull().default("personal"),
    due_date: text("due_date"),
    focus_sessions: integer("focus_sessions").notNull().default(0),
    focus_minutes: integer("focus_minutes").notNull().default(0),
  },
  (t) => [index("idx_tasks_user_id_created_at").on(t.user_id, t.created_at)]
);

export const focusSessionsTable = pgTable(
  "focus_sessions",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    task_id: integer("task_id").references(() => tasksTable.id, {
      onDelete: "set null",
    }),
    minutes: integer("minutes").notNull(),
    completed_at: text("completed_at").notNull(),
    date: text("date").notNull(),
  },
  (t) => [index("idx_focus_sessions_user_id_date").on(t.user_id, t.date)]
);

export const foodsTable = pgTable("foods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  calories_per_100g: doublePrecision("calories_per_100g").notNull(),
  protein_per_100g: doublePrecision("protein_per_100g").notNull(),
  carbs_per_100g: doublePrecision("carbs_per_100g").notNull(),
  fats_per_100g: doublePrecision("fats_per_100g").notNull(),
});

export const mealEntriesTable = pgTable(
  "meal_entries",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    food_id: integer("food_id")
      .notNull()
      .references(() => foodsTable.id, { onDelete: "cascade" }),
    meal_type: text("meal_type").notNull(),
    grams: doublePrecision("grams").notNull(),
    date: text("date").notNull(),
    created_at: text("created_at").notNull(),
  },
  (t) => [index("idx_meal_entries_user_id_date").on(t.user_id, t.date)]
);

export const assessmentsTable = pgTable(
  "assessments",
  {
    id: serial("id").primaryKey(),
    patient_id: integer("patient_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    nutritionist_id: integer("nutritionist_id"),
    measured_at: text("measured_at").notNull(),
    next_visit: text("next_visit"),
    notes: text("notes"),
    recommendations: text("recommendations"),
  },
  (t) => [index("idx_assessments_patient_id_measured_at").on(t.patient_id, t.measured_at)]
);

export const assessmentMeasurementsTable = pgTable("assessment_measurements", {
  id: serial("id").primaryKey(),
  assessment_id: integer("assessment_id")
    .notNull()
    .unique()
    .references(() => assessmentsTable.id, { onDelete: "cascade" }),
  weight: doublePrecision("weight").notNull(),
  height: doublePrecision("height").notNull(),
  heart_rate: doublePrecision("heart_rate"),
  systolic_pressure: doublePrecision("systolic_pressure"),
  diastolic_pressure: doublePrecision("diastolic_pressure"),
});

export const assessmentSkinfoldsTable = pgTable("assessment_skinfolds", {
  id: serial("id").primaryKey(),
  assessment_id: integer("assessment_id")
    .notNull()
    .unique()
    .references(() => assessmentsTable.id, { onDelete: "cascade" }),
  triceps: doublePrecision("triceps"),
  biceps: doublePrecision("biceps"),
  subscapular: doublePrecision("subscapular"),
  suprailiac: doublePrecision("suprailiac"),
  abdominal: doublePrecision("abdominal"),
  thigh: doublePrecision("thigh"),
  calf: doublePrecision("calf"),
  chest: doublePrecision("chest"),
  iliac_crest: doublePrecision("iliac_crest"),
  axilla: doublePrecision("axilla"),
});

export const assessmentPerimetersTable = pgTable("assessment_perimeters", {
  id: serial("id").primaryKey(),
  assessment_id: integer("assessment_id")
    .notNull()
    .unique()
    .references(() => assessmentsTable.id, { onDelete: "cascade" }),
  waist: doublePrecision("waist"),
  neck: doublePrecision("neck"),
  arm_flexed: doublePrecision("arm_flexed"),
  calf: doublePrecision("calf"),
  shoulder: doublePrecision("shoulder"),
  chest: doublePrecision("chest"),
  abdomen: doublePrecision("abdomen"),
  hip: doublePrecision("hip"),
  arm_relaxed: doublePrecision("arm_relaxed"),
  forearm: doublePrecision("forearm"),
  thigh: doublePrecision("thigh"),
});

export const assessmentBreadthsTable = pgTable("assessment_breadths", {
  id: serial("id").primaryKey(),
  assessment_id: integer("assessment_id")
    .notNull()
    .unique()
    .references(() => assessmentsTable.id, { onDelete: "cascade" }),
  humerus: doublePrecision("humerus"),
  femur: doublePrecision("femur"),
  biacromial: doublePrecision("biacromial"),
  wrist: doublePrecision("wrist"),
  biiliocristal: doublePrecision("biiliocristal"),
  ankle: doublePrecision("ankle"),
});

export const assessmentResultsTable = pgTable("assessment_results", {
  id: serial("id").primaryKey(),
  assessment_id: integer("assessment_id")
    .notNull()
    .unique()
    .references(() => assessmentsTable.id, { onDelete: "cascade" }),
  bmi: doublePrecision("bmi"),
  body_density: doublePrecision("body_density"),
  body_fat_percentage: doublePrecision("body_fat_percentage"),
  fat_mass: doublePrecision("fat_mass"),
  lean_mass: doublePrecision("lean_mass"),
  skeletal_muscle_mass: doublePrecision("skeletal_muscle_mass"),
  bone_mass: doublePrecision("bone_mass"),
  residual_mass: doublePrecision("residual_mass"),
  skin_mass: doublePrecision("skin_mass"),
  ffmi: doublePrecision("ffmi"),
  fmi: doublePrecision("fmi"),
  bmr: doublePrecision("bmr"),
  tdee: doublePrecision("tdee"),
  ideal_weight: doublePrecision("ideal_weight"),
  visceral_fat: doublePrecision("visceral_fat"),
  body_age: doublePrecision("body_age"),
  metabolic_age: doublePrecision("metabolic_age"),
  somatotype: text("somatotype"),
});

export const financialAccountsTable = pgTable(
  "financial_accounts",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    type: text("type").notNull(),
    balance: doublePrecision("balance").notNull().default(0),
    credit_limit: doublePrecision("credit_limit"),
  },
  (t) => [index("idx_financial_accounts_user_id").on(t.user_id)]
);

export const transactionsTable = pgTable(
  "transactions",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    account_id: integer("account_id")
      .notNull()
      .references(() => financialAccountsTable.id, { onDelete: "cascade" }),
    amount: doublePrecision("amount").notNull(),
    type: text("type").notNull(),
    category: text("category").notNull(),
    description: text("description").notNull().default(""),
    is_fixed: boolean("is_fixed").notNull().default(false),
    date: text("date").notNull(),
  },
  (t) => [index("idx_transactions_user_id_date").on(t.user_id, t.date)]
);

export const installmentPlansTable = pgTable(
  "installment_plans",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    account_id: integer("account_id").references(() => financialAccountsTable.id, {
      onDelete: "set null",
    }),
    description: text("description").notNull(),
    total_amount: doublePrecision("total_amount").notNull(),
    installments_count: integer("installments_count").notNull(),
    paid_installments: integer("paid_installments").notNull().default(0),
    interest_rate: doublePrecision("interest_rate").notNull().default(0),
    start_date: text("start_date").notNull(),
  },
  (t) => [index("idx_installment_plans_user_id").on(t.user_id)]
);

export const aiDailyUsageTable = pgTable(
  "ai_daily_usage",
  {
    id: serial("id").primaryKey(),
    user_id: integer("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [uniqueIndex("idx_ai_daily_usage_user_date").on(t.user_id, t.date)]
);
