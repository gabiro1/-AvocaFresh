import api from './api';
import { buildQuery } from './query';

export const requestService = {
  getAll: (params) => api.get(`/product-requests?${buildQuery(params)}`),
  getById: (id) => api.get(`/product-requests/${id}`),
  create: (data) => api.post('/product-requests', data),
  updateStatus: (id, data) => api.patch(`/product-requests/${id}/status`, data),
  addNote: (id, data) => api.post(`/product-requests/${id}/notes`, data),
};
