import api from './api';
export const userService = {
  list: (query) => api.get(`/users?${new URLSearchParams(Object.entries(query).filter(([, value]) => value !== '' && value != null))}`),
  detail: (id) => api.get(`/users/${id}`),
  invite: (data) => api.post('/users/invite', data),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  updateStatus: (id, status) => api.patch(`/users/${id}/status`, { status }),
};
