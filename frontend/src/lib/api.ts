const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get token from localStorage
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// API request helper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authAPI = {
  login: async (username: string, password: string) => {
    const data = await apiRequest<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },
  register: async (username: string, name: string, password: string, email?: string) => {
    const data = await apiRequest<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, name, password, email }),
    });
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },
  me: async () => {
    return apiRequest<{ user: any }>('/auth/me');
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Items API
export const itemsAPI = {
  getAll: async (params?: { category?: string; search?: string }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return apiRequest<{ items: any[] }>(`/items${queryString}`);
  },
  getById: async (id: string) => {
    return apiRequest<{ item: any }>(`/items/${id}`);
  },
  create: async (item: any) => {
    return apiRequest<{ message: string; item: any }>('/items', {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },
  update: async (id: string, updates: any) => {
    return apiRequest<{ message: string; item: any }>(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },
  delete: async (id: string) => {
    return apiRequest<{ message: string }>(`/items/${id}`, {
      method: 'DELETE',
    });
  },
};

// Upload API
export const uploadAPI = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = getToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  },
  uploadImages: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));

    const token = getToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/upload/images`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  },
};

// Settings API
export const settingsAPI = {
  get: async () => {
    return apiRequest<{ settings: any }>('/settings');
  },
  update: async (updates: any) => {
    return apiRequest<{ message: string }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },
};

// Finance API
export const financeAPI = {
  getAll: async () => {
    return apiRequest<{ transactions: any[] }>('/finance');
  },
  create: async (transaction: any) => {
    return apiRequest<{ message: string; transaction: any }>('/finance', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });
  },
  delete: async (id: string) => {
    return apiRequest<{ message: string }>(`/finance/${id}`, {
      method: 'DELETE',
    });
  },
};

