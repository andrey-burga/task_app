import { api } from "../../../api/client";
import type { Assessment } from "../types/assessment";
import type { AssessmentResultData } from "../components/ResultsSummary";

export interface DynamicReportResponse {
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
    bmi_classification: string;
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
    risk_level: "Bajo" | "Elevado" | "Indeterminado";
  };
  somatotype: {
    endomorphy: number;
    mesomorphy: number;
    ectomorphy: number;
    somatochart_x: number;
    somatochart_y: number;
    classification: string;
  };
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
  notes: string | null;
  recommendations: string | null;
}

export const assessmentService = {
  async getProfile(patientId: number | string) {
    const response = await api.get(`/profile/${patientId}`);
    return response.data;
  },

  async updateProfile(
    patientId: number | string,
    payload: {
      age: number | null;
      sex: string;
      activity_level: string;
      goal: string;
    }
  ) {
    const response = await api.patch(`/profile/${patientId}`, payload);
    return response.data;
  },

  async createAssessment(payload: unknown) {
    const response = await api.post("/assessments/", payload);
    return response.data;
  },

  async getPatientAssessments(patientId: number | string): Promise<Assessment[]> {
    const response = await api.get<Assessment[]>(`/assessments/patient/${patientId}`);
    return response.data;
  },

  async getPatientResults(
    patientId: number | string
  ): Promise<Array<AssessmentResultData & { assessment_id: number }>> {
    const response = await api.get<Array<AssessmentResultData & { assessment_id: number }>>(
      `/assessments/patient/${patientId}/results`
    );
    return response.data;
  },

  async getFullReport(
    patientId: number | string,
    assessmentId?: number
  ): Promise<DynamicReportResponse> {
    const response = await api.get<DynamicReportResponse>(
      `/assessments/patient/${patientId}/full-report`,
      {
        params: assessmentId ? { assessment_id: assessmentId } : undefined,
      }
    );
    return response.data;
  },

  async downloadPdfReport(
    patientId: number | string,
    patientName: string,
    assessmentId?: number
  ): Promise<void> {
    try {
      const response = await api.get(`/assessments/patient/${patientId}/pdf-report`, {
        params: assessmentId ? { assessment_id: assessmentId } : undefined,
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const safeName = patientName.replace(/\s+/g, "_");
      link.setAttribute(
        "download",
        `Reporte_ISAK_${safeName}${assessmentId ? `_${assessmentId}` : ""}.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: unknown } };
      if (errObj?.response?.data instanceof Blob) {
        try {
          const text = await errObj.response.data.text();
          errObj.response.data = JSON.parse(text);
        } catch {
          // Keep original error if blob is not JSON
        }
      }
      throw err;
    }
  },
};