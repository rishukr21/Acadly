import api from './api';

export const examService = {
  getAll: async (params = {}) => api.get('/exams', { params }),
  create: async (data) => api.post('/exams', data),
  update: async (id, data) => api.patch(`/exams/${id}`, data),
  remove: async (id) => api.delete(`/exams/${id}`),
};
