// TypeScript Interfaces alineadas con tu backend




export interface PatientDetailViewProps {
  patientId: number | string;
  patientName: string;
  onBack: () => void;
  onNewAssessment: (patientId: number | string, patientName: string) => void;
}
