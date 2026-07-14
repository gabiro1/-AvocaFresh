import api from './api';
import { buildQuery } from './query';

export const batchService = {
  getAll: (params) => api.get(`/batches?${buildQuery(params)}`),
  getById: (id) => api.get(`/batches/${id}`),
  getQualityTests: (params) => api.get(`/batches/quality-tests?${buildQuery(params)}`),
  create: (data) => api.post('/batches', data),
  update: (id, data) => api.patch(`/batches/${id}`, data),
  addQualityTest: (id, data) => api.post(`/batches/${id}/quality-tests`, data),
};
