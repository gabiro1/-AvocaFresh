import api from './api';

export const settingsService = {
  getAll: () => api.get('/settings'),
  getGroup: (group) => api.get(`/settings/${encodeURIComponent(group)}`),
  updateMany: (settings) => api.put('/settings', { settings }),
  resetDefaults: () => api.post('/settings/reset'),
};
