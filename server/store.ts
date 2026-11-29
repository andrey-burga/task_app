import { type AssessmentCalculationOutput } from "./calculations.js";
import { PostgresAppRepository } from "./db/postgresRepository.js";
import { createSeedDataset } from "./seedData.js";

export type UserRole = "client" | "nutritionist" | "admin";
export type UserStatus = "active" | "inactive" | "suspended";
export type UserPlan = "free" | "pro" | "clinical";
export type UserPlanStatus = "active" | "trialing" | "expired";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack" | string;

export interface UserRecord {
  id: number;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  avatar_url: string | null;
  status: UserStatus;
  nutritionist_id: number | null;
  first_name?: string;
  last_name?: string;
  plan: UserPlan;
  plan_status: UserPlanStatus;
  plan_expires_at: string | null;
}

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  status: UserStatus;
  plan: UserPlan;
  plan_status: UserPlanStatus;
  plan_expires_at: string | null;
}

export interface UserProfileRecord {
  id: number;
  user_id: number;
  age: number;
  weight: number;
  height: number;
  sex: string;
  activity_level: string;
  goal: string;
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
}

export type TaskPriority = "alta" | "media" | "baja";
export type TaskCategory = "trabajo" | "salud" | "finanzas" | "personal";

export interface TaskRecord {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
  user_id: number;
  priority: TaskPriority;
  category: TaskCategory;
  due_date: string | null;
  focus_sessions: number;
  focus_minutes: number;
}

export interface FocusSessionRecord {
  id: number;
  user_id: number;
  task_id: number | null;
  minutes: number;
  completed_at: string;
  date: string;
}

export interface FoodRecord {
  id: number;
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
}

export interface MealEntryRecord {
  id: number;
  user_id: number;
  food_id: number;
  meal_type: MealType;
  grams: number;
  date: string; // YYYY-MM-DD
  created_at: string;
}

export interface AssessmentMeasurementRecord {
  id: number;
  assessment_id: number;
  weight: number;
  height: number;
  heart_rate: number | null;
  systolic_pressure: number | null;
  diastolic_pressure: number | null;
}

export interface AssessmentSkinfoldRecord {
  id: number;
  assessment_id: number;
  triceps: number | null;
  biceps: number | null;
  subscapular: number | null;
  suprailiac: number | null;
  abdominal: number | null;
  thigh: number | null;
  calf: number | null;
  chest: number | null;
  iliac_crest: number | null;
  axilla: number | null;
}

export interface AssessmentPerimeterRecord {
  id: number;
  assessment_id: number;
  waist: number | null;
  neck: number | null;
  arm_flexed: number | null;
  calf: number | null;
  shoulder: number | null;
  chest: number | null;
  abdomen: number | null;
  hip: number | null;
  arm_relaxed: number | null;
  forearm: number | null;
  thigh: number | null;
}

export interface AssessmentBreadthRecord {
  id: number;
  assessment_id: number;
  humerus: number | null;
  femur: number | null;
  biacromial: number | null;
  wrist: number | null;
  biiliocristal: number | null;
  ankle: number | null;
}

export interface AssessmentRecord {
  id: number;
  patient_id: number;
  nutritionist_id: number | null;
  measured_at: string;
  next_visit: string | null;
  notes: string | null;
  recommendations: string | null;
  measurements: AssessmentMeasurementRecord | null;
  skinfolds: AssessmentSkinfoldRecord | null;
  perimeters: AssessmentPerimeterRecord | null;
  breadths: AssessmentBreadthRecord | null;
}

export type AssessmentResultRecord = AssessmentCalculationOutput;

export interface FinancialAccountRecord {
  id: number;
  user_id: number;
  name: string;
  type: string;
  balance: number;
  credit_limit?: number | null;
}

export interface TransactionRecord {
  id: number;
  user_id: number;
  account_id: number;
  amount: number;
  type: "income" | "expense";
  category: string;
  description: string;
  is_fixed: boolean;
  date: string;
}

export interface InstallmentPlanRecord {
  id: number;
  user_id: number;
  account_id: number | null;
  description: string;
  total_amount: number;
  installments_count: number;
  paid_installments: number;
  interest_rate: number;
  start_date: string;
}

