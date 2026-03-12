const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.example.com';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    throw new Error('No se pudo completar la solicitud segura.');
  }

  return response.json();
}

export const api = {
  signIn(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  signUp(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  fetchProjects() {
    return request('/projects');
  }
};
