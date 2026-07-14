import api from './api';
import { buildQuery } from './query';

export const wasteCollectionService = {
  getAll: (params) => api.get(`/waste-collections?${buildQuery(params)}`),
  create: (data) => api.post('/waste-collections', data),
};
