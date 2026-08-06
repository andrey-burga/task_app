import { api } from '../../../api/client';

export const assessmentService = {
  // Obtener perfil del paciente
  async getProfile(patientId: number | string) {
    const response = await api.get(`/profile/${patientId}`);
    return response.data;
  },

  // Actualizar perfil del paciente
  async updateProfile(patientId: number | string, payload: {
    age: number | null;
    sex: string;
    activity_level: string;
    goal: string;
  }) {
    const response = await api.patch(`/profile/${patientId}`, payload);
    return response.data;
  },

  // Guardar evaluación antropométrica completa
  async createAssessment(payload: unknown) {
    const response = await api.post('/assessments/', payload);
    return response.data;
  }
};