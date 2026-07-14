import api from './api';
import { buildQuery } from './query';
const query = (params = {}) => { const value = buildQuery(params); return value ? `?${value}` : ''; };
export const NOTIFICATIONS_CHANGED_EVENT = 'avocafresh:notifications-changed';
export const selfService = {
  getProfile: () => api.get('/self/profile'),
  updateProfile: (data) => api.patch('/self/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
  getNotifications: (params) => api.get(`/self/notifications${query(params)}`),
  getUnreadCount: () => api.get('/self/notifications/unread-count'),
  markNotificationRead: (id) => api.patch(`/self/notifications/${encodeURIComponent(id)}/read`),
  markAllNotificationsRead: () => api.patch('/self/notifications/read-all'),
};
