import api from './api';
import { buildQuery } from './query';

export const impactService = {
  getPublic: () => api.get('/impact'),
  getAll: (params) => api.get(`/impact/all?${buildQuery(params)}`),
  create: (data) => api.post('/impact', data),
};
