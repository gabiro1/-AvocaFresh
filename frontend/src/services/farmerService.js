import api from './api';
import { buildQuery } from './query';

export const farmerService = {
  getAll: (params) => api.get(`/farmers?${buildQuery(params)}`),
  getById: (id) => api.get(`/farmers/${id}`),
  create: (data) => api.post('/farmers', data),
};
