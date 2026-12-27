const DEFAULT_LOCAL_API_URL = import.meta.env?.DEV ? '/api' : 'http://localhost:5000/api';

const resolveApiBaseUrl = () => {
  const configured = import.meta.env?.VITE_API_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return DEFAULT_LOCAL_API_URL;
};

export const API_BASE_URL = resolveApiBaseUrl();

const ADMIN_TOKEN_KEY = 'portfolio_admin_token';
const ADMIN_EXP_KEY = 'portfolio_admin_expires_at';

export const getStoredAdminToken = () => {
  if (typeof window === 'undefined') return '';
  const token = window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  const expiresAtRaw = window.sessionStorage.getItem(ADMIN_EXP_KEY);

  if (!token) return '';
  if (expiresAtRaw) {
    const expiresAtMs = Number(expiresAtRaw) * 1000;
    if (Number.isFinite(expiresAtMs) && Date.now() >= expiresAtMs) {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      window.sessionStorage.removeItem(ADMIN_EXP_KEY);
      return '';
    }
  }
  return token;
};

export const setStoredAdminToken = (token, expiresAt) => {
  if (typeof window === 'undefined') return;
  if (token) {
    window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    if (expiresAt) {
      window.sessionStorage.setItem(ADMIN_EXP_KEY, String(expiresAt));
    }
  } else {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    window.sessionStorage.removeItem(ADMIN_EXP_KEY);
  }
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
};

const requestJson = async (path, options = {}) => {
  const { token, headers = {}, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.success === false) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.code = payload?.error?.code || 'API_ERROR';
    err.details = payload?.error?.details;
    throw err;
  }

  return payload;
};

export const fetchPublicPortfolio = async () => {
  const payload = await requestJson('/portfolio', { method: 'GET' });
  return payload.data;
};

export const submitContactMessage = async ({ name, email, subject, message }) => {
  const payload = await requestJson('/contact', {
    method: 'POST',
    body: JSON.stringify({ name, email, subject, message }),
  });
  return payload;
};

export const fetchAdditionChallenge = async () => {
  const payload = await requestJson('/auth/challenge', { method: 'GET' });
  return payload.data;
};

export const loginAdminAccount = async ({
  email,
  password,
  challengeToken,
  additionAnswer,
  website = '',
}) => {
  const payload = await requestJson('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, challengeToken, additionAnswer, website }),
  });
  return payload.data;
};

export const fetchCurrentAdmin = async (token) => {
  const payload = await requestJson('/auth/me', {
    method: 'GET',
    token,
  });
  return payload.data.admin;
};

export const fetchAdminPortfolio = async (token) => {
  const payload = await requestJson('/admin/portfolio', {
    method: 'GET',
    token,
  });
  return payload.data;
};

export const saveAdminSiteContent = async (token, siteContent) => {
  const payload = await requestJson('/admin/portfolio', {
    method: 'PUT',
    token,
    body: JSON.stringify(siteContent),
  });
  return payload.data;
};

export const createAdminProject = async (token, project) => {
  const payload = await requestJson('/admin/projects', {
    method: 'POST',
    token,
    body: JSON.stringify(project),
  });
  return payload.data.project;
};

export const updateAdminProject = async (token, id, project) => {
  const payload = await requestJson(`/admin/projects/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(project),
  });
  return payload.data.project;
};

export const deleteAdminProject = async (token, id) => {
  const payload = await requestJson(`/admin/projects/${id}`, {
    method: 'DELETE',
    token,
  });
  return payload.data;
};

export const fetchAdminMessages = async (token, limit = 50) => {
  const payload = await requestJson(`/admin/messages?limit=${limit}`, {
    method: 'GET',
    token,
  });
  return payload.data.messages;
};

export const deleteAdminMessage = async (token, id) => {
  const payload = await requestJson(`/admin/messages/${id}`, {
    method: 'DELETE',
    token,
  });
  return payload.data;
};

export const uploadAdminMedia = async (token, file, kind = 'general') => {
  const formData = new FormData();
  formData.append('kind', kind);
  formData.append('file', file);

  const payload = await requestJson('/admin/upload', {
    method: 'POST',
    token,
    body: formData,
  });

  return payload.data;
};
