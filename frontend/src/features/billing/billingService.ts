import { api } from "../../api/client";
import type { UserPlan, UserPlanStatus, UserResponse } from "../../types/profile";

export interface BillingStatusResponse {
  plan: UserPlan;
  effective_plan: UserPlan;
  plan_status: UserPlanStatus;
  plan_expires_at: string | null;
  ai_used_today: number;
  ai_daily_limit: number | null;
}

export interface ActivateTrialResponse {
  message: string;
  user: UserResponse;
}

export const billingService = {
  async getStatus(): Promise<BillingStatusResponse> {
    const response = await api.get<BillingStatusResponse>("/billing/status");
    return response.data;
  },

  async activateTrial(plan: "pro" | "clinical"): Promise<ActivateTrialResponse> {
    const response = await api.post<ActivateTrialResponse>("/billing/activate-trial", { plan });
    return response.data;
  },
};
