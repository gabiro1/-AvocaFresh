import api from './api';
import { NOTIFICATIONS_CHANGED_EVENT } from './selfService';

const query = (params = {}) => {
  const value = new URLSearchParams();
  Object.entries(params).forEach(([key, item]) => {
    if (item !== undefined && item !== null && item !== '') value.set(key, item);
  });
  const suffix = value.toString();
  return suffix ? `?${suffix}` : '';
};

export const accountService = {
  getProfile: () => api.get('/account/profile'),
  getOverview: () => api.get('/account/overview'),
  updateProfile: ({ email: _readOnlyEmail, ...data }) => api.patch('/account/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  getRequests: (params) => api.get(`/account/requests${query(params)}`),
  getRequest: (id) => api.get(`/account/requests/${encodeURIComponent(id)}`),
  getNotifications: (params) => api.get(`/account/notifications${query(params)}`),
  markNotificationRead: async (id) => { const response = await api.patch(`/account/notifications/${encodeURIComponent(id)}/read`); if (response.success) window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT)); return response; },
  markAllNotificationsRead: async () => { const response = await api.patch('/account/notifications/read-all'); if (response.success) window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT)); return response; },
};
