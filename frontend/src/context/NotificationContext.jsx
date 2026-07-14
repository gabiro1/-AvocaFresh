import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { NOTIFICATIONS_CHANGED_EVENT, selfService } from '../services/selfService';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const requestGeneration = useRef(0);
  const userId = user?.id;
  const refresh = useCallback(async () => {
    const generation = ++requestGeneration.current;
    if (!userId) { setUnreadCount(0); return; }
    try {
      const response = await selfService.getUnreadCount();
      if (generation === requestGeneration.current && response.success) setUnreadCount(response.data.unreadCount);
    } catch {
      // Badge refresh is non-blocking; notification pages retain their errors.
    }
  }, [userId]);
  useEffect(() => { requestGeneration.current += 1; void refresh(); }, [refresh]);
  useEffect(() => { window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh); return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh); }, [refresh]);
  useEffect(() => {
    if (!userId) return undefined;
    let timer;
    const stopPolling = () => { if (timer) { window.clearInterval(timer); timer = undefined; } };
    const startPolling = () => { stopPolling(); if (document.visibilityState === 'visible') timer = window.setInterval(() => { void refresh(); }, 60_000); };
    const onFocus = () => { if (document.visibilityState === 'visible') void refresh(); };
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') { void refresh(); startPolling(); } else stopPolling(); };
    startPolling();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => { stopPolling(); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onVisibilityChange); };
  }, [refresh, userId]);
  return <NotificationContext.Provider value={{ unreadCount, refresh }}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const value = useContext(NotificationContext);
  if (!value) throw new Error('useNotifications must be used within NotificationProvider');
  return value;
}
