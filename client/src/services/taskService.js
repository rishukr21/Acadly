import api from './api';
import { toLocalDateStr, toLocalTimeStr } from '../utils/dateUtils';

export const taskService = {
  getAll: async (params = {}) => {
    return api.get('/tasks', {
      params: {
        ...params,
        clientDate: toLocalDateStr(),
        clientTime: toLocalTimeStr(),
      },
    });
  },

  create: async (data) => api.post('/tasks', data),
  update: async (id, data) => api.patch(`/tasks/${id}`, data),
  remove: async (id) => api.delete(`/tasks/${id}`),
};