export interface CreateUserInput {
  username: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatar_url?: string | null;
  status?: UserStatus;
  nutritionist_id?: number | null;
  first_name?: string;
  last_name?: string;
  plan?: UserPlan;
  plan_status?: UserPlanStatus;
  plan_expires_at?: string | null;
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
  passwordHash?: string;
  avatar_url?: string | null;
  role?: UserRole;
  status?: UserStatus;
  nutritionist_id?: number | null;
  plan?: UserPlan;
  plan_status?: UserPlanStatus;
  plan_expires_at?: string | null;
}

export interface UpsertProfileInput {
  user_id: number;
  age: number;
  weight: number;
  height: number;
  sex: string;
  activity_level: string;
  goal: string;
  calories_goal: number;
  protein_goal: number;
  carbs_goal: number;
  fats_goal: number;
}

export interface CreateAssessmentInput {
  patient_id: number;
  nutritionist_id: number | null;
  measured_at: string;
  next_visit: string | null;
  notes: string | null;
  recommendations: string | null;
  measurements: Omit<AssessmentMeasurementRecord, "id" | "assessment_id">;
  skinfolds: Omit<AssessmentSkinfoldRecord, "id" | "assessment_id"> | null;
  perimeters: Omit<AssessmentPerimeterRecord, "id" | "assessment_id"> | null;
  breadths: Omit<AssessmentBreadthRecord, "id" | "assessment_id"> | null;
}

export interface IUserRepository {
  findAll(): Promise<UserRecord[]>;
  findById(id: number): Promise<UserRecord | null>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findByUsername(username: string): Promise<UserRecord | null>;
  findByIdentifier(identifier: string): Promise<UserRecord | null>;
  findByNutritionistId(nutritionistId: number): Promise<UserRecord[]>;
  create(input: CreateUserInput): Promise<UserRecord>;
  update(id: number, patch: UpdateUserInput): Promise<UserRecord | null>;
}

export interface IProfileRepository {
  findAll(): Promise<UserProfileRecord[]>;
  findByUserId(userId: number): Promise<UserProfileRecord | null>;
  upsert(input: UpsertProfileInput): Promise<UserProfileRecord>;
}

export interface ITaskRepository {
  findByUserId(userId: number): Promise<TaskRecord[]>;
  findById(id: number): Promise<TaskRecord | null>;
  create(input: Omit<TaskRecord, "id">): Promise<TaskRecord>;
  update(
    id: number,
    patch: Partial<
      Pick<
        TaskRecord,
        | "title"
        | "description"
        | "completed"
        | "completed_at"
        | "priority"
        | "category"
        | "due_date"
        | "focus_sessions"
        | "focus_minutes"
      >
    >
  ): Promise<TaskRecord | null>;
  delete(id: number): Promise<boolean>;
  findFocusSessionsByUserId(userId: number): Promise<FocusSessionRecord[]>;
  recordFocusSession(input: Omit<FocusSessionRecord, "id">): Promise<FocusSessionRecord>;
}

export interface IFoodRepository {
  findAll(): Promise<FoodRecord[]>;
  findById(id: number): Promise<FoodRecord | null>;
  search(normalizedQuery: string, limit?: number): Promise<FoodRecord[]>;
  create(input: Omit<FoodRecord, "id">): Promise<FoodRecord>;
  update(id: number, patch: Partial<Omit<FoodRecord, "id">>): Promise<FoodRecord | null>;
  delete(id: number): Promise<boolean>;
}

export interface IMealRepository {
  findAllByUserId(userId: number): Promise<MealEntryRecord[]>;
  findByUserAndDate(userId: number, date: string): Promise<MealEntryRecord[]>;
  findById(id: number): Promise<MealEntryRecord | null>;
  create(input: Omit<MealEntryRecord, "id">): Promise<MealEntryRecord>;
  updateGrams(id: number, grams: number): Promise<MealEntryRecord | null>;
  delete(id: number): Promise<boolean>;
}

export interface IAssessmentRepository {
  findByPatientId(patientId: number): Promise<AssessmentRecord[]>;
  findById(id: number): Promise<AssessmentRecord | null>;
  create(input: CreateAssessmentInput): Promise<AssessmentRecord>;
  saveResult(result: AssessmentResultRecord): Promise<AssessmentResultRecord>;
  findResultsByAssessmentIds(ids: number[]): Promise<AssessmentResultRecord[]>;
}

