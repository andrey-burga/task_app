import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { createSeedDataset } from "../seedData.js";
import type {
  AssessmentBreadthRecord,
  AssessmentMeasurementRecord,
  AssessmentPerimeterRecord,
  AssessmentRecord,
  AssessmentResultRecord,
  AssessmentSkinfoldRecord,
  CreateAssessmentInput,
  CreateUserInput,
  FinancialAccountRecord,
  FocusSessionRecord,
  FoodRecord,
  IAppRepository,
  IAiUsageRepository,
  IAssessmentRepository,
  IFinanceRepository,
  IFoodRepository,
  IMealRepository,
  IProfileRepository,
  ITaskRepository,
  IUserRepository,
  InstallmentPlanRecord,
  MealEntryRecord,
  TaskCategory,
  TaskPriority,
  TaskRecord,
  TransactionRecord,
  UpdateUserInput,
  UpsertProfileInput,
  UserPlan,
  UserPlanStatus,
  UserProfileRecord,
  UserRecord,
  UserRole,
  UserStatus,
} from "../store.js";
import * as schema from "./schema.js";
import {
  aiDailyUsageTable,
  assessmentBreadthsTable,
  assessmentMeasurementsTable,
  assessmentPerimetersTable,
  assessmentResultsTable,
  assessmentSkinfoldsTable,
  assessmentsTable,
  financialAccountsTable,
  focusSessionsTable,
  foodsTable,
  installmentPlansTable,
  mealEntriesTable,
  tasksTable,
  transactionsTable,
  userProfilesTable,
  usersTable,
} from "./schema.js";

function normalizeSearchStr(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function mapUserRow(row: typeof usersTable.$inferSelect): UserRecord {
  const rawPlan = row.plan;
  const plan: UserPlan =
    rawPlan === "pro" || rawPlan === "clinical" ? rawPlan : "free";
  const rawPlanStatus = row.plan_status;
  const planStatus: UserPlanStatus =
    rawPlanStatus === "trialing" || rawPlanStatus === "expired" ? rawPlanStatus : "active";

  return {
    id: row.id,
    username: row.username,
    email: row.email,
    password: row.password,
    role: row.role as UserRole,
    avatar_url: row.avatar_url ?? null,
    status: row.status as UserStatus,
    nutritionist_id: row.nutritionist_id ?? null,
    first_name: row.first_name ?? undefined,
    last_name: row.last_name ?? undefined,
    plan,
    plan_status: planStatus,
    plan_expires_at: row.plan_expires_at ?? null,
  };
}

function mapTaskRow(row: typeof tasksTable.$inferSelect): TaskRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: row.completed,
    created_at: row.created_at,
    completed_at: row.completed_at ?? null,
    user_id: row.user_id,
    priority: row.priority as TaskPriority,
    category: row.category as TaskCategory,
    due_date: row.due_date ?? null,
    focus_sessions: row.focus_sessions,
    focus_minutes: row.focus_minutes,
  };
}

