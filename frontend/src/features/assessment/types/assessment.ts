// types/assessment.ts

import type { UserProfileData } from "../../profile/types/profile";

export interface Measurement {
  weight: number;
  height: number;
  heart_rate?: number;
  systolic_pressure?: number;
  diastolic_pressure?: number;
}

export interface Skinfolds {
  triceps?: number;
  biceps?: number;
  subscapular?: number;
  suprailiac?: number;
  abdominal?: number;
  thigh?: number;
  calf?: number;
  chest?: number;
  iliac_crest?: number;
  axilla?: number;
}

export interface Perimeters {
  waist?: number;
  neck?: number;
  arm_flexed?: number;
  calf?: number;
  shoulder?: number;
  chest?: number;
  abdomen?: number;
  hip?: number;
}

export interface SomatotypeDetails {
  endomorphy: number;
  mesomorphy: number;
  ectomorphy: number;
  somatochart_x: number;
  somatochart_y: number;
  classification: string;
}

export interface Assessment {
  id: number;
  measured_at?: string;
  notes?: string;
  recommendations?: string;
  next_visit?: string;
  measurements?: Measurement;
  skinfolds?: Skinfolds;
  perimeters?: Perimeters;
  somatotype_details?: SomatotypeDetails;
}

export interface AssessmentFull {
  id: number;
  patient_id: number;
  measured_at: string;
  patient?: PatientInfo;
  measurements?: | undefined;
  skinfolds?: | undefined;
  perimeters?: | undefined;
  breadth?: | undefined;
}

export interface PatientInfo {
  id: number | string;
  username: string;
  email: string;
  profile?: UserProfileData | null;
}

export interface MeasurementsData {
  weight: number | '';
  height: number | '';
  heart_rate: number | '';
  systolic_pressure: number | '';
  diastolic_pressure: number | '';
  [key: string]: number | '';
}

export interface EquipmentSelection {
  hasBia: boolean;
  hasSkinfoldCaliper: boolean;
  hasAnthropometricTape: boolean;
  hasPachymeter: boolean;
  hasStadiometer: boolean;
  hasScale: boolean;
}

export interface SkinfoldsData {
  triceps: number | '';
  biceps: number | '';
  subscapular: number | '';
  chest: number | '';
  axilla: number | '';
  iliac_crest: number | '';
  suprailiac: number | '';
  abdominal: number | '';
  thigh: number | '';
  calf: number | '';
  [key: string]: number | '';
}

export interface PerimetersData {
  neck: number | '';
  shoulder: number | '';
  chest: number | '';
  waist: number | '';
  abdomen: number | '';
  hip: number | '';
  arm_relaxed: number | '';
  arm_flexed: number | '';
  forearm: number | '';
  thigh: number | '';
  calf: number | '';
  [key: string]: number | '';
}

export interface BreadthsData {
  humerus: number | '';
  femur: number | '';
  wrist: number | '';
  ankle: number | '';
  biacromial: number | '';
  biiliocristal: number | '';
  [key: string]: number | '';
}

export interface AssessmentFormData {
  patient_id: string | number;
  nutritionist_id: string | number;
  notes: string;
  recommendations: string;
  next_visit: string;
  equipment: EquipmentSelection;
  measurements: MeasurementsData;
  skinfolds: SkinfoldsData;
  perimeters: PerimetersData;
  breadth: BreadthsData;
}

export interface AssessmentFormProps {
  patientId: string | number;
  patientData?: PatientInfo;
  nutritionistId: string | number;
  onSubmit: (data: unknown) => void;
  onCancel?: () => void;
  onProfileUpdated?: () => void;
}
