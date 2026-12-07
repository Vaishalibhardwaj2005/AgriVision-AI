const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_KEY = 'agrivision_token';

/**
 * Error raised for failed API requests, carrying HTTP status, optional payload data, and field errors.
 */
export class ApiClientError extends Error {
  constructor(message, { status = 500, errors = [], data = null } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

/**
 * Performs a JSON or FormData request against the backend API and unwraps `{ success, data }`.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  const authToken = token ?? localStorage.getItem(TOKEN_KEY);
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiClientError('Unable to reach the server. Please check that the backend is running.', { status: 0 });
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    const fallbackMsg = !payload && response.status >= 500
      ? 'Backend API is unavailable (port 5000). Please ensure the backend server is running.'
      : `Request failed (${response.status})`;
    throw new ApiClientError(payload?.message || fallbackMsg, {
      status: response.status,
      errors: Array.isArray(payload?.errors) ? payload.errors : [],
      data: payload?.data ?? null,
    });
  }

  return payload;
}

/**
 * Normalizes locally served `/uploads/...` URLs so they load cleanly through Vite proxy or direct host.
 */
export function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://localhost:5000/uploads/')) {
    return url.replace('http://localhost:5000', '');
  }
  return url;
}