function mapResultRow(row: typeof assessmentResultsTable.$inferSelect): AssessmentResultRecord {
  return {
    id: row.id,
    assessment_id: row.assessment_id,
    bmi: row.bmi ?? null,
    body_density: row.body_density ?? null,
    body_fat_percentage: row.body_fat_percentage ?? null,
    fat_mass: row.fat_mass ?? null,
    lean_mass: row.lean_mass ?? null,
    skeletal_muscle_mass: row.skeletal_muscle_mass ?? null,
    bone_mass: row.bone_mass ?? null,
    residual_mass: row.residual_mass ?? null,
    skin_mass: row.skin_mass ?? null,
    ffmi: row.ffmi ?? null,
    fmi: row.fmi ?? null,
    bmr: row.bmr ?? null,
    tdee: row.tdee ?? null,
    ideal_weight: row.ideal_weight ?? null,
    visceral_fat: row.visceral_fat ?? null,
    body_age: row.body_age ?? null,
    metabolic_age: row.metabolic_age ?? null,
    somatotype: row.somatotype ?? null,
  };
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'client',
    avatar_url TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    nutritionist_id INTEGER,
    first_name TEXT,
    last_name TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    plan_status TEXT NOT NULL DEFAULT 'active',
    plan_expires_at TEXT
  )`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'free'`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_status TEXT NOT NULL DEFAULT 'active'`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_expires_at TEXT`,
  `CREATE TABLE IF NOT EXISTS user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    age INTEGER NOT NULL,
    weight DOUBLE PRECISION NOT NULL,
    height DOUBLE PRECISION NOT NULL,
    sex TEXT NOT NULL,
    activity_level TEXT NOT NULL,
    goal TEXT NOT NULL,
    calories_goal DOUBLE PRECISION NOT NULL,
    protein_goal DOUBLE PRECISION NOT NULL,
    carbs_goal DOUBLE PRECISION NOT NULL,
    fats_goal DOUBLE PRECISION NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TEXT NOT NULL,
    completed_at TEXT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    priority TEXT NOT NULL DEFAULT 'media',
    category TEXT NOT NULL DEFAULT 'personal',
    due_date TEXT,
    focus_sessions INTEGER NOT NULL DEFAULT 0,
    focus_minutes INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS focus_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
    minutes INTEGER NOT NULL,
    completed_at TEXT NOT NULL,
    date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS foods (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    calories_per_100g DOUBLE PRECISION NOT NULL,
    protein_per_100g DOUBLE PRECISION NOT NULL,
    carbs_per_100g DOUBLE PRECISION NOT NULL,
    fats_per_100g DOUBLE PRECISION NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS meal_entries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
    meal_type TEXT NOT NULL,
    grams DOUBLE PRECISION NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS assessments (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    nutritionist_id INTEGER,
    measured_at TEXT NOT NULL,
    next_visit TEXT,
    notes TEXT,
    recommendations TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS assessment_measurements (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
    weight DOUBLE PRECISION NOT NULL,
    height DOUBLE PRECISION NOT NULL,
    heart_rate DOUBLE PRECISION,
    systolic_pressure DOUBLE PRECISION,
    diastolic_pressure DOUBLE PRECISION
  )`,
  `CREATE TABLE IF NOT EXISTS assessment_skinfolds (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
    triceps DOUBLE PRECISION,
    biceps DOUBLE PRECISION,
    subscapular DOUBLE PRECISION,
    suprailiac DOUBLE PRECISION,
    abdominal DOUBLE PRECISION,
    thigh DOUBLE PRECISION,
    calf DOUBLE PRECISION,
    chest DOUBLE PRECISION,
    iliac_crest DOUBLE PRECISION,
    axilla DOUBLE PRECISION
  )`,
  `CREATE TABLE IF NOT EXISTS assessment_perimeters (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
    waist DOUBLE PRECISION,
    neck DOUBLE PRECISION,
    arm_flexed DOUBLE PRECISION,
    calf DOUBLE PRECISION,
    shoulder DOUBLE PRECISION,
    chest DOUBLE PRECISION,
    abdomen DOUBLE PRECISION,
    hip DOUBLE PRECISION,
    arm_relaxed DOUBLE PRECISION,
    forearm DOUBLE PRECISION,
    thigh DOUBLE PRECISION
  )`,
  `CREATE TABLE IF NOT EXISTS assessment_breadths (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
    humerus DOUBLE PRECISION,
    femur DOUBLE PRECISION,
    biacromial DOUBLE PRECISION,
    wrist DOUBLE PRECISION,
    biiliocristal DOUBLE PRECISION,
    ankle DOUBLE PRECISION
  )`,
  `CREATE TABLE IF NOT EXISTS assessment_results (
    id SERIAL PRIMARY KEY,
    assessment_id INTEGER NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
    bmi DOUBLE PRECISION,
    body_density DOUBLE PRECISION,
    body_fat_percentage DOUBLE PRECISION,
    fat_mass DOUBLE PRECISION,
    lean_mass DOUBLE PRECISION,
    skeletal_muscle_mass DOUBLE PRECISION,
    bone_mass DOUBLE PRECISION,
    residual_mass DOUBLE PRECISION,
    skin_mass DOUBLE PRECISION,
    ffmi DOUBLE PRECISION,
    fmi DOUBLE PRECISION,
    bmr DOUBLE PRECISION,
    tdee DOUBLE PRECISION,
    ideal_weight DOUBLE PRECISION,
    visceral_fat DOUBLE PRECISION,
    body_age DOUBLE PRECISION,
    metabolic_age DOUBLE PRECISION,
    somatotype TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS financial_accounts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    balance DOUBLE PRECISION NOT NULL DEFAULT 0,
    credit_limit DOUBLE PRECISION
  )`,
  `CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL REFERENCES financial_accounts(id) ON DELETE CASCADE,
    amount DOUBLE PRECISION NOT NULL,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    is_fixed BOOLEAN NOT NULL DEFAULT FALSE,
    date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS installment_plans (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id INTEGER REFERENCES financial_accounts(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    total_amount DOUBLE PRECISION NOT NULL,
    installments_count INTEGER NOT NULL,
    paid_installments INTEGER NOT NULL DEFAULT 0,
    interest_rate DOUBLE PRECISION NOT NULL DEFAULT 0,
    start_date TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ai_daily_usage (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_nutritionist_id ON users(nutritionist_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tasks_user_id_created_at ON tasks(user_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_id_date ON focus_sessions(user_id, date)`,
  `CREATE INDEX IF NOT EXISTS idx_meal_entries_user_id_date ON meal_entries(user_id, date)`,
  `CREATE INDEX IF NOT EXISTS idx_assessments_patient_id_measured_at ON assessments(patient_id, measured_at)`,
  `CREATE INDEX IF NOT EXISTS idx_financial_accounts_user_id ON financial_accounts(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_transactions_user_id_date ON transactions(user_id, date)`,
  `CREATE INDEX IF NOT EXISTS idx_installment_plans_user_id ON installment_plans(user_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_ai_daily_usage_user_date ON ai_daily_usage(user_id, date)`,
];