export interface IFinanceRepository {
  findAccountsByUserId(userId: number): Promise<FinancialAccountRecord[]>;
  findAccountById(id: number): Promise<FinancialAccountRecord | null>;
  createAccount(input: Omit<FinancialAccountRecord, "id">): Promise<FinancialAccountRecord>;
  updateAccountBalance(id: number, delta: number): Promise<FinancialAccountRecord | null>;
  deleteAccount(id: number): Promise<boolean>;
  findTransactionsByUserId(userId: number): Promise<TransactionRecord[]>;
  findTransactionById(id: number): Promise<TransactionRecord | null>;
  createTransaction(input: Omit<TransactionRecord, "id">): Promise<TransactionRecord>;
  deleteTransaction(id: number): Promise<boolean>;
  findInstallmentsByUserId(userId: number): Promise<InstallmentPlanRecord[]>;
  findInstallmentById(id: number): Promise<InstallmentPlanRecord | null>;
  createInstallment(input: Omit<InstallmentPlanRecord, "id">): Promise<InstallmentPlanRecord>;
  updateInstallmentPaid(id: number, paidInstallments: number): Promise<InstallmentPlanRecord | null>;
  deleteInstallment(id: number): Promise<boolean>;
}

export interface IAiUsageRepository {
  getDailyCount(userId: number, date: string): Promise<number>;
  incrementDailyCount(userId: number, date: string): Promise<number>;
}

export interface IAppRepository {
  users: IUserRepository;
  profiles: IProfileRepository;
  tasks: ITaskRepository;
  foods: IFoodRepository;
  meals: IMealRepository;
  assessments: IAssessmentRepository;
  finance: IFinanceRepository;
  aiUsage: IAiUsageRepository;
}

export function sanitizeUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar_url: user.avatar_url,
    status: user.status,
    plan: user.plan,
    plan_status: user.plan_status,
    plan_expires_at: user.plan_expires_at,
  };
}

