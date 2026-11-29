import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import express, { type NextFunction, type Request, type RequestHandler, type Response } from "express";
import jwt from "jsonwebtoken";
import {
  buildDynamicReport,
  calculateAssessmentResult,
  calculateSomatotypeHeathCarter,
  generateAssessmentPdfBuffer,
  generateCrossPillarInsights,
  generateNutritionGoals,
  isMaleSex,
  normalizeHeightCm,
  type BreadthInputs,
  type PerimeterInputs,
  type SkinfoldInputs,
} from "./server/calculations.js";
import {
  appStore,
  getStoreHealth,
  sanitizeUser,
  type AssessmentRecord,
  type MealEntryRecord,
  type TaskCategory,
  type TaskPriority,
  type UserPlan,
  type UserPlanStatus,
  type UserRecord,
  type UserRole,
  type UserStatus,
} from "./server/store.js";
import {
  AiCopilotUpstreamError,
  generateDailyFocusPlan,
  suggestMealsForRemainingMacros,
  type MealSlot,
} from "./server/aiCopilot.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SECRET_KEY = process.env.SECRET_KEY?.trim() || crypto.randomBytes(32).toString("hex");
const ACCESS_EXPIRES_IN = `${Number(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || 60)}m`;
const REFRESH_EXPIRES_IN = `${Number(process.env.REFRESH_TOKEN_EXPIRE_DAYS || 7)}d`;

const ALLOWED_ORIGINS = new Set(
  (process.env.CORS_ORIGINS || `http://localhost:${PORT},http://127.0.0.1:${PORT}`)
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean)
);

const VALID_MEAL_TYPES = new Set(["breakfast", "lunch", "dinner", "snack"]);
const VALID_TASK_PRIORITIES = new Set<TaskPriority>(["alta", "media", "baja"]);
const VALID_TASK_CATEGORIES = new Set<TaskCategory>(["trabajo", "salud", "finanzas", "personal"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AuthRequest extends Request {
  currentUser?: UserRecord;
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function asyncHandler(
  fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<unknown> | unknown
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as AuthRequest, res, next)).catch(next);
  };
}

function parsePositiveInt(raw: unknown, fieldName = "ID"): number {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new HttpError(400, `${fieldName} inválido.`);
  }
  return num;
}

function parseFinitePositive(raw: unknown, fieldName: string): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) {
    throw new HttpError(400, `${fieldName} debe ser un número positivo.`);
  }
  return num;
}

function parseOptionalNonNegativeSection<T extends string>(
  raw: unknown,
  allowedKeys: readonly T[]
): Record<T, number | null> | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as Record<string, unknown>;
  const out = {} as Record<T, number | null>;
  let hasAny = false;

  for (const key of allowedKeys) {
    const val = src[key];
    if (val === undefined || val === null || val === "") {
      out[key] = null;
      continue;
    }
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) {
      throw new HttpError(400, `El campo '${key}' debe ser un número mayor o igual a cero.`);
    }
    out[key] = num;
    hasAny = true;
  }

  return hasAny ? out : null;
}

function normalizeStr(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function isValidIsoDateOnly(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function createAccessToken(userId: number): string {
  return jwt.sign({ sub: String(userId), type: "access" }, SECRET_KEY, {
    expiresIn: ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

function createRefreshToken(userId: number): string {
  return jwt.sign({ sub: String(userId), type: "refresh" }, SECRET_KEY, {
    expiresIn: REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

async function extractBearerUser(req: Request): Promise<UserRecord | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, SECRET_KEY) as { sub?: string; type?: string };
    if (decoded.type !== "access" || !decoded.sub) return null;
    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0) return null;
    const user = await appStore.users.findById(userId);
    if (!user || user.status !== "active") return null;
    return user;
  } catch {
    return null;
  }
}

const requireAuth = asyncHandler(async (req: AuthRequest, res: Response, next: NextFunction) => {
  const user = await extractBearerUser(req);
  if (!user) {
    return res.status(401).json({ detail: "Token inválido o no autenticado" });
  }
  req.currentUser = user;
  return next();
});

const DEMO_USER_EMAILS = new Set([
  "cliente@kawsay.app",
  "nutri@kawsay.app",
  "admin@kawsay.app",
]);

const DEMO_READ_ONLY_MESSAGE =
  "Cuenta en modo demostración (solo lectura). Regístrate gratis para guardar tus propios datos.";

const MUTATING_HTTP_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const preventDemoMutation: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  if (!MUTATING_HTTP_METHODS.has(req.method.toUpperCase())) {
    return next();
  }
  const user = (req as AuthRequest).currentUser;
  if (user && DEMO_USER_EMAILS.has(user.email.toLowerCase())) {
    return res.status(403).json({ detail: DEMO_READ_ONLY_MESSAGE });
  }
  return next();
};

function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthRequest).currentUser;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ detail: "No tienes permisos para realizar esta acción." });
    }
    return next();
  };
}

function getEffectivePlan(user: UserRecord): UserPlan {
  if (user.role === "admin") return "clinical";
  if (user.plan === "free") return "free";
  if (user.plan_status === "expired") return "free";
  if (user.plan_expires_at) {
    const expiresMs = Date.parse(user.plan_expires_at);
    if (Number.isFinite(expiresMs) && expiresMs <= Date.now()) {
      return "free";
    }
  }
  return user.plan;
}

function sendPlanUpgradeError(
  res: Response,
  requiredPlan: "pro" | "clinical",
  feature: string,
  detail: string
) {
  return res.status(402).json({
    detail,
    code: "PLAN_UPGRADE_REQUIRED",
    requiredPlan,
    feature,
  });
}

function canAccessPatientData(currentUser: UserRecord, patient: UserRecord): boolean {
  if (currentUser.id === patient.id) return true;
  if (currentUser.role === "admin") return true;
  if (
    currentUser.role === "nutritionist" &&
    (patient.nutritionist_id === currentUser.id || patient.nutritionist_id === null)
  ) {
    return true;
  }
  return false;
}

// Guard so direct browser page navigations (e.g. GET /tasks or GET /profile) fall through to Vite SPA
function skipBrowserHtmlNavigation(req: Request, _res: Response, next: NextFunction) {
  const accept = req.headers.accept || "";
  if (req.method === "GET" && accept.includes("text/html") && !req.headers.authorization) {
    return next("route");
  }
  return next();
}