export class PostgresAppRepository implements IAppRepository {
  private readonly pool: Pool;
  private readonly db: NodePgDatabase<typeof schema>;
  private initPromise: Promise<void> | null = null;

  readonly users: IUserRepository;
  readonly profiles: IProfileRepository;
  readonly tasks: ITaskRepository;
  readonly foods: IFoodRepository;
  readonly meals: IMealRepository;
  readonly assessments: IAssessmentRepository;
  readonly finance: IFinanceRepository;
  readonly aiUsage: IAiUsageRepository;

  constructor(connectionString: string) {
    const requiresSsl =
      /sslmode=(require|verify-full|verify-ca)/i.test(connectionString) ||
      connectionString.includes("neon.tech");

    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
      ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    });

    this.pool.on("error", (err) => {
      console.error("[Kawsay Postgres Pool] Idle client error handled safely:", err.message);
    });

    this.db = drizzle(this.pool, { schema });

    this.users = {
      findAll: async () => {
        await this.ensureInitialized();
        const rows = await this.db.select().from(usersTable).orderBy(usersTable.id);
        return rows.map(mapUserRow);
      },
      findById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
        return rows[0] ? mapUserRow(rows[0]) : null;
      },
      findByEmail: async (email) => {
        await this.ensureInitialized();
        const target = email.trim().toLowerCase();
        const rows = await this.db
          .select()
          .from(usersTable)
          .where(sql`lower(${usersTable.email}) = ${target}`)
          .limit(1);
        return rows[0] ? mapUserRow(rows[0]) : null;
      },
      findByUsername: async (username) => {
        await this.ensureInitialized();
        const target = username.trim().toLowerCase();
        const rows = await this.db
          .select()
          .from(usersTable)
          .where(sql`lower(${usersTable.username}) = ${target}`)
          .limit(1);
        return rows[0] ? mapUserRow(rows[0]) : null;
      },
      findByIdentifier: async (identifier) => {
        await this.ensureInitialized();
        const target = identifier.trim().toLowerCase();
        const rows = await this.db
          .select()
          .from(usersTable)
          .where(
            or(
              sql`lower(${usersTable.email}) = ${target}`,
              sql`lower(${usersTable.username}) = ${target}`
            )
          )
          .limit(1);
        return rows[0] ? mapUserRow(rows[0]) : null;
      },
      findByNutritionistId: async (nutritionistId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(usersTable)
          .where(eq(usersTable.nutritionist_id, nutritionistId))
          .orderBy(usersTable.id);
        return rows.map(mapUserRow);
      },
      create: async (input: CreateUserInput) => {
        await this.ensureInitialized();
        const [inserted] = await this.db
          .insert(usersTable)
          .values({
            username: input.username,
            email: input.email,
            password: input.passwordHash,
            role: input.role,
            avatar_url: input.avatar_url ?? null,
            status: input.status ?? "active",
            nutritionist_id: input.nutritionist_id ?? null,
            first_name: input.first_name ?? null,
            last_name: input.last_name ?? null,
            plan: input.plan ?? "free",
            plan_status: input.plan_status ?? "active",
            plan_expires_at: input.plan_expires_at ?? null,
          })
          .returning();
        return mapUserRow(inserted);
      },
      update: async (id: number, patch: UpdateUserInput) => {
        await this.ensureInitialized();
        const values: Partial<typeof usersTable.$inferInsert> = {};
        if (patch.username !== undefined) values.username = patch.username;
        if (patch.email !== undefined) values.email = patch.email;
        if (patch.passwordHash !== undefined) values.password = patch.passwordHash;
        if (patch.avatar_url !== undefined) values.avatar_url = patch.avatar_url;
        if (patch.role !== undefined) values.role = patch.role;
        if (patch.status !== undefined) values.status = patch.status;
        if (patch.nutritionist_id !== undefined) values.nutritionist_id = patch.nutritionist_id;
        if (patch.plan !== undefined) values.plan = patch.plan;
        if (patch.plan_status !== undefined) values.plan_status = patch.plan_status;
        if (patch.plan_expires_at !== undefined) values.plan_expires_at = patch.plan_expires_at;

        if (Object.keys(values).length === 0) {
          return this.users.findById(id);
        }

        const [updated] = await this.db
          .update(usersTable)
          .set(values)
          .where(eq(usersTable.id, id))
          .returning();
        return updated ? mapUserRow(updated) : null;
      },
    };

    this.profiles = {
      findAll: async () => {
        await this.ensureInitialized();
        return this.db.select().from(userProfilesTable).orderBy(userProfilesTable.id);
      },
      findByUserId: async (userId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(userProfilesTable)
          .where(eq(userProfilesTable.user_id, userId))
          .limit(1);
        return rows[0] ?? null;
      },
      upsert: async (input: UpsertProfileInput) => {
        await this.ensureInitialized();
        const [saved] = await this.db
          .insert(userProfilesTable)
          .values({
            user_id: input.user_id,
            age: input.age,
            weight: input.weight,
            height: input.height,
            sex: input.sex,
            activity_level: input.activity_level,
            goal: input.goal,
            calories_goal: input.calories_goal,
            protein_goal: input.protein_goal,
            carbs_goal: input.carbs_goal,
            fats_goal: input.fats_goal,
          })
          .onConflictDoUpdate({
            target: userProfilesTable.user_id,
            set: {
              age: input.age,
              weight: input.weight,
              height: input.height,
              sex: input.sex,
              activity_level: input.activity_level,
              goal: input.goal,
              calories_goal: input.calories_goal,
              protein_goal: input.protein_goal,
              carbs_goal: input.carbs_goal,
              fats_goal: input.fats_goal,
            },
          })
          .returning();
        return saved as UserProfileRecord;
      },
    };

    this.tasks = {
      findByUserId: async (userId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(tasksTable)
          .where(eq(tasksTable.user_id, userId))
          .orderBy(desc(tasksTable.created_at), desc(tasksTable.id));
        return rows.map(mapTaskRow);
      },
      findById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db.select().from(tasksTable).where(eq(tasksTable.id, id)).limit(1);
        return rows[0] ? mapTaskRow(rows[0]) : null;
      },
      create: async (input) => {
        await this.ensureInitialized();
        const [inserted] = await this.db
          .insert(tasksTable)
          .values({
            title: input.title,
            description: input.description,
            completed: input.completed,
            created_at: input.created_at,
            completed_at: input.completed_at,
            user_id: input.user_id,
            priority: input.priority,
            category: input.category,
            due_date: input.due_date,
            focus_sessions: input.focus_sessions,
            focus_minutes: input.focus_minutes,
          })
          .returning();
        return mapTaskRow(inserted);
      },
      update: async (id, patch) => {
        await this.ensureInitialized();
        if (Object.keys(patch).length === 0) return this.tasks.findById(id);
        const [updated] = await this.db
          .update(tasksTable)
          .set(patch)
          .where(eq(tasksTable.id, id))
          .returning();
        return updated ? mapTaskRow(updated) : null;
      },
      delete: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(tasksTable)
          .where(eq(tasksTable.id, id))
          .returning({ id: tasksTable.id });
        return deleted.length > 0;
      },
      findFocusSessionsByUserId: async (userId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(focusSessionsTable)
          .where(eq(focusSessionsTable.user_id, userId))
          .orderBy(desc(focusSessionsTable.completed_at), desc(focusSessionsTable.id));
        return rows.map((r) => ({
          id: r.id,
          user_id: r.user_id,
          task_id: r.task_id ?? null,
          minutes: r.minutes,
          completed_at: r.completed_at,
          date: r.date,
        }));
      },
      recordFocusSession: async (input: Omit<FocusSessionRecord, "id">) => {
        await this.ensureInitialized();
        return this.db.transaction(async (tx) => {
          const [inserted] = await tx
            .insert(focusSessionsTable)
            .values({
              user_id: input.user_id,
              task_id: input.task_id,
              minutes: input.minutes,
              completed_at: input.completed_at,
              date: input.date,
            })
            .returning();

          if (input.task_id !== null) {
            await tx
              .update(tasksTable)
              .set({
                focus_sessions: sql`${tasksTable.focus_sessions} + 1`,
                focus_minutes: sql`${tasksTable.focus_minutes} + ${input.minutes}`,
              })
              .where(
                and(
                  eq(tasksTable.id, input.task_id),
                  eq(tasksTable.user_id, input.user_id)
                )
              );
          }

          return {
            id: inserted.id,
            user_id: inserted.user_id,
            task_id: inserted.task_id ?? null,
            minutes: inserted.minutes,
            completed_at: inserted.completed_at,
            date: inserted.date,
          };
        });
      },
    };

    this.foods = {
      findAll: async () => {
        await this.ensureInitialized();
        return this.db.select().from(foodsTable).orderBy(foodsTable.id);
      },
      findById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db.select().from(foodsTable).where(eq(foodsTable.id, id)).limit(1);
        return rows[0] ?? null;
      },
      search: async (normalizedQuery, limit = 10) => {
        await this.ensureInitialized();
        const all = await this.db.select().from(foodsTable).orderBy(foodsTable.id);
        if (!normalizedQuery) return all.slice(0, limit);
        return all.filter((f) => normalizeSearchStr(f.name).includes(normalizedQuery));
      },
      create: async (input: Omit<FoodRecord, "id">) => {
        await this.ensureInitialized();
        const [inserted] = await this.db.insert(foodsTable).values(input).returning();
        return inserted;
      },
      update: async (id, patch) => {
        await this.ensureInitialized();
        if (Object.keys(patch).length === 0) return this.foods.findById(id);
        const [updated] = await this.db
          .update(foodsTable)
          .set(patch)
          .where(eq(foodsTable.id, id))
          .returning();
        return updated ?? null;
      },
      delete: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(foodsTable)
          .where(eq(foodsTable.id, id))
          .returning({ id: foodsTable.id });
        return deleted.length > 0;
      },
    };

    this.meals = {
      findAllByUserId: async (userId) => {
        await this.ensureInitialized();
        return this.db
          .select()
          .from(mealEntriesTable)
          .where(eq(mealEntriesTable.user_id, userId))
          .orderBy(desc(mealEntriesTable.date), mealEntriesTable.id);
      },
      findByUserAndDate: async (userId, date) => {
        await this.ensureInitialized();
        return this.db
          .select()
          .from(mealEntriesTable)
          .where(and(eq(mealEntriesTable.user_id, userId), eq(mealEntriesTable.date, date)))
          .orderBy(mealEntriesTable.id);
      },
      findById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(mealEntriesTable)
          .where(eq(mealEntriesTable.id, id))
          .limit(1);
        return rows[0] ?? null;
      },
      create: async (input: Omit<MealEntryRecord, "id">) => {
        await this.ensureInitialized();
        const [inserted] = await this.db.insert(mealEntriesTable).values(input).returning();
        return inserted;
      },
      updateGrams: async (id, grams) => {
        await this.ensureInitialized();
        const [updated] = await this.db
          .update(mealEntriesTable)
          .set({ grams })
          .where(eq(mealEntriesTable.id, id))
          .returning();
        return updated ?? null;
      },
      delete: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(mealEntriesTable)
          .where(eq(mealEntriesTable.id, id))
          .returning({ id: mealEntriesTable.id });
        return deleted.length > 0;
      },
    };

    this.assessments = {
      findByPatientId: async (patientId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(assessmentsTable)
          .where(eq(assessmentsTable.patient_id, patientId))
          .orderBy(desc(assessmentsTable.measured_at), desc(assessmentsTable.id));
        return this.hydrateAssessments(rows);
      },
      findById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(assessmentsTable)
          .where(eq(assessmentsTable.id, id))
          .limit(1);
        if (!rows[0]) return null;
        const hydrated = await this.hydrateAssessments([rows[0]]);
        return hydrated[0] ?? null;
      },
      create: async (input: CreateAssessmentInput) => {
        await this.ensureInitialized();
        const createdId = await this.db.transaction(async (tx) => {
          const [assessment] = await tx
            .insert(assessmentsTable)
            .values({
              patient_id: input.patient_id,
              nutritionist_id: input.nutritionist_id,
              measured_at: input.measured_at,
              next_visit: input.next_visit,
              notes: input.notes,
              recommendations: input.recommendations,
            })
            .returning();

          await tx.insert(assessmentMeasurementsTable).values({
            assessment_id: assessment.id,
            ...input.measurements,
          });

          if (input.skinfolds) {
            await tx.insert(assessmentSkinfoldsTable).values({
              assessment_id: assessment.id,
              ...input.skinfolds,
            });
          }

          if (input.perimeters) {
            await tx.insert(assessmentPerimetersTable).values({
              assessment_id: assessment.id,
              ...input.perimeters,
            });
          }

          if (input.breadths) {
            await tx.insert(assessmentBreadthsTable).values({
              assessment_id: assessment.id,
              ...input.breadths,
            });
          }

          return assessment.id;
        });

        const hydrated = await this.assessments.findById(createdId);
        if (!hydrated) {
          throw new Error("No se pudo recuperar la evaluación recién creada.");
        }
        return hydrated;
      },
      saveResult: async (result: AssessmentResultRecord) => {
        await this.ensureInitialized();
        const { id: _ignoredId, ...payload } = result;
        const [saved] = await this.db
          .insert(assessmentResultsTable)
          .values(payload)
          .onConflictDoUpdate({
            target: assessmentResultsTable.assessment_id,
            set: {
              bmi: result.bmi,
              body_density: result.body_density,
              body_fat_percentage: result.body_fat_percentage,
              fat_mass: result.fat_mass,
              lean_mass: result.lean_mass,
              skeletal_muscle_mass: result.skeletal_muscle_mass,
              bone_mass: result.bone_mass,
              residual_mass: result.residual_mass,
              skin_mass: result.skin_mass,
              ffmi: result.ffmi,
              fmi: result.fmi,
              bmr: result.bmr,
              tdee: result.tdee,
              ideal_weight: result.ideal_weight,
              visceral_fat: result.visceral_fat,
              body_age: result.body_age,
              metabolic_age: result.metabolic_age,
              somatotype: result.somatotype,
            },
          })
          .returning();
        return mapResultRow(saved);
      },
      findResultsByAssessmentIds: async (ids) => {
        await this.ensureInitialized();
        if (ids.length === 0) return [];
        const rows = await this.db
          .select()
          .from(assessmentResultsTable)
          .where(inArray(assessmentResultsTable.assessment_id, ids));
        return rows.map(mapResultRow);
      },
    };

    this.finance = {
      findAccountsByUserId: async (userId) => {
        await this.ensureInitialized();
        return this.db
          .select()
          .from(financialAccountsTable)
          .where(eq(financialAccountsTable.user_id, userId))
          .orderBy(financialAccountsTable.id);
      },
      findAccountById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(financialAccountsTable)
          .where(eq(financialAccountsTable.id, id))
          .limit(1);
        return rows[0] ?? null;
      },
      createAccount: async (input: Omit<FinancialAccountRecord, "id">) => {
        await this.ensureInitialized();
        const [inserted] = await this.db
          .insert(financialAccountsTable)
          .values({
            user_id: input.user_id,
            name: input.name,
            type: input.type,
            balance: input.balance,
            credit_limit: input.credit_limit ?? null,
          })
          .returning();
        return inserted;
      },
      updateAccountBalance: async (id, delta) => {
        await this.ensureInitialized();
        const [updated] = await this.db
          .update(financialAccountsTable)
          .set({
            balance: sql`ROUND((${financialAccountsTable.balance} + ${delta})::numeric, 2)::double precision`,
          })
          .where(eq(financialAccountsTable.id, id))
          .returning();
        return updated ?? null;
      },
      deleteAccount: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(financialAccountsTable)
          .where(eq(financialAccountsTable.id, id))
          .returning({ id: financialAccountsTable.id });
        return deleted.length > 0;
      },
      findTransactionsByUserId: async (userId) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(transactionsTable)
          .where(eq(transactionsTable.user_id, userId))
          .orderBy(desc(transactionsTable.date), transactionsTable.id);
        return rows.map((r) => ({
          ...r,
          type: r.type === "income" ? "income" : "expense",
        }));
      },
      findTransactionById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(transactionsTable)
          .where(eq(transactionsTable.id, id))
          .limit(1);
        if (!rows[0]) return null;
        return {
          ...rows[0],
          type: rows[0].type === "income" ? "income" : "expense",
        };
      },
      createTransaction: async (input: Omit<TransactionRecord, "id">) => {
        await this.ensureInitialized();
        const [inserted] = await this.db.insert(transactionsTable).values(input).returning();
        return {
          ...inserted,
          type: inserted.type === "income" ? "income" : "expense",
        };
      },
      deleteTransaction: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(transactionsTable)
          .where(eq(transactionsTable.id, id))
          .returning({ id: transactionsTable.id });
        return deleted.length > 0;
      },
      findInstallmentsByUserId: async (userId) => {
        await this.ensureInitialized();
        return this.db
          .select()
          .from(installmentPlansTable)
          .where(eq(installmentPlansTable.user_id, userId))
          .orderBy(installmentPlansTable.id);
      },
      findInstallmentById: async (id) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(installmentPlansTable)
          .where(eq(installmentPlansTable.id, id))
          .limit(1);
        return rows[0] ?? null;
      },
      createInstallment: async (input: Omit<InstallmentPlanRecord, "id">) => {
        await this.ensureInitialized();
        const [inserted] = await this.db.insert(installmentPlansTable).values(input).returning();
        return inserted;
      },
      updateInstallmentPaid: async (id, paidInstallments) => {
        await this.ensureInitialized();
        const existing = await this.finance.findInstallmentById(id);
        if (!existing) return null;
        const clamped = Math.min(existing.installments_count, Math.max(0, paidInstallments));
        const [updated] = await this.db
          .update(installmentPlansTable)
          .set({ paid_installments: clamped })
          .where(eq(installmentPlansTable.id, id))
          .returning();
        return updated ?? null;
      },
      deleteInstallment: async (id) => {
        await this.ensureInitialized();
        const deleted = await this.db
          .delete(installmentPlansTable)
          .where(eq(installmentPlansTable.id, id))
          .returning({ id: installmentPlansTable.id });
        return deleted.length > 0;
      },
    };

    this.aiUsage = {
      getDailyCount: async (userId, date) => {
        await this.ensureInitialized();
        const rows = await this.db
          .select()
          .from(aiDailyUsageTable)
          .where(and(eq(aiDailyUsageTable.user_id, userId), eq(aiDailyUsageTable.date, date)))
          .limit(1);
        return rows[0]?.count ?? 0;
      },
      incrementDailyCount: async (userId, date) => {
        await this.ensureInitialized();
        const [saved] = await this.db
          .insert(aiDailyUsageTable)
          .values({ user_id: userId, date, count: 1 })
          .onConflictDoUpdate({
            target: [aiDailyUsageTable.user_id, aiDailyUsageTable.date],
            set: { count: sql`${aiDailyUsageTable.count} + 1` },
          })
          .returning({ count: aiDailyUsageTable.count });
        return saved?.count ?? 1;
      },
    };
  }

  async checkHealth(): Promise<{ connected: boolean; tables: string[] }> {
    await this.ensureInitialized();
    const res = await this.pool.query<{ tablename: string }>(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename"
    );
    return {
      connected: true,
      tables: res.rows.map((row) => row.tablename),
    };
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.initializeSchemaAndSeed().catch((err) => {
        this.initPromise = null;
        throw err;
      });
    }
    return this.initPromise;
  }

  private async initializeSchemaAndSeed(): Promise<void> {
    const client = await this.pool.connect();
    try {
      for (const stmt of SCHEMA_STATEMENTS) {
        await client.query(stmt);
      }

      const countRes = await client.query<{ total: string }>(
        "SELECT COUNT(*)::text AS total FROM users"
      );
      const existingUsers = Number(countRes.rows[0]?.total ?? 0);
      if (existingUsers === 0) {
        const seed = createSeedDataset();
        await this.db.transaction(async (tx) => {
          await tx.insert(usersTable).values(
            seed.users.map((u) => ({
              id: u.id,
              username: u.username,
              email: u.email,
              password: u.password,
              role: u.role,
              avatar_url: u.avatar_url,
              status: u.status,
              nutritionist_id: u.nutritionist_id,
              first_name: u.first_name ?? null,
              last_name: u.last_name ?? null,
              plan: u.plan,
              plan_status: u.plan_status,
              plan_expires_at: u.plan_expires_at,
            }))
          );
          await tx.insert(userProfilesTable).values(seed.profiles);
          await tx.insert(tasksTable).values(seed.tasks);
          await tx.insert(focusSessionsTable).values(seed.focusSessions);
          await tx.insert(foodsTable).values(seed.foods);
          await tx.insert(mealEntriesTable).values(seed.meals);

          for (const a of seed.assessments) {
            await tx.insert(assessmentsTable).values({
              id: a.id,
              patient_id: a.patient_id,
              nutritionist_id: a.nutritionist_id,
              measured_at: a.measured_at,
              next_visit: a.next_visit,
              notes: a.notes,
              recommendations: a.recommendations,
            });
            if (a.measurements) {
              await tx.insert(assessmentMeasurementsTable).values(a.measurements);
            }
            if (a.skinfolds) {
              await tx.insert(assessmentSkinfoldsTable).values(a.skinfolds);
            }
            if (a.perimeters) {
              await tx.insert(assessmentPerimetersTable).values(a.perimeters);
            }
            if (a.breadths) {
              await tx.insert(assessmentBreadthsTable).values(a.breadths);
            }
          }
          await tx.insert(assessmentResultsTable).values(seed.assessmentResults);
          await tx.insert(financialAccountsTable).values(seed.accounts);
          await tx.insert(transactionsTable).values(seed.transactions);
          await tx.insert(installmentPlansTable).values(seed.installments);
        });

        const tablesWithSerial = [
          "users",
          "user_profiles",
          "tasks",
          "focus_sessions",
          "foods",
          "meal_entries",
          "assessments",
          "assessment_measurements",
          "assessment_skinfolds",
          "assessment_perimeters",
          "assessment_breadths",
          "assessment_results",
          "financial_accounts",
          "transactions",
          "installment_plans",
          "ai_daily_usage",
        ];
        for (const table of tablesWithSerial) {
          await client.query(
            `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1), true)`
          );
        }
      } else {
        // Idempotent showcase plan & role sync for protected demo accounts
        await client.query(
          `UPDATE users SET role = 'client', plan = 'pro', plan_status = 'active' WHERE lower(email) = 'cliente@kawsay.app' AND (role <> 'client' OR plan = 'free')`
        );
        await client.query(
          `UPDATE users SET plan = 'clinical', plan_status = 'active' WHERE lower(email) IN ('nutri@kawsay.app', 'admin@kawsay.app') AND plan = 'free'`
        );
      }
    } finally {
      client.release();
    }
  }

  private async hydrateAssessments(
    rows: Array<typeof assessmentsTable.$inferSelect>
  ): Promise<AssessmentRecord[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);

    const [measurements, skinfolds, perimeters, breadths] = await Promise.all([
      this.db
        .select()
        .from(assessmentMeasurementsTable)
        .where(inArray(assessmentMeasurementsTable.assessment_id, ids)),
      this.db
        .select()
        .from(assessmentSkinfoldsTable)
        .where(inArray(assessmentSkinfoldsTable.assessment_id, ids)),
      this.db
        .select()
        .from(assessmentPerimetersTable)
        .where(inArray(assessmentPerimetersTable.assessment_id, ids)),
      this.db
        .select()
        .from(assessmentBreadthsTable)
        .where(inArray(assessmentBreadthsTable.assessment_id, ids)),
    ]);

    const measMap = new Map<number, AssessmentMeasurementRecord>(
      measurements.map((m) => [m.assessment_id, m])
    );
    const skinMap = new Map<number, AssessmentSkinfoldRecord>(
      skinfolds.map((s) => [s.assessment_id, s])
    );
    const periMap = new Map<number, AssessmentPerimeterRecord>(
      perimeters.map((p) => [p.assessment_id, p])
    );
    const breadthMap = new Map<number, AssessmentBreadthRecord>(
      breadths.map((b) => [b.assessment_id, b])
    );

    return rows.map((row) => ({
      id: row.id,
      patient_id: row.patient_id,
      nutritionist_id: row.nutritionist_id ?? null,
      measured_at: row.measured_at,
      next_visit: row.next_visit ?? null,
      notes: row.notes ?? null,
      recommendations: row.recommendations ?? null,
      measurements: measMap.get(row.id) ?? null,
      skinfolds: skinMap.get(row.id) ?? null,
      perimeters: periMap.get(row.id) ?? null,
      breadths: breadthMap.get(row.id) ?? null,
    }));
  }
}