function normalizeSearchStr(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

class InMemoryAppRepository implements IAppRepository {
  private userMap = new Map<number, UserRecord>();
  private profileMap = new Map<number, UserProfileRecord>(); // keyed by user_id
  private taskMap = new Map<number, TaskRecord>();
  private foodMap = new Map<number, FoodRecord>();
  private mealMap = new Map<number, MealEntryRecord>();
  private assessmentMap = new Map<number, AssessmentRecord>();
  private resultMap = new Map<number, AssessmentResultRecord>(); // keyed by assessment_id
  private accountMap = new Map<number, FinancialAccountRecord>();
  private transactionMap = new Map<number, TransactionRecord>();
  private installmentMap = new Map<number, InstallmentPlanRecord>();
  private focusSessionMap = new Map<number, FocusSessionRecord>();
  private aiDailyUsageMap = new Map<string, number>();

  private counters = {
    userId: 1,
    profileId: 1,
    taskId: 1,
    foodId: 1,
    mealId: 1,
    assessmentId: 1,
    accountId: 1,
    transactionId: 1,
    installmentId: 1,
    focusSessionId: 1,
  };

  readonly users: IUserRepository;
  readonly profiles: IProfileRepository;
  readonly tasks: ITaskRepository;
  readonly foods: IFoodRepository;
  readonly meals: IMealRepository;
  readonly assessments: IAssessmentRepository;
  readonly finance: IFinanceRepository;
  readonly aiUsage: IAiUsageRepository;

  constructor() {
    this.seedInitialData();

    this.users = {
      findAll: async () => Array.from(this.userMap.values()).map(clone),
      findById: async (id) => {
        const u = this.userMap.get(id);
        return u ? clone(u) : null;
      },
      findByEmail: async (email) => {
        const target = email.trim().toLowerCase();
        for (const u of this.userMap.values()) {
          if (u.email.toLowerCase() === target) return clone(u);
        }
        return null;
      },
      findByUsername: async (username) => {
        const target = username.trim().toLowerCase();
        for (const u of this.userMap.values()) {
          if (u.username.toLowerCase() === target) return clone(u);
        }
        return null;
      },
      findByIdentifier: async (identifier) => {
        const target = identifier.trim().toLowerCase();
        for (const u of this.userMap.values()) {
          if (u.email.toLowerCase() === target || u.username.toLowerCase() === target) {
            return clone(u);
          }
        }
        return null;
      },
      findByNutritionistId: async (nutritionistId) =>
        Array.from(this.userMap.values())
          .filter((u) => u.nutritionist_id === nutritionistId)
          .map(clone),
      create: async (input) => {
        const record: UserRecord = {
          id: this.counters.userId++,
          username: input.username,
          email: input.email,
          password: input.passwordHash,
          role: input.role,
          avatar_url: input.avatar_url ?? null,
          status: input.status ?? "active",
          nutritionist_id: input.nutritionist_id ?? null,
          first_name: input.first_name,
          last_name: input.last_name,
          plan: input.plan ?? "free",
          plan_status: input.plan_status ?? "active",
          plan_expires_at: input.plan_expires_at ?? null,
        };
        this.userMap.set(record.id, record);
        return clone(record);
      },
      update: async (id, patch) => {
        const existing = this.userMap.get(id);
        if (!existing) return null;
        const { passwordHash, ...rest } = patch;
        const updated: UserRecord = {
          ...existing,
          ...rest,
          password: passwordHash ?? existing.password,
        };
        this.userMap.set(id, updated);
        return clone(updated);
      },
    };

    this.profiles = {
      findAll: async () => Array.from(this.profileMap.values()).map(clone),
      findByUserId: async (userId) => {
        const p = this.profileMap.get(userId);
        return p ? clone(p) : null;
      },
      upsert: async (input) => {
        const existing = this.profileMap.get(input.user_id);
        const record: UserProfileRecord = {
          id: existing ? existing.id : this.counters.profileId++,
          ...input,
        };
        this.profileMap.set(input.user_id, record);
        return clone(record);
      },
    };

    this.tasks = {
      findByUserId: async (userId) =>
        Array.from(this.taskMap.values())
          .filter((t) => t.user_id === userId)
          .sort((a, b) => (a.created_at > b.created_at ? -1 : 1))
          .map(clone),
      findById: async (id) => {
        const t = this.taskMap.get(id);
        return t ? clone(t) : null;
      },
      create: async (input) => {
        const record: TaskRecord = { id: this.counters.taskId++, ...input };
        this.taskMap.set(record.id, record);
        return clone(record);
      },
      update: async (id, patch) => {
        const existing = this.taskMap.get(id);
        if (!existing) return null;
        const updated: TaskRecord = { ...existing, ...patch };
        this.taskMap.set(id, updated);
        return clone(updated);
      },
      delete: async (id) => this.taskMap.delete(id),
      findFocusSessionsByUserId: async (userId) =>
        Array.from(this.focusSessionMap.values())
          .filter((s) => s.user_id === userId)
          .sort((a, b) => (a.completed_at > b.completed_at ? -1 : 1))
          .map(clone),
      recordFocusSession: async (input) => {
        const session: FocusSessionRecord = {
          id: this.counters.focusSessionId++,
          ...input,
        };
        this.focusSessionMap.set(session.id, session);
        if (input.task_id !== null) {
          const existingTask = this.taskMap.get(input.task_id);
          if (existingTask && existingTask.user_id === input.user_id) {
            this.taskMap.set(existingTask.id, {
              ...existingTask,
              focus_sessions: existingTask.focus_sessions + 1,
              focus_minutes: existingTask.focus_minutes + input.minutes,
            });
          }
        }
        return clone(session);
      },
    };

    this.foods = {
      findAll: async () => Array.from(this.foodMap.values()).map(clone),
      findById: async (id) => {
        const f = this.foodMap.get(id);
        return f ? clone(f) : null;
      },
      search: async (normalizedQuery, limit = 10) => {
        const all = Array.from(this.foodMap.values());
        if (!normalizedQuery) return all.slice(0, limit).map(clone);
        return all
          .filter((f) => normalizeSearchStr(f.name).includes(normalizedQuery))
          .map(clone);
      },
      create: async (input) => {
        const record: FoodRecord = { id: this.counters.foodId++, ...input };
        this.foodMap.set(record.id, record);
        return clone(record);
      },
      update: async (id, patch) => {
        const existing = this.foodMap.get(id);
        if (!existing) return null;
        const updated: FoodRecord = { ...existing, ...patch };
        this.foodMap.set(id, updated);
        return clone(updated);
      },
      delete: async (id) => this.foodMap.delete(id),
    };

    this.meals = {
      findAllByUserId: async (userId) =>
        Array.from(this.mealMap.values())
          .filter((m) => m.user_id === userId)
          .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : a.id - b.id))
          .map(clone),
      findByUserAndDate: async (userId, date) =>
        Array.from(this.mealMap.values())
          .filter((m) => m.user_id === userId && m.date === date)
          .map(clone),
      findById: async (id) => {
        const m = this.mealMap.get(id);
        return m ? clone(m) : null;
      },
      create: async (input) => {
        const record: MealEntryRecord = { id: this.counters.mealId++, ...input };
        this.mealMap.set(record.id, record);
        return clone(record);
      },
      updateGrams: async (id, grams) => {
        const existing = this.mealMap.get(id);
        if (!existing) return null;
        const updated: MealEntryRecord = { ...existing, grams };
        this.mealMap.set(id, updated);
        return clone(updated);
      },
      delete: async (id) => this.mealMap.delete(id),
    };

    this.assessments = {
      findByPatientId: async (patientId) =>
        Array.from(this.assessmentMap.values())
          .filter((a) => a.patient_id === patientId)
          .sort((a, b) => (a.measured_at > b.measured_at ? -1 : 1))
          .map(clone),
      findById: async (id) => {
        const a = this.assessmentMap.get(id);
        return a ? clone(a) : null;
      },
      create: async (input) => {
        const assessmentId = this.counters.assessmentId++;
        const record: AssessmentRecord = {
          id: assessmentId,
          patient_id: input.patient_id,
          nutritionist_id: input.nutritionist_id,
          measured_at: input.measured_at,
          next_visit: input.next_visit,
          notes: input.notes,
          recommendations: input.recommendations,
          measurements: {
            id: assessmentId,
            assessment_id: assessmentId,
            ...input.measurements,
          },
          skinfolds: input.skinfolds
            ? { id: assessmentId, assessment_id: assessmentId, ...input.skinfolds }
            : null,
          perimeters: input.perimeters
            ? { id: assessmentId, assessment_id: assessmentId, ...input.perimeters }
            : null,
          breadths: input.breadths
            ? { id: assessmentId, assessment_id: assessmentId, ...input.breadths }
            : null,
        };
        this.assessmentMap.set(assessmentId, record);
        return clone(record);
      },
      saveResult: async (result) => {
        const stored = clone(result);
        this.resultMap.set(stored.assessment_id, stored);
        return clone(stored);
      },
      findResultsByAssessmentIds: async (ids) => {
        const idSet = new Set(ids);
        return Array.from(this.resultMap.values())
          .filter((r) => idSet.has(r.assessment_id))
          .map(clone);
      },
    };

    this.finance = {
      findAccountsByUserId: async (userId) =>
        Array.from(this.accountMap.values())
          .filter((a) => a.user_id === userId)
          .map(clone),
      findAccountById: async (id) => {
        const a = this.accountMap.get(id);
        return a ? clone(a) : null;
      },
      createAccount: async (input) => {
        const record: FinancialAccountRecord = { id: this.counters.accountId++, ...input };
        this.accountMap.set(record.id, record);
        return clone(record);
      },
      updateAccountBalance: async (id, delta) => {
        const existing = this.accountMap.get(id);
        if (!existing) return null;
        const updated: FinancialAccountRecord = {
          ...existing,
          balance: Number((existing.balance + delta).toFixed(2)),
        };
        this.accountMap.set(id, updated);
        return clone(updated);
      },
      deleteAccount: async (id) => this.accountMap.delete(id),
      findTransactionsByUserId: async (userId) =>
        Array.from(this.transactionMap.values())
          .filter((t) => t.user_id === userId)
          .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : b.id - a.id))
          .map(clone),
      findTransactionById: async (id) => {
        const t = this.transactionMap.get(id);
        return t ? clone(t) : null;
      },
      createTransaction: async (input) => {
        const record: TransactionRecord = { id: this.counters.transactionId++, ...input };
        this.transactionMap.set(record.id, record);
        return clone(record);
      },
      deleteTransaction: async (id) => this.transactionMap.delete(id),
      findInstallmentsByUserId: async (userId) =>
        Array.from(this.installmentMap.values())
          .filter((p) => p.user_id === userId)
          .map(clone),
      findInstallmentById: async (id) => {
        const p = this.installmentMap.get(id);
        return p ? clone(p) : null;
      },
      createInstallment: async (input) => {
        const record: InstallmentPlanRecord = { id: this.counters.installmentId++, ...input };
        this.installmentMap.set(record.id, record);
        return clone(record);
      },
      updateInstallmentPaid: async (id, paidInstallments) => {
        const existing = this.installmentMap.get(id);
        if (!existing) return null;
        const updated: InstallmentPlanRecord = {
          ...existing,
          paid_installments: Math.min(existing.installments_count, Math.max(0, paidInstallments)),
        };
        this.installmentMap.set(id, updated);
        return clone(updated);
      },
      deleteInstallment: async (id) => this.installmentMap.delete(id),
    };

    this.aiUsage = {
      getDailyCount: async (userId, date) => this.aiDailyUsageMap.get(`${userId}:${date}`) ?? 0,
      incrementDailyCount: async (userId, date) => {
        const key = `${userId}:${date}`;
        const next = (this.aiDailyUsageMap.get(key) ?? 0) + 1;
        this.aiDailyUsageMap.set(key, next);
        return next;
      },
    };
  }

  private seedInitialData(): void {
    const seed = createSeedDataset();

    for (const u of seed.users) this.userMap.set(u.id, u);
    this.counters.userId = seed.users.length + 1;

    for (const p of seed.profiles) this.profileMap.set(p.user_id, p);
    this.counters.profileId = seed.profiles.length + 1;

    for (const t of seed.tasks) this.taskMap.set(t.id, t);
    this.counters.taskId = seed.tasks.length + 1;

    for (const fs of seed.focusSessions) this.focusSessionMap.set(fs.id, fs);
    this.counters.focusSessionId = seed.focusSessions.length + 1;

    for (const f of seed.foods) this.foodMap.set(f.id, f);
    this.counters.foodId = seed.foods.length + 1;

    for (const m of seed.meals) this.mealMap.set(m.id, m);
    this.counters.mealId = seed.meals.length + 1;

    for (const a of seed.assessments) this.assessmentMap.set(a.id, a);
    for (const r of seed.assessmentResults) this.resultMap.set(r.assessment_id, r);
    this.counters.assessmentId = seed.assessments.length + 1;

    for (const acc of seed.accounts) this.accountMap.set(acc.id, acc);
    this.counters.accountId = seed.accounts.length + 1;

    for (const tx of seed.transactions) this.transactionMap.set(tx.id, tx);
    this.counters.transactionId = seed.transactions.length + 1;

    for (const plan of seed.installments) this.installmentMap.set(plan.id, plan);
    this.counters.installmentId = seed.installments.length + 1;
  }
}

export function createAppStore(): { store: IAppRepository; mode: "postgres" | "memory" } {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    console.log("[Kawsay Store] DATABASE_URL detectada -> usando PostgresAppRepository (Drizzle ORM)");
    return { store: new PostgresAppRepository(databaseUrl), mode: "postgres" };
  }
  console.log("[Kawsay Store] DATABASE_URL no configurada -> usando InMemoryAppRepository (modo preview)");
  return { store: new InMemoryAppRepository(), mode: "memory" };
}

const { store, mode } = createAppStore();
export const appStore: IAppRepository = store;
export const appStoreMode = mode;

export async function getStoreHealth(): Promise<{
  database_mode: "postgres" | "memory";
  database_connected: boolean;
  tables_count: number;
  error?: string;
}> {
  if (store instanceof PostgresAppRepository) {
    try {
      const health = await store.checkHealth();
      return {
        database_mode: "postgres",
        database_connected: health.connected,
        tables_count: health.tables.length,
      };
    } catch (err) {
      return {
        database_mode: "postgres",
        database_connected: false,
        tables_count: 0,
        error: err instanceof Error ? err.message : "Database health check failed",
      };
    }
  }
  return {
    database_mode: "memory",
    database_connected: true,
    tables_count: 16,
  };
}