async function buildMealsResponseForUser(userId: number, targetDate?: string) {
  const dateStr = targetDate || new Date().toISOString().split("T")[0];
  if (!isValidIsoDateOnly(dateStr)) {
    throw new HttpError(400, "Formato de fecha inválido. Usa YYYY-MM-DD.");
  }

  const [entries, profile, allFoods] = await Promise.all([
    appStore.meals.findByUserAndDate(userId, dateStr),
    appStore.profiles.findByUserId(userId),
    appStore.foods.findAll(),
  ]);
  const foodMap = new Map(allFoods.map((f) => [f.id, f]));

  const dayTotal = { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const meals: Record<
    string,
    {
      total_macros: { calories: number; protein: number; carbs: number; fats: number };
      foods_consumed: Array<{
        id: number;
        food_id: number;
        grams: number;
        created_at: string;
        food_name: string;
        meal_type: string;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
      }>;
    }
  > = {};

  for (const entry of entries) {
    const food = foodMap.get(entry.food_id);
    if (!food) continue;

    const factor = entry.grams / 100;
    const calories = Number((food.calories_per_100g * factor).toFixed(2));
    const protein = Number((food.protein_per_100g * factor).toFixed(2));
    const carbs = Number((food.carbs_per_100g * factor).toFixed(2));
    const fats = Number((food.fats_per_100g * factor).toFixed(2));

    if (!meals[entry.meal_type]) {
      meals[entry.meal_type] = {
        total_macros: { calories: 0, protein: 0, carbs: 0, fats: 0 },
        foods_consumed: [],
      };
    }

    meals[entry.meal_type].total_macros.calories = Number(
      (meals[entry.meal_type].total_macros.calories + calories).toFixed(2)
    );
    meals[entry.meal_type].total_macros.protein = Number(
      (meals[entry.meal_type].total_macros.protein + protein).toFixed(2)
    );
    meals[entry.meal_type].total_macros.carbs = Number(
      (meals[entry.meal_type].total_macros.carbs + carbs).toFixed(2)
    );
    meals[entry.meal_type].total_macros.fats = Number(
      (meals[entry.meal_type].total_macros.fats + fats).toFixed(2)
    );

    dayTotal.calories = Number((dayTotal.calories + calories).toFixed(2));
    dayTotal.protein = Number((dayTotal.protein + protein).toFixed(2));
    dayTotal.carbs = Number((dayTotal.carbs + carbs).toFixed(2));
    dayTotal.fats = Number((dayTotal.fats + fats).toFixed(2));

    meals[entry.meal_type].foods_consumed.push({
      id: entry.id,
      food_id: entry.food_id,
      grams: entry.grams,
      created_at: entry.created_at,
      food_name: food.name,
      meal_type: entry.meal_type,
      calories,
      protein,
      carbs,
      fats,
    });
  }

  return {
    date: dateStr,
    day_total_macros: dayTotal,
    user_goals: profile
      ? {
          calories: profile.calories_goal,
          protein: profile.protein_goal,
          carbs: profile.carbs_goal,
          fats: profile.fats_goal,
        }
      : null,
    meals,
  };
}

async function formatAssessmentFull(a: AssessmentRecord) {
  const [patient, profile] = await Promise.all([
    appStore.users.findById(a.patient_id),
    appStore.profiles.findByUserId(a.patient_id),
  ]);

  const weightKg = a.measurements?.weight ?? 0;
  const heightCm = a.measurements?.height ? normalizeHeightCm(a.measurements.height) : 0;
  const somatotypeDetails =
    a.skinfolds && a.perimeters && a.breadths && weightKg > 0 && heightCm > 0
      ? calculateSomatotypeHeathCarter(
          a.skinfolds as SkinfoldInputs,
          a.perimeters as PerimeterInputs,
          a.breadths as BreadthInputs,
          heightCm,
          weightKg
        )
      : {
          endomorphy: 0,
          mesomorphy: 0,
          ectomorphy: 0,
          somatochart_x: 0,
          somatochart_y: 0,
          classification: "Indeterminado",
        };

  return {
    ...a,
    somatotype_details: somatotypeDetails,
    patient: patient
      ? {
          id: patient.id,
          username: patient.username,
          email: patient.email,
          profile: profile
            ? {
                age: profile.age,
                sex: profile.sex,
                activity_level: profile.activity_level,
                goal: profile.goal,
                calories_goal: profile.calories_goal,
                protein_goal: profile.protein_goal,
                carbs_goal: profile.carbs_goal,
                fats_goal: profile.fats_goal,
              }
            : null,
        }
      : null,
  };
}

async function createDynamicReportForAssessment(a: AssessmentRecord) {
  const [patient, profile] = await Promise.all([
    appStore.users.findById(a.patient_id),
    appStore.profiles.findByUserId(a.patient_id),
  ]);

  return buildDynamicReport({
    assessmentId: a.id,
    measuredAt: a.measured_at,
    nextVisit: a.next_visit,
    notes: a.notes,
    recommendations: a.recommendations,
    patient: {
      id: patient?.id ?? null,
      username: patient?.username ?? "Desconocido",
      email: patient?.email ?? "",
      age: profile?.age ?? 25,
      sex: profile?.sex ?? "M",
      activityLevel: profile?.activity_level ?? "moderate",
      goal: profile?.goal ?? "Mantenimiento",
      targetCalories: profile?.calories_goal ?? null,
    },
    measurements: a.measurements,
    skinfolds: a.skinfolds as SkinfoldInputs | null,
    perimeters: a.perimeters as PerimeterInputs | null,
    breadths: a.breadths as BreadthInputs | null,
  });
}

const SKINFOLD_KEYS = [
  "triceps",
  "biceps",
  "subscapular",
  "suprailiac",
  "abdominal",
  "thigh",
  "calf",
  "chest",
  "iliac_crest",
  "axilla",
] as const;

const PERIMETER_KEYS = [
  "waist",
  "neck",
  "arm_flexed",
  "calf",
  "shoulder",
  "chest",
  "abdomen",
  "hip",
  "arm_relaxed",
  "forearm",
  "thigh",
] as const;

const BREADTH_KEYS = [
  "humerus",
  "femur",
  "biacromial",
  "wrist",
  "biiliocristal",
  "ankle",
] as const;

async function startServer() {
  const app = express();

  // CORS middleware constrained to configured origins
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    return next();
  });

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Healthcheck
  app.get(
    "/health",
    asyncHandler(async (_req, res) => {
      const dbHealth = await getStoreHealth();
      const statusCode = dbHealth.database_connected ? 200 : 503;
      return res.status(statusCode).json({
        status: dbHealth.database_connected ? "ok" : "degraded",
        timestamp: new Date().toISOString(),
        ...dbHealth,
      });
    })
  );

  // ==========================================
  // AUTH ROUTES (/auth)
  // ==========================================
  const authRouter = express.Router();

  authRouter.post(
    "/register",
    asyncHandler(async (req, res) => {
      const { username, email, password, role } = req.body || {};
      const cleanUsername = String(username || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const rawPassword = String(password || "");

      if (!cleanUsername || !cleanEmail || !rawPassword) {
        return res
          .status(400)
          .json({ detail: "Faltan campos obligatorios (username, email, password)." });
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ detail: "El correo electrónico no tiene un formato válido." });
      }
      if (rawPassword.length < 6) {
        return res
          .status(400)
          .json({ detail: "La contraseña debe tener al menos 6 caracteres." });
      }
      if (await appStore.users.findByEmail(cleanEmail)) {
        return res.status(409).json({ detail: "El correo electrónico ya está registrado." });
      }
      if (await appStore.users.findByUsername(cleanUsername)) {
        return res.status(409).json({ detail: "El nombre de usuario ya está en uso." });
      }

      // Prevent unauthenticated privilege escalation on self-registration
      const caller = await extractBearerUser(req);
      if (caller && DEMO_USER_EMAILS.has(caller.email.toLowerCase())) {
        return res.status(403).json({ detail: DEMO_READ_ONLY_MESSAGE });
      }
      if (caller?.role === "nutritionist" && getEffectivePlan(caller) !== "clinical") {
        const assignedPatients = await appStore.users.findByNutritionistId(caller.id);
        if (assignedPatients.length >= 2) {
          return sendPlanUpgradeError(
            res,
            "clinical",
            "nutritionist_patients_limit",
            "Tu plan actual permite gestionar hasta 2 pacientes activos. Activa Kawsay Clínico para añadir pacientes ilimitados."
          );
        }
      }
      let assignedRole: UserRole = "client";
      if (caller?.role === "admin" && (role === "nutritionist" || role === "admin" || role === "client")) {
        assignedRole = role;
      }

      const newUser = await appStore.users.create({
        username: cleanUsername,
        email: cleanEmail,
        passwordHash: bcrypt.hashSync(rawPassword, 10),
        role: assignedRole,
        plan: "free",
        plan_status: "active",
        plan_expires_at: null,
      });

      return res.status(201).json(sanitizeUser(newUser));
    })
  );

  authRouter.post(
    "/login",
    asyncHandler(async (req, res) => {
      const identifier = String(req.body?.username || req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");

      if (!identifier || !password) {
        return res.status(400).json({ detail: "Usuario y contraseña requeridos." });
      }

      const user = await appStore.users.findByIdentifier(identifier);
      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ detail: "Credenciales inválidas" });
      }
      if (user.status !== "active") {
        return res.status(403).json({ detail: "La cuenta se encuentra inactiva o suspendida." });
      }

      return res.json({
        access_token: createAccessToken(user.id),
        refresh_token: createRefreshToken(user.id),
        token_type: "bearer",
      });
    })
  );

  authRouter.post(
    "/refresh",
    asyncHandler(async (req, res) => {
      const { refresh_token } = req.body || {};
      if (!refresh_token) {
        return res.status(401).json({ detail: "Refresh token requerido." });
      }
      try {
        const decoded = jwt.verify(String(refresh_token), SECRET_KEY) as {
          sub?: string;
          type?: string;
        };
        if (decoded.type !== "refresh" || !decoded.sub) {
          return res.status(401).json({ detail: "Token no válido para esta operación" });
        }
        const userId = Number(decoded.sub);
        const user = Number.isInteger(userId) ? await appStore.users.findById(userId) : null;
        if (!user || user.status !== "active") {
          return res.status(401).json({ detail: "Usuario no autorizado o inactivo." });
        }
        return res.json({
          access_token: createAccessToken(user.id),
          token_type: "bearer",
        });
      } catch {
        return res
          .status(401)
          .json({ detail: "Refresh token inválido o expirado. Inicie sesión de nuevo." });
      }
    })
  );

  authRouter.get("/me", requireAuth, (req: AuthRequest, res) => {
    return res.json(sanitizeUser(req.currentUser!));
  });

  authRouter.post(
    "/change-password",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const currentPassword = String(req.body?.current_password || "");
      const newPassword = String(req.body?.new_password || "");

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ detail: "Debes ingresar tu contraseña actual y la nueva." });
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ detail: "La nueva contraseña debe tener al menos 6 caracteres." });
      }
      if (currentPassword === newPassword) {
        return res
          .status(400)
          .json({ detail: "La nueva contraseña debe ser diferente a la actual." });
      }

      const freshUser = await appStore.users.findById(req.currentUser!.id);
      if (!freshUser || !bcrypt.compareSync(currentPassword, freshUser.password)) {
        return res.status(401).json({ detail: "La contraseña actual es incorrecta." });
      }

      await appStore.users.update(freshUser.id, {
        passwordHash: bcrypt.hashSync(newPassword, 10),
      });

      return res.json({ message: "Contraseña actualizada correctamente." });
    })
  );

  app.use("/auth", authRouter);

  // ==========================================
  // USERS ROUTES (/users)
  // ==========================================
  const usersRouter = express.Router();

  usersRouter.get(
    "/",
    skipBrowserHtmlNavigation,
    requireAuth,
    requireRole("admin", "nutritionist"),
    asyncHandler(async (_req, res) => {
      const list = await appStore.users.findAll();
      return res.json(list.map(sanitizeUser));
    })
  );

  usersRouter.post(
    "/",
    requireAuth,
    preventDemoMutation,
    requireRole("admin", "nutritionist"),
    asyncHandler(async (req: AuthRequest, res) => {
      const { username, email, role, password } = req.body || {};
      const cleanUsername = String(username || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();

      if (!cleanUsername || !cleanEmail) {
        return res.status(400).json({ detail: "username y email son obligatorios." });
      }
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ detail: "Correo electrónico inválido." });
      }
      if (await appStore.users.findByEmail(cleanEmail)) {
        return res.status(409).json({ detail: "El correo electrónico ya está registrado." });
      }
      if (await appStore.users.findByUsername(cleanUsername)) {
        return res.status(409).json({ detail: "El nombre de usuario ya está en uso." });
      }

      if (req.currentUser!.role === "nutritionist" && getEffectivePlan(req.currentUser!) !== "clinical") {
        const assignedPatients = await appStore.users.findByNutritionistId(req.currentUser!.id);
        if (assignedPatients.length >= 2) {
          return sendPlanUpgradeError(
            res,
            "clinical",
            "nutritionist_patients_limit",
            "Tu plan actual permite gestionar hasta 2 pacientes activos. Activa Kawsay Clínico para ampliar tu cartera."
          );
        }
      }

      const assignedRole: UserRole =
        req.currentUser!.role === "admin" && (role === "nutritionist" || role === "admin" || role === "client")
          ? role
          : "client";
      const rawPassword = String(password || crypto.randomBytes(12).toString("hex"));

      const newUser = await appStore.users.create({
        username: cleanUsername,
        email: cleanEmail,
        passwordHash: bcrypt.hashSync(rawPassword, 10),
        role: assignedRole,
        plan: "free",
        plan_status: "active",
        plan_expires_at: null,
      });
      return res.status(201).json(sanitizeUser(newUser));
    })
  );

  usersRouter.get(
    "/:user_id",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const user = await appStore.users.findById(userId);
      if (!user) return res.status(404).json({ detail: "Usuario no encontrado" });
      if (!canAccessPatientData(req.currentUser!, user)) {
        return res.status(403).json({ detail: "No tienes acceso a este usuario." });
      }
      return res.json(sanitizeUser(user));
    })
  );

  usersRouter.patch(
    "/:user_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const user = await appStore.users.findById(userId);
      if (!user) return res.status(404).json({ detail: "Usuario no encontrado" });

      if (req.currentUser!.id !== userId && req.currentUser!.role !== "admin") {
        return res.status(403).json({ detail: "No tienes permiso para modificar este usuario." });
      }

      const { username, email, avatar_url, role, plan, plan_status, plan_expires_at } = req.body || {};
      const patch: Partial<UserRecord> = {};

      if (username !== undefined && username !== null) {
        const cleanUsername = String(username).trim();
        if (!cleanUsername) {
          return res.status(400).json({ detail: "El nombre de usuario no puede estar vacío." });
        }
        const dup = await appStore.users.findByUsername(cleanUsername);
        if (dup && dup.id !== userId) {
          return res.status(409).json({ detail: "El nombre de usuario ya está en uso." });
        }
        patch.username = cleanUsername;
      }

      if (email !== undefined && email !== null) {
        const cleanEmail = String(email).trim().toLowerCase();
        if (!EMAIL_REGEX.test(cleanEmail)) {
          return res.status(400).json({ detail: "El correo electrónico no es válido." });
        }
        const dup = await appStore.users.findByEmail(cleanEmail);
        if (dup && dup.id !== userId) {
          return res.status(409).json({ detail: "El correo electrónico ya está en uso." });
        }
        patch.email = cleanEmail;
      }

      if (avatar_url !== undefined) {
        patch.avatar_url = avatar_url === null ? null : String(avatar_url);
      }

      if (role !== undefined && role !== null) {
        if (req.currentUser!.role !== "admin") {
          return res.status(403).json({ detail: "Solo un administrador puede cambiar roles." });
        }
        if (!["client", "nutritionist", "admin"].includes(String(role))) {
          return res.status(400).json({ detail: "Rol inválido." });
        }
        patch.role = role as UserRole;
      }

      if (plan !== undefined || plan_status !== undefined || plan_expires_at !== undefined) {
        if (req.currentUser!.role !== "admin") {
          return res
            .status(403)
            .json({ detail: "Solo un administrador puede modificar la suscripción." });
        }
        if (plan !== undefined) {
          if (!["free", "pro", "clinical"].includes(String(plan))) {
            return res.status(400).json({ detail: "Plan inválido (free, pro, clinical)." });
          }
          patch.plan = plan as UserPlan;
        }
        if (plan_status !== undefined) {
          if (!["active", "trialing", "expired"].includes(String(plan_status))) {
            return res.status(400).json({ detail: "Estado de plan inválido." });
          }
          patch.plan_status = plan_status as UserPlanStatus;
        }
        if (plan_expires_at !== undefined) {
          patch.plan_expires_at = plan_expires_at === null ? null : String(plan_expires_at);
        }
      }

      const updated = await appStore.users.update(userId, patch);
      return res.json(sanitizeUser(updated!));
    })
  );

  usersRouter.patch(
    "/:user_id/status",
    requireAuth,
    preventDemoMutation,
    requireRole("admin"),
    asyncHandler(async (req, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const user = await appStore.users.findById(userId);
      if (!user) return res.status(404).json({ detail: "Usuario no encontrado" });

      const { status } = req.body || {};
      if (!["active", "inactive", "suspended"].includes(String(status))) {
        return res.status(400).json({ detail: "Estado inválido" });
      }
      const updated = await appStore.users.update(userId, { status: status as UserStatus });
      return res.json({
        message: "Estado actualizado correctamente",
        user: sanitizeUser(updated!),
      });
    })
  );

  usersRouter.patch(
    "/:user_id/subscription",
    requireAuth,
    preventDemoMutation,
    requireRole("admin"),
    asyncHandler(async (req, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const user = await appStore.users.findById(userId);
      if (!user) return res.status(404).json({ detail: "Usuario no encontrado" });

      const { plan, plan_status, plan_expires_at } = req.body || {};
      const patch: Partial<UserRecord> = {};

      if (plan !== undefined) {
        if (!["free", "pro", "clinical"].includes(String(plan))) {
          return res.status(400).json({ detail: "Plan inválido (free, pro, clinical)." });
        }
        patch.plan = plan as UserPlan;
      }
      if (plan_status !== undefined) {
        if (!["active", "trialing", "expired"].includes(String(plan_status))) {
          return res.status(400).json({ detail: "Estado de plan inválido." });
        }
        patch.plan_status = plan_status as UserPlanStatus;
      }
      if (plan_expires_at !== undefined) {
        patch.plan_expires_at = plan_expires_at === null ? null : String(plan_expires_at);
      }

      const updated = await appStore.users.update(userId, patch);
      return res.json({
        message: "Suscripción actualizada correctamente",
        user: sanitizeUser(updated!),
      });
    })
  );

  app.use("/users", usersRouter);

  // ==========================================
  // PROFILE ROUTES (/profile)
  // ==========================================
  const profileRouter = express.Router();

  profileRouter.get(
    "/all",
    requireAuth,
    requireRole("admin", "nutritionist"),
    asyncHandler(async (_req, res) => {
      const [allProfiles, allUsers] = await Promise.all([
        appStore.profiles.findAll(),
        appStore.users.findAll(),
      ]);
      const userMap = new Map(allUsers.map((u) => [u.id, u]));

      const list = allProfiles
        .map((p) => {
          const u = userMap.get(p.user_id);
          return u ? { ...p, user: sanitizeUser(u) } : null;
        })
        .filter(Boolean);
      return res.json(list);
    })
  );

  profileRouter.get(
    "/",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const p = await appStore.profiles.findByUserId(req.currentUser!.id);
      if (!p) {
        return res.status(404).json({ detail: "Perfil no encontrado" });
      }
      return res.json({ ...p, user: sanitizeUser(req.currentUser!) });
    })
  );

  const upsertCurrentUserProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const currentUser = req.currentUser!;
    const { age, weight, height, sex, activity_level, goal } = req.body || {};

    const numAge = parseFinitePositive(age, "age");
    const numWeight = parseFinitePositive(weight, "weight");
    const numHeight = normalizeHeightCm(parseFinitePositive(height, "height"));
    const strSex = String(sex || "male").trim();
    const strActivity = String(activity_level || "moderate").trim();
    const strGoal = String(goal || "maintenance").trim();

    const goals = generateNutritionGoals({
      age: numAge,
      weight: numWeight,
      height: numHeight,
      sex: strSex,
      activity_level: strActivity,
      goal: strGoal,
    });

    const p = await appStore.profiles.upsert({
      user_id: currentUser.id,
      age: numAge,
      weight: numWeight,
      height: numHeight,
      sex: strSex,
      activity_level: strActivity,
      goal: strGoal,
      ...goals,
    });

    return res.json({ ...p, user: sanitizeUser(currentUser) });
  });

  profileRouter.post("/", requireAuth, preventDemoMutation, upsertCurrentUserProfile);
  profileRouter.put("/", requireAuth, preventDemoMutation, upsertCurrentUserProfile);

  profileRouter.get(
    "/export",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = req.currentUser!.id;
      const [
        profile,
        tasks,
        focusSessions,
        meals,
        foods,
        assessments,
        accounts,
        transactions,
        installments,
      ] = await Promise.all([
        appStore.profiles.findByUserId(userId),
        appStore.tasks.findByUserId(userId),
        appStore.tasks.findFocusSessionsByUserId(userId),
        appStore.meals.findAllByUserId(userId),
        appStore.foods.findAll(),
        appStore.assessments.findByPatientId(userId),
        appStore.finance.findAccountsByUserId(userId),
        appStore.finance.findTransactionsByUserId(userId),
        appStore.finance.findInstallmentsByUserId(userId),
      ]);

      const assessmentResults = await appStore.assessments.findResultsByAssessmentIds(
        assessments.map((a) => a.id)
      );
      const resultMap = new Map(assessmentResults.map((r) => [r.assessment_id, r]));
      const foodMap = new Map(foods.map((f) => [f.id, f]));

      const enrichedMeals = meals.map((entry) => {
        const food = foodMap.get(entry.food_id);
        const factor = entry.grams / 100;
        return {
          ...entry,
          food_name: food?.name ?? `Alimento #${entry.food_id}`,
          calories: food ? Number((food.calories_per_100g * factor).toFixed(1)) : 0,
          protein: food ? Number((food.protein_per_100g * factor).toFixed(1)) : 0,
          carbs: food ? Number((food.carbs_per_100g * factor).toFixed(1)) : 0,
          fats: food ? Number((food.fats_per_100g * factor).toFixed(1)) : 0,
        };
      });

      const exportedAt = new Date().toISOString();
      const safeUsername = req.currentUser!.username.replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `kawsay_respaldo_${safeUsername}_${exportedAt.split("T")[0]}.json`;

      const payload = {
        exported_at: exportedAt,
        platform: "Kawsay",
        version: "1.0",
        account: sanitizeUser(req.currentUser!),
        profile,
        productivity: {
          tasks,
          focus_sessions: focusSessions,
        },
        nutrition: {
          meal_entries: enrichedMeals,
        },
        isak_assessments: assessments.map((a) => ({
          ...a,
          calculated_result: resultMap.get(a.id) ?? null,
        })),
        finance: {
          accounts,
          transactions,
          installment_plans: installments,
        },
      };

      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(JSON.stringify(payload, null, 2));
    })
  );

  profileRouter.get(
    "/:user_id",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const targetUser = await appStore.users.findById(userId);
      if (!targetUser) return res.status(404).json({ detail: "Perfil no encontrado" });
      if (!canAccessPatientData(req.currentUser!, targetUser)) {
        return res.status(403).json({ detail: "No tienes acceso al perfil de este usuario." });
      }

      const p = await appStore.profiles.findByUserId(userId);
      if (!p) return res.status(404).json({ detail: "Perfil no encontrado" });
      return res.json({ ...p, user: sanitizeUser(targetUser) });
    })
  );

  profileRouter.patch(
    "/:user_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = parsePositiveInt(req.params.user_id, "user_id");
      const targetUser = await appStore.users.findById(userId);
      if (!targetUser) return res.status(404).json({ detail: "Usuario no encontrado" });
      if (!canAccessPatientData(req.currentUser!, targetUser)) {
        return res.status(403).json({ detail: "No tienes permiso para modificar este perfil." });
      }

      const existing = await appStore.profiles.findByUserId(userId);
      const body = req.body || {};

      const nextAge =
        body.age !== undefined && body.age !== null
          ? parseFinitePositive(body.age, "age")
          : existing?.age ?? 25;
      const nextWeight =
        body.weight !== undefined && body.weight !== null
          ? parseFinitePositive(body.weight, "weight")
          : existing?.weight ?? 70;
      const nextHeight =
        body.height !== undefined && body.height !== null
          ? normalizeHeightCm(parseFinitePositive(body.height, "height"))
          : existing?.height ?? 170;
      const nextSex = String(body.sex ?? existing?.sex ?? "male").trim();
      const nextActivity = String(body.activity_level ?? existing?.activity_level ?? "moderate").trim();
      const nextGoal = String(body.goal ?? existing?.goal ?? "maintenance").trim();

      const goals = generateNutritionGoals({
        age: nextAge,
        weight: nextWeight,
        height: nextHeight,
        sex: nextSex,
        activity_level: nextActivity,
        goal: nextGoal,
      });

      const saved = await appStore.profiles.upsert({
        user_id: userId,
        age: nextAge,
        weight: nextWeight,
        height: nextHeight,
        sex: nextSex,
        activity_level: nextActivity,
        goal: nextGoal,
        ...goals,
      });

      return res.json({ ...saved, user: sanitizeUser(targetUser) });
    })
  );

  app.use("/profile", profileRouter);

  // ==========================================
  // TASKS & STATS ROUTES (/tasks, /stats)
  // ==========================================
  const tasksRouter = express.Router();

  tasksRouter.get(
    "/",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userTasks = await appStore.tasks.findByUserId(req.currentUser!.id);
      return res.json(userTasks);
    })
  );

  tasksRouter.post(
    "/",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const title = String(req.body?.title || "").trim();
      const description = String(req.body?.description || "").trim();
      if (!title) return res.status(400).json({ detail: "El título es obligatorio." });

      const rawPriority = String(req.body?.priority || "media").trim().toLowerCase() as TaskPriority;
      const priority: TaskPriority = VALID_TASK_PRIORITIES.has(rawPriority) ? rawPriority : "media";

      const rawCategory = String(req.body?.category || "personal").trim().toLowerCase() as TaskCategory;
      const category: TaskCategory = VALID_TASK_CATEGORIES.has(rawCategory)
        ? rawCategory
        : "personal";

      let dueDate: string | null = null;
      if (req.body?.due_date !== undefined && req.body?.due_date !== null && req.body?.due_date !== "") {
        const cleanDate = String(req.body.due_date).trim();
        if (!isValidIsoDateOnly(cleanDate)) {
          return res.status(400).json({ detail: "Formato de fecha límite inválido (YYYY-MM-DD)." });
        }
        dueDate = cleanDate;
      }

      const newTask = await appStore.tasks.create({
        title,
        description,
        completed: false,
        created_at: new Date().toISOString(),
        completed_at: null,
        user_id: req.currentUser!.id,
        priority,
        category,
        due_date: dueDate,
        focus_sessions: 0,
        focus_minutes: 0,
      });
      return res.status(201).json(newTask);
    })
  );

  tasksRouter.post(
    "/focus",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const minutes = Number(req.body?.minutes ?? 25);
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
        return res
          .status(400)
          .json({ detail: "La duración del bloque de enfoque debe estar entre 1 y 180 minutos." });
      }
      const roundedMinutes = Math.round(minutes);
      const rawTaskId = req.body?.task_id;
      let taskId: number | null = null;

      if (rawTaskId !== undefined && rawTaskId !== null && rawTaskId !== "") {
        taskId = parsePositiveInt(rawTaskId, "task_id");
        const task = await appStore.tasks.findById(taskId);
        if (!task) return res.status(404).json({ detail: "Tarea no encontrada" });
        if (task.user_id !== req.currentUser!.id) {
          return res.status(403).json({ detail: "No tienes permiso sobre esta tarea." });
        }
      }

      const nowIso = new Date().toISOString();
      const session = await appStore.tasks.recordFocusSession({
        user_id: req.currentUser!.id,
        task_id: taskId,
        minutes: roundedMinutes,
        completed_at: nowIso,
        date: nowIso.split("T")[0],
      });
      const updatedTask = taskId !== null ? await appStore.tasks.findById(taskId) : null;
      return res.status(201).json({ session, task: updatedTask });
    })
  );

  tasksRouter.post(
    "/:task_id/focus",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const taskId = parsePositiveInt(req.params.task_id, "task_id");
      const task = await appStore.tasks.findById(taskId);
      if (!task) return res.status(404).json({ detail: "Tarea no encontrada" });
      if (task.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso sobre esta tarea." });
      }

      const minutes = Number(req.body?.minutes ?? 25);
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
        return res
          .status(400)
          .json({ detail: "La duración del bloque de enfoque debe estar entre 1 y 180 minutos." });
      }
      const roundedMinutes = Math.round(minutes);
      const nowIso = new Date().toISOString();

      const session = await appStore.tasks.recordFocusSession({
        user_id: req.currentUser!.id,
        task_id: taskId,
        minutes: roundedMinutes,
        completed_at: nowIso,
        date: nowIso.split("T")[0],
      });
      const updatedTask = await appStore.tasks.findById(taskId);
      return res.status(201).json({ session, task: updatedTask });
    })
  );

  tasksRouter.patch(
    "/:task_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const taskId = parsePositiveInt(req.params.task_id, "task_id");
      const task = await appStore.tasks.findById(taskId);
      if (!task) return res.status(404).json({ detail: "Tarea no encontrada" });
      if (task.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para modificar esta tarea." });
      }

      const { title, description, completed, priority, category, due_date } = req.body || {};
      const patch: {
        title?: string;
        description?: string;
        completed?: boolean;
        completed_at?: string | null;
        priority?: TaskPriority;
        category?: TaskCategory;
        due_date?: string | null;
      } = {};

      if (title !== undefined) {
        const cleanTitle = String(title).trim();
        if (!cleanTitle) return res.status(400).json({ detail: "El título no puede estar vacío." });
        patch.title = cleanTitle;
      }
      if (description !== undefined) {
        patch.description = String(description).trim();
      }
      if (completed !== undefined) {
        const nextCompleted = Boolean(completed);
        patch.completed = nextCompleted;
        patch.completed_at = nextCompleted ? new Date().toISOString() : null;
      }
      if (priority !== undefined) {
        const p = String(priority).trim().toLowerCase() as TaskPriority;
        if (!VALID_TASK_PRIORITIES.has(p)) {
          return res.status(400).json({ detail: "Prioridad inválida (alta, media, baja)." });
        }
        patch.priority = p;
      }
      if (category !== undefined) {
        const c = String(category).trim().toLowerCase() as TaskCategory;
        if (!VALID_TASK_CATEGORIES.has(c)) {
          return res
            .status(400)
            .json({ detail: "Categoría inválida (trabajo, salud, finanzas, personal)." });
        }
        patch.category = c;
      }
      if (due_date !== undefined) {
        if (due_date === null || due_date === "") {
          patch.due_date = null;
        } else {
          const cleanDate = String(due_date).trim();
          if (!isValidIsoDateOnly(cleanDate)) {
            return res
              .status(400)
              .json({ detail: "Formato de fecha límite inválido (YYYY-MM-DD)." });
          }
          patch.due_date = cleanDate;
        }
      }

      const updated = await appStore.tasks.update(taskId, patch);
      return res.json(updated);
    })
  );

  tasksRouter.delete(
    "/:task_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const taskId = parsePositiveInt(req.params.task_id, "task_id");
      const task = await appStore.tasks.findById(taskId);
      if (!task) return res.status(404).json({ detail: "Tarea no encontrada" });
      if (task.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para eliminar esta tarea." });
      }
      await appStore.tasks.delete(taskId);
      return res.json({ message: "Tarea eliminada" });
    })
  );

  app.use("/tasks", tasksRouter);

  app.get(
    "/stats",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = req.currentUser!.id;
      const today = new Date().toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const currentMonth = today.slice(0, 7);

      const [
        userTasks,
        focusSessions,
        mealsResponse,
        profile,
        assessments,
        transactions,
        installments,
      ] = await Promise.all([
        appStore.tasks.findByUserId(userId),
        appStore.tasks.findFocusSessionsByUserId(userId),
        buildMealsResponseForUser(userId, today),
        appStore.profiles.findByUserId(userId),
        appStore.assessments.findByPatientId(userId),
        appStore.finance.findTransactionsByUserId(userId),
        appStore.finance.findInstallmentsByUserId(userId),
      ]);

      const totalTasks = userTasks.length;
      const completedTasks = userTasks.filter((t) => t.completed).length;
      const pendingTasks = totalTasks - completedTasks;
      const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks * 100) / totalTasks);

      const activityDates = Array.from(
        new Set([
          ...userTasks
            .filter((t) => t.completed_at)
            .map((t) => t.completed_at!.split("T")[0]),
          ...focusSessions.map((fs) => fs.date),
        ])
      ).sort((a, b) => (a > b ? -1 : 1));

      let currentStreak = 0;
      if (
        activityDates.length > 0 &&
        (activityDates[0] === today || activityDates[0] === yesterday)
      ) {
        currentStreak = 1;
        for (let i = 0; i < activityDates.length - 1; i++) {
          const d1 = new Date(activityDates[i]).getTime();
          const d2 = new Date(activityDates[i + 1]).getTime();
          if (Math.round((d1 - d2) / 86400000) === 1) {
            currentStreak += 1;
          } else {
            break;
          }
        }
      }

      const todayFocusMinutes = focusSessions
        .filter((s) => s.date === today)
        .reduce((sum, s) => sum + s.minutes, 0);
      const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.minutes, 0);

      // 14-day productivity activity chart data (oldest -> newest)
      const shortMonthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      const dailyActivity: Array<{
        date: string;
        label: string;
        completed_tasks: number;
        focus_minutes: number;
      }> = [];

      for (let offset = 13; offset >= 0; offset--) {
        const d = new Date(Date.now() - offset * 86400000);
        const dateStr = d.toISOString().split("T")[0];
        const dayNum = d.getUTCDate();
        const mon = shortMonthNames[d.getUTCMonth()];
        const completedOnDay = userTasks.filter(
          (t) => t.completed_at && t.completed_at.startsWith(dateStr)
        ).length;
        const focusOnDay = focusSessions
          .filter((s) => s.date === dateStr)
          .reduce((sum, s) => sum + s.minutes, 0);

        dailyActivity.push({
          date: dateStr,
          label: `${dayNum} ${mon}`,
          completed_tasks: completedOnDay,
          focus_minutes: focusOnDay,
        });
      }

      const assessmentResults = await appStore.assessments.findResultsByAssessmentIds(
        assessments.map((a) => a.id)
      );
      const resultByAssessmentId = new Map(assessmentResults.map((r) => [r.assessment_id, r]));

      const monthTx = transactions.filter((t) => t.date.startsWith(currentMonth));
      const monthlyIncome = Number(
        monthTx
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + t.amount, 0)
          .toFixed(2)
      );
      const monthlyExpenses = Number(
        monthTx
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0)
          .toFixed(2)
      );
      const spendingPower = Number((monthlyIncome - monthlyExpenses).toFixed(2));

      const activePlans = installments.filter((p) => p.paid_installments < p.installments_count);
      const nextInstallmentDue = Number(
        activePlans
          .reduce((sum, p) => {
            const factor = p.interest_rate > 0 ? 1 + p.interest_rate / 100 : 1;
            return sum + (p.total_amount * factor) / p.installments_count;
          }, 0)
          .toFixed(2)
      );

      const insights = generateCrossPillarInsights({
        tasks: userTasks,
        currentStreak,
        todayFocusMinutes,
        nutritionToday: {
          calories: mealsResponse.day_total_macros.calories,
          protein: mealsResponse.day_total_macros.protein,
        },
        nutritionGoals: profile
          ? {
              calories_goal: profile.calories_goal,
              protein_goal: profile.protein_goal,
            }
          : null,
        assessments: assessments.map((a) => {
          const r = resultByAssessmentId.get(a.id);
          return {
            measured_at: a.measured_at,
            weight: a.measurements?.weight ?? 0,
            body_fat_percentage: r?.body_fat_percentage ?? null,
            lean_mass: r?.lean_mass ?? null,
          };
        }),
        finance: {
          monthlyIncome,
          monthlyExpenses,
          spendingPower,
          nextInstallmentDue,
          activeInstallmentPlans: activePlans.length,
        },
      });

      return res.json({
        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        pending_tasks: pendingTasks,
        completion_rate: completionRate,
        current_streak: currentStreak,
        today_focus_minutes: todayFocusMinutes,
        total_focus_minutes: totalFocusMinutes,
        daily_activity: dailyActivity,
        insights,
      });
    })
  );

  // ==========================================
  // FOODS ROUTES (/foods)
  // ==========================================
  const foodsRouter = express.Router();

  foodsRouter.get(
    "/",
    asyncHandler(async (_req, res) => {
      return res.json(await appStore.foods.findAll());
    })
  );

  foodsRouter.get(
    "/search",
    asyncHandler(async (req, res) => {
      const q = normalizeStr(String(req.query.query || "").trim());
      return res.json(await appStore.foods.search(q, 10));
    })
  );

  foodsRouter.post(
    "/",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req, res) => {
      const { name, calories_per_100g, protein_per_100g, carbs_per_100g, fats_per_100g } =
        req.body || {};
      const cleanName = String(name || "").trim();
      if (!cleanName) return res.status(400).json({ detail: "Nombre requerido" });

      const vals = [calories_per_100g, protein_per_100g, carbs_per_100g, fats_per_100g].map((v) =>
        Number(v ?? 0)
      );
      if (vals.some((v) => !Number.isFinite(v) || v < 0)) {
        return res.status(400).json({ detail: "Los valores nutricionales deben ser >= 0." });
      }

      const newFood = await appStore.foods.create({
        name: cleanName,
        calories_per_100g: vals[0],
        protein_per_100g: vals[1],
        carbs_per_100g: vals[2],
        fats_per_100g: vals[3],
      });
      return res.status(201).json(newFood);
    })
  );

  foodsRouter.put(
    "/:food_id",
    requireAuth,
    preventDemoMutation,
    requireRole("nutritionist", "admin"),
    asyncHandler(async (req, res) => {
      const foodId = parsePositiveInt(req.params.food_id, "food_id");
      const existing = await appStore.foods.findById(foodId);
      if (!existing) return res.status(404).json({ detail: "Alimento no encontrado" });

      const { name, calories_per_100g, protein_per_100g, carbs_per_100g, fats_per_100g } =
        req.body || {};
      const cleanName = name !== undefined ? String(name).trim() : existing.name;
      if (!cleanName) return res.status(400).json({ detail: "El nombre es obligatorio." });

      const vals = [
        calories_per_100g ?? existing.calories_per_100g,
        protein_per_100g ?? existing.protein_per_100g,
        carbs_per_100g ?? existing.carbs_per_100g,
        fats_per_100g ?? existing.fats_per_100g,
      ].map(Number);
      if (vals.some((v) => !Number.isFinite(v) || v < 0)) {
        return res.status(400).json({ detail: "Los valores nutricionales deben ser >= 0." });
      }

      const updated = await appStore.foods.update(foodId, {
        name: cleanName,
        calories_per_100g: vals[0],
        protein_per_100g: vals[1],
        carbs_per_100g: vals[2],
        fats_per_100g: vals[3],
      });
      return res.json(updated);
    })
  );

  foodsRouter.delete(
    "/:food_id",
    requireAuth,
    preventDemoMutation,
    requireRole("nutritionist", "admin"),
    asyncHandler(async (req, res) => {
      const foodId = parsePositiveInt(req.params.food_id, "food_id");
      const existing = await appStore.foods.findById(foodId);
      if (!existing) return res.status(404).json({ detail: "Alimento no encontrado" });
      await appStore.foods.delete(foodId);
      return res.json({ message: "Alimento eliminado correctamente" });
    })
  );

  app.use("/foods", foodsRouter);

  // ==========================================
  // MEALS ROUTES (/meals)
  // ==========================================
  const mealsRouter = express.Router();

  mealsRouter.get(
    "/user-meals",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = parsePositiveInt(req.query.user_id, "user_id");
      const targetUser = await appStore.users.findById(userId);
      if (!targetUser) {
        return res.status(404).json({ detail: `Usuario con ID ${userId} no encontrado` });
      }
      if (!canAccessPatientData(req.currentUser!, targetUser)) {
        return res.status(403).json({ detail: "No tienes acceso a las comidas de este usuario." });
      }
      const targetDate = req.query.date ? String(req.query.date) : undefined;
      return res.json(await buildMealsResponseForUser(userId, targetDate));
    })
  );

  mealsRouter.get(
    "/",
    skipBrowserHtmlNavigation,
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const targetDate = req.query.date ? String(req.query.date) : undefined;
      return res.json(await buildMealsResponseForUser(req.currentUser!.id, targetDate));
    })
  );

  mealsRouter.post(
    "/",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const { meal_type, foods: items, date } = req.body || {};
      const cleanMealType = String(meal_type || "").trim().toLowerCase();
      if (!VALID_MEAL_TYPES.has(cleanMealType)) {
        return res
          .status(400)
          .json({ detail: "meal_type inválido (breakfast, lunch, dinner, snack)." });
      }
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ detail: "Debes incluir al menos un alimento en foods." });
      }

      const entryDate = date ? String(date).trim() : new Date().toISOString().split("T")[0];
      if (!isValidIsoDateOnly(entryDate)) {
        return res.status(400).json({ detail: "Formato de fecha inválido. Usa YYYY-MM-DD." });
      }

      // Validate all items before inserting so partial bad requests fail cleanly
      const validatedItems: Array<{ food: NonNullable<Awaited<ReturnType<typeof appStore.foods.findById>>>; grams: number }> = [];
      for (const item of items) {
        const foodId = parsePositiveInt(item?.food_id, "food_id");
        const grams = parseFinitePositive(item?.grams, "grams");
        const food = await appStore.foods.findById(foodId);
        if (!food) {
          return res.status(404).json({ detail: `El alimento con ID ${foodId} no existe` });
        }
        validatedItems.push({ food, grams });
      }

      const totalMacros = { calories: 0, protein: 0, carbs: 0, fats: 0 };
      const responseFoods: Array<{
        id: number;
        food_id: number;
        food: string;
        grams: number;
        calories: number;
        protein: number;
        carbs: number;
        fats: number;
      }> = [];

      for (const { food, grams } of validatedItems) {
        const factor = grams / 100;
        const macros = {
          calories: Number((food.calories_per_100g * factor).toFixed(2)),
          protein: Number((food.protein_per_100g * factor).toFixed(2)),
          carbs: Number((food.carbs_per_100g * factor).toFixed(2)),
          fats: Number((food.fats_per_100g * factor).toFixed(2)),
        };

        totalMacros.calories = Number((totalMacros.calories + macros.calories).toFixed(2));
        totalMacros.protein = Number((totalMacros.protein + macros.protein).toFixed(2));
        totalMacros.carbs = Number((totalMacros.carbs + macros.carbs).toFixed(2));
        totalMacros.fats = Number((totalMacros.fats + macros.fats).toFixed(2));

        const entry: MealEntryRecord = await appStore.meals.create({
          user_id: req.currentUser!.id,
          food_id: food.id,
          meal_type: cleanMealType,
          grams,
          date: entryDate,
          created_at: new Date().toISOString(),
        });
        responseFoods.push({
          id: entry.id,
          food_id: food.id,
          food: food.name,
          grams,
          ...macros,
        });
      }

      return res.status(201).json({
        meal_type: cleanMealType,
        total_macros: totalMacros,
        foods_consumed: responseFoods,
      });
    })
  );

  mealsRouter.put(
    "/:entry_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const entryId = parsePositiveInt(req.params.entry_id, "entry_id");
      const entry = await appStore.meals.findById(entryId);
      if (!entry) return res.status(404).json({ detail: "Registro de comida no encontrado" });
      if (entry.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para modificar este registro" });
      }

      const grams = parseFinitePositive(req.body?.grams, "grams");
      const updated = (await appStore.meals.updateGrams(entryId, grams))!;
      const food = await appStore.foods.findById(updated.food_id);
      const factor = grams / 100;

      return res.json({
        ...updated,
        food_name: food?.name ?? "Alimento",
        calories: food ? Number((food.calories_per_100g * factor).toFixed(2)) : 0,
        protein: food ? Number((food.protein_per_100g * factor).toFixed(2)) : 0,
        carbs: food ? Number((food.carbs_per_100g * factor).toFixed(2)) : 0,
        fats: food ? Number((food.fats_per_100g * factor).toFixed(2)) : 0,
      });
    })
  );

  mealsRouter.delete(
    "/:entry_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const entryId = parsePositiveInt(req.params.entry_id, "entry_id");
      const entry = await appStore.meals.findById(entryId);
      if (!entry) return res.status(404).json({ detail: "Registro de comida no encontrado" });
      if (entry.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para eliminar este registro" });
      }
      await appStore.meals.delete(entryId);
      return res.json({ message: "Registro eliminado exitosamente" });
    })
  );

  app.use("/meals", mealsRouter);

  // ==========================================
  // ASSESSMENTS ROUTES (/assessments)
  // ==========================================
  const assessmentsRouter = express.Router();

  assessmentsRouter.post(
    "/",
    requireAuth,
    preventDemoMutation,
    requireRole("nutritionist", "admin"),
    asyncHandler(async (req: AuthRequest, res) => {
      const body = req.body || {};
      const patientId = parsePositiveInt(body.patient_id, "patient_id");
      const [patientUser, patientProfile] = await Promise.all([
        appStore.users.findById(patientId),
        appStore.profiles.findByUserId(patientId),
      ]);
      if (!patientUser || !patientProfile) {
        return res.status(404).json({ detail: "Perfil del paciente no encontrado" });
      }
      if (!canAccessPatientData(req.currentUser!, patientUser)) {
        return res.status(403).json({ detail: "No tienes permisos sobre este paciente." });
      }

      const measurements = body.measurements;
      if (!measurements || measurements.weight === undefined || measurements.height === undefined) {
        return res.status(400).json({ detail: "Peso y estatura son obligatorios." });
      }
      const weightKg = parseFinitePositive(measurements.weight, "measurements.weight");
      const heightCm = normalizeHeightCm(
        parseFinitePositive(measurements.height, "measurements.height")
      );

      const heartRate =
        measurements.heart_rate !== undefined && measurements.heart_rate !== null && measurements.heart_rate !== ""
          ? parseFinitePositive(measurements.heart_rate, "heart_rate")
          : null;
      const systolicPressure =
        measurements.systolic_pressure !== undefined &&
        measurements.systolic_pressure !== null &&
        measurements.systolic_pressure !== ""
          ? parseFinitePositive(measurements.systolic_pressure, "systolic_pressure")
          : null;
      const diastolicPressure =
        measurements.diastolic_pressure !== undefined &&
        measurements.diastolic_pressure !== null &&
        measurements.diastolic_pressure !== ""
          ? parseFinitePositive(measurements.diastolic_pressure, "diastolic_pressure")
          : null;

      const skinfolds = parseOptionalNonNegativeSection(body.skinfolds, SKINFOLD_KEYS);
      const perimeters = parseOptionalNonNegativeSection(body.perimeters, PERIMETER_KEYS);
      const breadths = parseOptionalNonNegativeSection(body.breadths || body.breadth, BREADTH_KEYS);

      const newAssessment = await appStore.assessments.create({
        patient_id: patientId,
        nutritionist_id: req.currentUser!.id,
        measured_at: new Date().toISOString(),
        next_visit: body.next_visit ? String(body.next_visit) : null,
        notes: body.notes ? String(body.notes) : null,
        recommendations: body.recommendations ? String(body.recommendations) : null,
        measurements: {
          weight: weightKg,
          height: heightCm,
          heart_rate: heartRate,
          systolic_pressure: systolicPressure,
          diastolic_pressure: diastolicPressure,
        },
        skinfolds,
        perimeters,
        breadths,
      });

      const isMale = isMaleSex(patientProfile.sex);
      const result = calculateAssessmentResult({
        assessmentId: newAssessment.id,
        weightKg,
        heightCm,
        age: patientProfile.age,
        isMale,
        activityLevel: patientProfile.activity_level,
        skinfolds: newAssessment.skinfolds,
        perimeters: newAssessment.perimeters,
        breadths: newAssessment.breadths,
      });
      await appStore.assessments.saveResult(result);

      if (result.tdee) {
        const nextCaloriesGoal = Math.round(result.tdee);
        const nextProteinGoal = Math.round(weightKg * 2.0);
        const nextFatsGoal = Math.round((result.tdee * 0.25) / 9);
        const carbCals = result.tdee - (nextProteinGoal * 4 + nextFatsGoal * 9);
        const nextCarbsGoal = Math.max(0, Math.round(carbCals / 4));

        await appStore.profiles.upsert({
          user_id: patientId,
          age: patientProfile.age,
          weight: weightKg,
          height: heightCm,
          sex: patientProfile.sex,
          activity_level: patientProfile.activity_level,
          goal: patientProfile.goal,
          calories_goal: nextCaloriesGoal,
          protein_goal: nextProteinGoal,
          carbs_goal: nextCarbsGoal,
          fats_goal: nextFatsGoal,
        });
      }

      return res.status(201).json(await formatAssessmentFull(newAssessment));
    })
  );

  assessmentsRouter.get(
    "/nutritionist/my-patients",
    requireAuth,
    requireRole("nutritionist", "admin"),
    asyncHandler(async (req: AuthRequest, res) => {
      const assigned =
        req.currentUser!.role === "admin"
          ? (await appStore.users.findAll()).filter((u) => u.role === "client")
          : await appStore.users.findByNutritionistId(req.currentUser!.id);

      const result = await Promise.all(
        assigned.map(async (p) => {
          const patientAssessments = await appStore.assessments.findByPatientId(p.id);
          const latestWithNextVisit = patientAssessments.find((a) => Boolean(a.next_visit));
          return {
            id: p.id,
            username: p.username,
            first_name: p.first_name || "",
            last_name: p.last_name || "",
            email: p.email,
            avatar_url: p.avatar_url,
            next_visit: latestWithNextVisit?.next_visit ?? null,
            notes: latestWithNextVisit
              ? latestWithNextVisit.recommendations || latestWithNextVisit.notes
              : null,
            assessment_id: latestWithNextVisit?.id ?? null,
          };
        })
      );

      return res.json(result);
    })
  );

  assessmentsRouter.post(
    "/assign-patient",
    requireAuth,
    preventDemoMutation,
    requireRole("nutritionist", "admin"),
    asyncHandler(async (req: AuthRequest, res) => {
      const email = String(req.body?.email || "").trim().toLowerCase();
      if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ detail: "Correo electrónico inválido." });
      }
      const patient = await appStore.users.findByEmail(email);
      if (!patient) {
        return res
          .status(404)
          .json({ detail: "No se encontró ningún usuario registrado con ese correo." });
      }
      if (patient.role !== "client") {
        return res
          .status(400)
          .json({ detail: "Solo puedes asignar cuentas con rol de paciente." });
      }

      if (
        req.currentUser!.role === "nutritionist" &&
        patient.nutritionist_id !== req.currentUser!.id &&
        getEffectivePlan(req.currentUser!) !== "clinical"
      ) {
        const assignedPatients = await appStore.users.findByNutritionistId(req.currentUser!.id);
        if (assignedPatients.length >= 2) {
          return sendPlanUpgradeError(
            res,
            "clinical",
            "nutritionist_patients_limit",
            "Tu plan actual permite gestionar hasta 2 pacientes activos. Activa Kawsay Clínico para pacientes ilimitados."
          );
        }
      }

      const updated = await appStore.users.update(patient.id, {
        nutritionist_id: req.currentUser!.id,
      });

      return res.json({
        message: `¡Paciente ${updated!.username} asignado exitosamente!`,
        patient: {
          id: updated!.id,
          username: updated!.username,
          email: updated!.email,
        },
      });
    })
  );

  assessmentsRouter.get(
    "/patient/:patient_id",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const patientId = parsePositiveInt(req.params.patient_id, "patient_id");
      const patient = await appStore.users.findById(patientId);
      if (!patient) return res.status(404).json({ detail: "Paciente no encontrado." });
      if (!canAccessPatientData(req.currentUser!, patient)) {
        return res.status(403).json({ detail: "No tienes acceso al historial de este paciente." });
      }

      const patientAssessments = await appStore.assessments.findByPatientId(patientId);
      const formatted = await Promise.all(patientAssessments.map(formatAssessmentFull));
      return res.json(formatted);
    })
  );

  assessmentsRouter.get(
    "/patient/:patient_id/results",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const patientId = parsePositiveInt(req.params.patient_id, "patient_id");
      const patient = await appStore.users.findById(patientId);
      if (!patient) return res.status(404).json({ detail: "Paciente no encontrado." });
      if (!canAccessPatientData(req.currentUser!, patient)) {
        return res.status(403).json({ detail: "No tienes acceso a los resultados de este paciente." });
      }

      const patientAssessments = await appStore.assessments.findByPatientId(patientId);
      const results = await appStore.assessments.findResultsByAssessmentIds(
        patientAssessments.map((a) => a.id)
      );
      return res.json(results);
    })
  );

  assessmentsRouter.get(
    "/patient/:patient_id/assessments/history",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const patientId = parsePositiveInt(req.params.patient_id, "patient_id");
      const limit = req.query.limit ? parsePositiveInt(req.query.limit, "limit") : 5;
      const patient = await appStore.users.findById(patientId);
      if (!patient) return res.status(404).json({ detail: "Paciente no encontrado." });
      if (!canAccessPatientData(req.currentUser!, patient)) {
        return res.status(403).json({ detail: "No tienes acceso al historial de este paciente." });
      }

      const list = (await appStore.assessments.findByPatientId(patientId))
        .slice(0, limit)
        .map((a) => ({
          assessment_id: a.id,
          measured_at: a.measured_at,
        }));
      return res.json(list);
    })
  );

  assessmentsRouter.get(
    "/patient/:patient_id/full-report",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const patientId = parsePositiveInt(req.params.patient_id, "patient_id");
      const assessmentId = req.query.assessment_id
        ? parsePositiveInt(req.query.assessment_id, "assessment_id")
        : null;
      const patient = await appStore.users.findById(patientId);
      if (!patient) return res.status(404).json({ detail: "Paciente no encontrado." });
      if (!canAccessPatientData(req.currentUser!, patient)) {
        return res.status(403).json({ detail: "No tienes acceso a los informes de este paciente." });
      }

      const candidates = await appStore.assessments.findByPatientId(patientId);
      const target = assessmentId ? candidates.find((a) => a.id === assessmentId) : candidates[0];
      if (!target) {
        return res.status(404).json({ detail: "No se encontró la evaluación solicitada." });
      }
      return res.json(await createDynamicReportForAssessment(target));
    })
  );

  assessmentsRouter.get(
    "/patient/:patient_id/pdf-report",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const patientId = parsePositiveInt(req.params.patient_id, "patient_id");
      const assessmentId = req.query.assessment_id
        ? parsePositiveInt(req.query.assessment_id, "assessment_id")
        : null;
      const patient = await appStore.users.findById(patientId);
      if (!patient) return res.status(404).json({ detail: "Paciente no encontrado." });
      if (!canAccessPatientData(req.currentUser!, patient)) {
        return res.status(403).json({ detail: "No tienes permiso para descargar este reporte." });
      }

      const effectivePlan = getEffectivePlan(req.currentUser!);
      if (req.currentUser!.role === "nutritionist" && effectivePlan !== "clinical") {
        return sendPlanUpgradeError(
          res,
          "clinical",
          "clinical_pdf_export",
          "La exportación de reportes clínicos ISAK en PDF requiere Kawsay Clínico."
        );
      }
      if (req.currentUser!.role === "client" && effectivePlan === "free") {
        return sendPlanUpgradeError(
          res,
          "pro",
          "client_pdf_export",
          "Descarga tus reportes antropométricos ISAK en PDF con Kawsay Pro."
        );
      }

      const candidates = await appStore.assessments.findByPatientId(patientId);
      const target = assessmentId ? candidates.find((a) => a.id === assessmentId) : candidates[0];
      if (!target) {
        return res.status(404).json({ detail: "El paciente no tiene evaluaciones registradas." });
      }

      const report = await createDynamicReportForAssessment(target);
      const pdfBuffer = generateAssessmentPdfBuffer(report);
      const safeUsername = report.patient.username.replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `Reporte_ISAK_${safeUsername}_${target.id}.pdf`;

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(pdfBuffer);
    })
  );

  app.use("/assessments", assessmentsRouter);

  // ==========================================
  // FINANCE ROUTES (/finance)
  // ==========================================
  const financeRouter = express.Router();

  financeRouter.get(
    "/accounts",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      return res.json(await appStore.finance.findAccountsByUserId(req.currentUser!.id));
    })
  );

  financeRouter.post(
    "/accounts",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      if (getEffectivePlan(req.currentUser!) === "free") {
        const existingAccounts = await appStore.finance.findAccountsByUserId(req.currentUser!.id);
        if (existingAccounts.length >= 1) {
          return sendPlanUpgradeError(
            res,
            "pro",
            "finance_multiple_accounts",
            "El plan Esencial incluye 1 cuenta financiera. Mejora a Kawsay Pro para gestionar cuentas ilimitadas."
          );
        }
      }

      const { name, type, balance, credit_limit } = req.body || {};
      const cleanName = String(name || "").trim();
      if (!cleanName) {
        return res.status(400).json({ detail: "El nombre de la cuenta es obligatorio." });
      }
      const numBalance = Number(balance ?? 0);
      if (!Number.isFinite(numBalance)) {
        return res.status(400).json({ detail: "Saldo inválido." });
      }
      const numCreditLimit =
        credit_limit !== undefined && credit_limit !== null && credit_limit !== ""
          ? Number(credit_limit)
          : null;
      if (numCreditLimit !== null && (!Number.isFinite(numCreditLimit) || numCreditLimit < 0)) {
        return res.status(400).json({ detail: "Límite de crédito inválido." });
      }

      const newAccount = await appStore.finance.createAccount({
        user_id: req.currentUser!.id,
        name: cleanName,
        type: String(type || "debit"),
        balance: Number(numBalance.toFixed(2)),
        credit_limit: numCreditLimit,
      });
      return res.status(201).json(newAccount);
    })
  );

  financeRouter.delete(
    "/accounts/:account_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const accountId = parsePositiveInt(req.params.account_id, "account_id");
      const account = await appStore.finance.findAccountById(accountId);
      if (!account) {
        return res.status(404).json({ detail: "Cuenta financiera no encontrada." });
      }
      if (account.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes acceso a esta cuenta financiera." });
      }
      await appStore.finance.deleteAccount(accountId);
      return res.json({ message: "Cuenta eliminada correctamente." });
    })
  );

  financeRouter.get(
    "/transactions",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userTx = await appStore.finance.findTransactionsByUserId(req.currentUser!.id);
      const accountFilter = req.query.account_id
        ? parsePositiveInt(req.query.account_id, "account_id")
        : null;
      const typeFilter = req.query.type ? String(req.query.type) : null;

      const filtered = userTx.filter((t) => {
        if (accountFilter !== null && t.account_id !== accountFilter) return false;
        if (typeFilter && (typeFilter === "income" || typeFilter === "expense") && t.type !== typeFilter) {
          return false;
        }
        return true;
      });
      return res.json(filtered);
    })
  );

  financeRouter.post(
    "/transactions",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const { account_id, amount, type, category, description, is_fixed, date } = req.body || {};
      const accountId = parsePositiveInt(account_id, "account_id");
      const account = await appStore.finance.findAccountById(accountId);
      if (!account) {
        return res.status(404).json({ detail: "Cuenta financiera no encontrada." });
      }
      if (account.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes acceso a esta cuenta financiera." });
      }

      const numAmount = parseFinitePositive(amount, "amount");
      const txType = type === "income" ? "income" : "expense";
      const txDate =
        date && isValidIsoDateOnly(String(date).trim())
          ? String(date).trim()
          : new Date().toISOString().split("T")[0];

      const newTx = await appStore.finance.createTransaction({
        user_id: req.currentUser!.id,
        account_id: accountId,
        amount: Number(numAmount.toFixed(2)),
        type: txType,
        category: String(category || "General").trim() || "General",
        description: String(description || "").trim(),
        is_fixed: Boolean(is_fixed),
        date: txDate,
      });

      const delta = txType === "income" ? numAmount : -numAmount;
      await appStore.finance.updateAccountBalance(accountId, delta);

      return res.status(201).json(newTx);
    })
  );

  financeRouter.delete(
    "/transactions/:tx_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const txId = parsePositiveInt(req.params.tx_id, "tx_id");
      const tx = await appStore.finance.findTransactionById(txId);
      if (!tx) {
        return res.status(404).json({ detail: "Movimiento no encontrado." });
      }
      if (tx.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para eliminar este movimiento." });
      }

      const reverseDelta = tx.type === "income" ? -tx.amount : tx.amount;
      await appStore.finance.updateAccountBalance(tx.account_id, reverseDelta);
      await appStore.finance.deleteTransaction(txId);
      return res.json({ message: "Movimiento eliminado correctamente." });
    })
  );

  financeRouter.get(
    "/transactions/monthly-summary",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const targetMonth = req.query.month
        ? String(req.query.month).trim()
        : new Date().toISOString().slice(0, 7);
      const userTx = (await appStore.finance.findTransactionsByUserId(req.currentUser!.id)).filter(
        (t) => t.date.startsWith(targetMonth)
      );
      const income = Number(
        userTx
          .filter((t) => t.type === "income")
          .reduce((s, t) => s + t.amount, 0)
          .toFixed(2)
      );
      const fixedExpenses = Number(
        userTx
          .filter((t) => t.type === "expense" && t.is_fixed)
          .reduce((s, t) => s + t.amount, 0)
          .toFixed(2)
      );
      const variableExpenses = Number(
        userTx
          .filter((t) => t.type === "expense" && !t.is_fixed)
          .reduce((s, t) => s + t.amount, 0)
          .toFixed(2)
      );
      return res.json({
        month: targetMonth,
        income,
        fixed_expenses: fixedExpenses,
        variable_expenses: variableExpenses,
        spending_power: Number((income - fixedExpenses - variableExpenses).toFixed(2)),
      });
    })
  );

  financeRouter.get(
    "/installments",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const plans = await appStore.finance.findInstallmentsByUserId(req.currentUser!.id);
      const enriched = plans.map((p) => {
        const monthlyFactor = p.interest_rate > 0 ? 1 + p.interest_rate / 100 : 1;
        const totalWithInterest = Number((p.total_amount * monthlyFactor).toFixed(2));
        const monthlyAmount = Number((totalWithInterest / p.installments_count).toFixed(2));
        const remainingCount = Math.max(0, p.installments_count - p.paid_installments);
        const remainingBalance = Number((monthlyAmount * remainingCount).toFixed(2));
        return {
          ...p,
          monthly_amount: monthlyAmount,
          remaining_installments: remainingCount,
          remaining_balance: remainingBalance,
        };
      });
      return res.json(enriched);
    })
  );

  financeRouter.post(
    "/installments",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const { account_id, description, total_amount, installments_count, paid_installments, interest_rate, start_date } =
        req.body || {};
      const cleanDesc = String(description || "").trim();
      if (!cleanDesc) {
        return res.status(400).json({ detail: "La descripción de la compra en cuotas es obligatoria." });
      }
      const totalAmount = parseFinitePositive(total_amount, "total_amount");
      const count = parsePositiveInt(installments_count, "installments_count");
      const paid = paid_installments !== undefined ? Number(paid_installments) : 0;
      if (!Number.isInteger(paid) || paid < 0 || paid > count) {
        return res.status(400).json({ detail: "Cuotas pagadas inválidas." });
      }
      const interest = interest_rate !== undefined && interest_rate !== "" ? Number(interest_rate) : 0;
      if (!Number.isFinite(interest) || interest < 0) {
        return res.status(400).json({ detail: "Tasa de interés inválida." });
      }

      let resolvedAccountId: number | null = null;
      if (account_id !== undefined && account_id !== null && account_id !== "") {
        const parsedAccId = parsePositiveInt(account_id, "account_id");
        const acc = await appStore.finance.findAccountById(parsedAccId);
        if (!acc || acc.user_id !== req.currentUser!.id) {
          return res.status(403).json({ detail: "Cuenta asociada inválida." });
        }
        resolvedAccountId = parsedAccId;
      }

      const plan = await appStore.finance.createInstallment({
        user_id: req.currentUser!.id,
        account_id: resolvedAccountId,
        description: cleanDesc,
        total_amount: Number(totalAmount.toFixed(2)),
        installments_count: count,
        paid_installments: paid,
        interest_rate: interest,
        start_date:
          start_date && isValidIsoDateOnly(String(start_date).trim())
            ? String(start_date).trim()
            : new Date().toISOString().split("T")[0],
      });
      return res.status(201).json(plan);
    })
  );

  financeRouter.patch(
    "/installments/:plan_id/pay",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const planId = parsePositiveInt(req.params.plan_id, "plan_id");
      const plan = await appStore.finance.findInstallmentById(planId);
      if (!plan) {
        return res.status(404).json({ detail: "Plan de cuotas no encontrado." });
      }
      if (plan.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes acceso a este plan de cuotas." });
      }
      if (plan.paid_installments >= plan.installments_count) {
        return res.status(400).json({ detail: "Este plan de cuotas ya fue saldado." });
      }

      const updated = await appStore.finance.updateInstallmentPaid(planId, plan.paid_installments + 1);
      return res.json(updated);
    })
  );

  financeRouter.delete(
    "/installments/:plan_id",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const planId = parsePositiveInt(req.params.plan_id, "plan_id");
      const plan = await appStore.finance.findInstallmentById(planId);
      if (!plan) {
        return res.status(404).json({ detail: "Plan de cuotas no encontrado." });
      }
      if (plan.user_id !== req.currentUser!.id) {
        return res.status(403).json({ detail: "No tienes permiso para eliminar este plan." });
      }
      await appStore.finance.deleteInstallment(planId);
      return res.json({ message: "Plan de cuotas eliminado." });
    })
  );

  financeRouter.get(
    "/installments/projections",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      if (getEffectivePlan(req.currentUser!) === "free") {
        return sendPlanUpgradeError(
          res,
          "pro",
          "finance_installment_projections",
          "Las proyecciones de cuotas a 6 meses están disponibles en Kawsay Pro."
        );
      }
      const plans = await appStore.finance.findInstallmentsByUserId(req.currentUser!.id);
      const monthNames = [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov",
        "Dic",
      ];
      const now = new Date();
      const projections: Array<{
        month: string;
        label: string;
        total_due: number;
        active_plans: number;
        items: Array<{
          plan_id: number;
          description: string;
          installment_number: number;
          installments_count: number;
          amount: number;
        }>;
      }> = [];

      for (let offset = 0; offset < 6; offset++) {
        const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
        const items: Array<{
          plan_id: number;
          description: string;
          installment_number: number;
          installments_count: number;
          amount: number;
        }> = [];

        for (const p of plans) {
          const remaining = p.installments_count - p.paid_installments;
          if (offset < remaining) {
            const factor = p.interest_rate > 0 ? 1 + p.interest_rate / 100 : 1;
            const monthlyAmount = Number(((p.total_amount * factor) / p.installments_count).toFixed(2));
            items.push({
              plan_id: p.id,
              description: p.description,
              installment_number: p.paid_installments + offset + 1,
              installments_count: p.installments_count,
              amount: monthlyAmount,
            });
          }
        }

        const totalDue = Number(items.reduce((acc, i) => acc + i.amount, 0).toFixed(2));
        if (items.length > 0 || offset === 0) {
          projections.push({
            month: ym,
            label,
            total_due: totalDue,
            active_plans: items.length,
            items,
          });
        }
      }

      return res.json(projections);
    })
  );

  app.use("/finance", financeRouter);

  // ==========================================
  // KAWSAY AI COPILOT ROUTES (/ai)
  // ==========================================
  const aiRouter = express.Router();

  aiRouter.post(
    "/suggest-meals",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = req.currentUser!.id;
      const effectivePlan = getEffectivePlan(req.currentUser!);
      const usageDate = new Date().toISOString().split("T")[0];
      if (effectivePlan === "free") {
        const usedToday = await appStore.aiUsage.getDailyCount(userId, usageDate);
        if (usedToday >= 2) {
          return sendPlanUpgradeError(
            res,
            "pro",
            "ai_copilot_daily_limit",
            "Has utilizado tus 2 consultas gratuitas de hoy con el Copiloto IA. Mejora a Kawsay Pro para acceso ilimitado."
          );
        }
      }

      const dateStr = req.body?.date
        ? String(req.body.date).trim()
        : usageDate;
      if (!isValidIsoDateOnly(dateStr)) {
        return res.status(400).json({ detail: "Formato de fecha inválido (YYYY-MM-DD)." });
      }

      const rawMealType = req.body?.meal_type ? String(req.body.meal_type).trim() : null;
      const preferredMealType =
        rawMealType && VALID_MEAL_TYPES.has(rawMealType) ? (rawMealType as MealSlot) : null;
      const preferenceNote = req.body?.preference ? String(req.body.preference).trim().slice(0, 240) : null;

      const [mealsResponse, profile, foods, assessments] = await Promise.all([
        buildMealsResponseForUser(userId, dateStr),
        appStore.profiles.findByUserId(userId),
        appStore.foods.findAll(),
        appStore.assessments.findByPatientId(userId),
      ]);

      const latestAssessment = assessments[0] ?? null;
      const results = latestAssessment
        ? await appStore.assessments.findResultsByAssessmentIds([latestAssessment.id])
        : [];
      const latestResult = results[0] ?? null;

      try {
        const result = await suggestMealsForRemainingMacros({
          profile,
          consumedToday: mealsResponse.day_total_macros,
          foods,
          latestResult,
          preferredMealType,
          preferenceNote,
        });
        if (effectivePlan === "free") {
          await appStore.aiUsage.incrementDailyCount(userId, usageDate);
        }
        return res.json(result);
      } catch (err) {
        if (err instanceof AiCopilotUpstreamError) {
          return res.status(502).json({ detail: err.message });
        }
        throw err;
      }
    })
  );

  aiRouter.post(
    "/plan-day",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const userId = req.currentUser!.id;
      const effectivePlan = getEffectivePlan(req.currentUser!);
      const usageDate = new Date().toISOString().split("T")[0];
      if (effectivePlan === "free") {
        const usedToday = await appStore.aiUsage.getDailyCount(userId, usageDate);
        if (usedToday >= 2) {
          return sendPlanUpgradeError(
            res,
            "pro",
            "ai_copilot_daily_limit",
            "Has utilizado tus 2 consultas gratuitas de hoy con el Copiloto IA. Mejora a Kawsay Pro para acceso ilimitado."
          );
        }
      }

      const dateStr = req.body?.date
        ? String(req.body.date).trim()
        : usageDate;
      if (!isValidIsoDateOnly(dateStr)) {
        return res.status(400).json({ detail: "Formato de fecha inválido (YYYY-MM-DD)." });
      }

      const [userTasks, focusSessions, mealsResponse, profile, assessments] = await Promise.all([
        appStore.tasks.findByUserId(userId),
        appStore.tasks.findFocusSessionsByUserId(userId),
        buildMealsResponseForUser(userId, dateStr),
        appStore.profiles.findByUserId(userId),
        appStore.assessments.findByPatientId(userId),
      ]);

      const pendingTasks = userTasks.filter((t) => !t.completed);
      const todayFocusMinutes = focusSessions
        .filter((s) => s.date === dateStr)
        .reduce((sum, s) => sum + s.minutes, 0);
      const latestAssessment = assessments[0] ?? null;
      const results = latestAssessment
        ? await appStore.assessments.findResultsByAssessmentIds([latestAssessment.id])
        : [];
      const latestResult = results[0] ?? null;

      try {
        const plan = await generateDailyFocusPlan({
          profile,
          pendingTasks,
          consumedToday: mealsResponse.day_total_macros,
          latestAssessment,
          latestResult,
          todayFocusMinutes,
        });
        if (effectivePlan === "free") {
          await appStore.aiUsage.incrementDailyCount(userId, usageDate);
        }
        return res.json(plan);
      } catch (err) {
        if (err instanceof AiCopilotUpstreamError) {
          return res.status(502).json({ detail: err.message });
        }
        throw err;
      }
    })
  );

  app.use("/ai", aiRouter);

  // ==========================================
  // BILLING & SUBSCRIPTION ROUTES (/billing)
  // ==========================================
  const billingRouter = express.Router();

  billingRouter.get(
    "/status",
    requireAuth,
    asyncHandler(async (req: AuthRequest, res) => {
      const user = req.currentUser!;
      const effectivePlan = getEffectivePlan(user);
      const todayStr = new Date().toISOString().split("T")[0];
      const aiUsedToday = await appStore.aiUsage.getDailyCount(user.id, todayStr);
      return res.json({
        plan: user.plan,
        effective_plan: effectivePlan,
        plan_status: user.plan_status,
        plan_expires_at: user.plan_expires_at,
        ai_used_today: aiUsedToday,
        ai_daily_limit: effectivePlan === "free" ? 2 : null,
      });
    })
  );

  billingRouter.post(
    "/activate-trial",
    requireAuth,
    preventDemoMutation,
    asyncHandler(async (req: AuthRequest, res) => {
      const user = req.currentUser!;
      const effectivePlan = getEffectivePlan(user);
      if (effectivePlan !== "free" || user.plan_expires_at !== null) {
        return res.status(400).json({
          detail: "Tu cuenta ya utilizó la prueba gratuita o cuenta con un plan activo.",
        });
      }

      const requestedPlan = req.body?.plan;
      let targetPlan: UserPlan = user.role === "nutritionist" ? "clinical" : "pro";
      if (requestedPlan === "pro" || requestedPlan === "clinical") {
        targetPlan = requestedPlan;
      }

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const updated = await appStore.users.update(user.id, {
        plan: targetPlan,
        plan_status: "trialing",
        plan_expires_at: expiresAt,
      });

      return res.json({
        message:
          targetPlan === "clinical"
            ? "¡Prueba gratuita de 7 días de Kawsay Clínico activada!"
            : "¡Prueba gratuita de 7 días de Kawsay Pro activada!",
        user: sanitizeUser(updated!),
      });
    })
  );

  app.use("/billing", billingRouter);

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ detail: err.message });
    }
    console.error("Unhandled API error:", err);
    return res.status(500).json({ detail: "Error interno del servidor." });
  });

  // ==========================================
  // FRONTEND SERVING (Vite dev middleware or built dist)
  // ==========================================
  const frontendRoot = path.resolve(__dirname, "frontend");
  const frontendDist = path.resolve(frontendRoot, "dist");

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root: frontendRoot,
      configFile: path.resolve(frontendRoot, "vite.config.ts"),
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.use((_req, res) => {
      res.sendFile(path.resolve(frontendDist, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
