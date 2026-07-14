import api from './api';
import { buildQuery } from './query';

export const customerService = {
  getAll: (params) => api.get(`/customers?${buildQuery(params)}`),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
};
