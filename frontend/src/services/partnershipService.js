import api from './api'; import { buildQuery } from './query';
export const partnershipService={getAll:(p)=>api.get(`/partnerships?${buildQuery(p)}`),getById:(id)=>api.get(`/partnerships/${id}`),create:(data)=>api.post('/partnerships',data),updateStatus:(id,status)=>api.patch(`/partnerships/${id}/status`,{status})};
