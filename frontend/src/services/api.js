const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

export const SESSION_EXPIRED_EVENT = 'avocafresh:session-expired';

function routeToForbidden() {
  if (typeof window === 'undefined' || window.location.pathname === '/forbidden') return;
  window.history.replaceState(window.history.state, '', '/forbidden');
  window.dispatchEvent(new PopStateEvent('popstate'));
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (response.status === 204) return { success: true, data: null };

  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      // Fall through to the stable error envelope below.
    }
  }

  let message = response.statusText || 'Unexpected server response';
  try {
    const text = await response.text();
    if (text.trim()) message = text.trim().slice(0, 300);
  } catch {
    // A response body is optional; status information remains useful.
  }

  return {
    success: false,
    error: { code: 'INVALID_RESPONSE', message },
  };
}

async function request(method, url, data, config = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...config.headers },
    credentials: 'include',
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    ...config,
  });
  const payload = await parseResponse(response);

  if (response.status === 401 && url !== '/auth/me' && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
  } else if (response.status === 403) {
    routeToForbidden();
  }

  return payload;
}

const api = {
  get: (url, config = {}) => request('GET', url, undefined, config),
  post: (url, data, config = {}) => request('POST', url, data, config),
  patch: (url, data, config = {}) => request('PATCH', url, data, config),
  delete: (url, config = {}) => request('DELETE', url, undefined, config),
};

export default api;
