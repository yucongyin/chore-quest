const BASE = '/api';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Tickets
  tickets: {
    list:    (q = {}) => req('GET', `/tickets?${new URLSearchParams(q)}`),
    get:     (id)     => req('GET', `/tickets/${id}`),
    create:  (data)   => req('POST', '/tickets', data),
    update:  (id, d)  => req('PUT', `/tickets/${id}`, d),
    delete:  (id)     => req('DELETE', `/tickets/${id}`),
    comment: (id, d)  => req('POST', `/tickets/${id}/comments`, d),
  },
  // Users
  users: {
    list:   ()       => req('GET', '/users'),
    create: (data)   => req('POST', '/users', data),
    update: (id, d)  => req('PUT', `/users/${id}`, d),
    delete: (id)     => req('DELETE', `/users/${id}`),
  },
  // Categories
  categories: {
    list:   () => req('GET', '/categories'),
    create: (data) => req('POST', '/categories', data),
    delete: (id)   => req('DELETE', `/categories/${id}`),
  },
  // Reports
  reports: {
    overview: () => req('GET', '/reports/overview'),
    weekly:   () => req('GET', '/reports/weekly'),
    monthly:  () => req('GET', '/reports/monthly'),
    annual:   () => req('GET', '/reports/annual'),
  },
};
