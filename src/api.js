const BASE = import.meta.env.VITE_API_URL || '';
const KEY = 'wms_session';

export function loadSession() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function saveSession(s) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY);
}

async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const session = loadSession();
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && !path.startsWith('/api/auth')) {
    saveSession(null);
    window.location.assign('/login');
    throw new Error('Your session expired. Log in again.');
  }
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (b) => request('/api/auth/login', { method: 'POST', body: b }),
  grid: () => request('/api/grid'),
  engines: (q = '') => request(`/api/engines?q=${encodeURIComponent(q)}`),
  engine: (serial) => request(`/api/engines/${encodeURIComponent(serial)}`),
  logs: (limit = 200) => request(`/api/logs?limit=${limit}`),
  suggest: () => request('/api/placement/suggest'),
  place: (b) => request('/api/placement', { method: 'POST', body: b }),
  today: () => request('/api/delivery/today'),
  addDelivery: (b) => request('/api/delivery', { method: 'POST', body: b }),
  uploadDelivery: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/delivery/upload', { method: 'POST', form });
  },
  removeDelivery: (id) => request(`/api/delivery/${id}`, { method: 'DELETE' }),
  confirmDelivery: () => request('/api/delivery/confirm', { method: 'POST' }),
  plan: (serial) => request(`/api/delivery/${encodeURIComponent(serial)}/plan`),
  dispatch: (serial) => request(`/api/delivery/${encodeURIComponent(serial)}/dispatch`, { method: 'POST' }),
  trackingEvent: (b) => request('/api/tracking/event', { method: 'POST', body: b }),
  users: () => request('/api/users'),
  createUser: (b) => request('/api/users', { method: 'POST', body: b }),
  setUserActive: (id, value) => request(`/api/users/${id}/active?value=${value}`, { method: 'PUT' }),
};
