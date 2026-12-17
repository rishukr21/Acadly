import api from './api';

export const subjectService = {
  getAll: async (params = {}) => {
    return api.get('/subjects', { params });
  },

  getById: async (id) => {
    return api.get(`/subjects/${id}`);
  },

  create: async (data) => {
    return api.post('/subjects', data);
  },

  update: async (id, data) => {
    return api.patch(`/subjects/${id}`, data);
  },

  remove: async (id) => {
    return api.delete(`/subjects/${id}`);
  },
};
