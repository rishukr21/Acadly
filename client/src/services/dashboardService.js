import api from './api';
import { toLocalDateStr, toLocalTimeStr } from '../utils/dateUtils';

export const dashboardService = {
  getSummary: async () => {
    return api.get('/dashboard/summary', {
      params: {
        clientDate: toLocalDateStr(),
        clientTime: toLocalTimeStr(),
      },
    });
  },
};
