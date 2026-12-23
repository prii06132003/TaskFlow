const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

/**
 * Shared fetch wrapper for all TaskFlow REST API calls.
 * Centralizes headers, JSON parsing, and user-friendly error messages.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = { ...options };

  if (config.body !== undefined) {
    config.headers = {
      'Content-Type': 'application/json',
      ...config.headers,
    };
    config.body = JSON.stringify(config.body);
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      `Cannot reach the TaskFlow backend at ${API_BASE_URL}. Make sure the backend server is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Response had no valid JSON body
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

/**
 * Fetches tasks matching optional search, status, priority, and sort parameters.
 */
export async function fetchTasks({ search = '', status = 'All', priority = 'All', sort = 'newest' } = {}) {
  const params = new URLSearchParams();

  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'All') params.set('status', status);
  if (priority && priority !== 'All') params.set('priority', priority);
  if (sort) params.set('sort', sort);

  const queryString = params.toString();
  const result = await request(`/tasks${queryString ? `?${queryString}` : ''}`);
  return result.data || [];
}

/**
 * Fetches summary statistics computed by the backend from MongoDB.
 */
export async function fetchTaskStats() {
  const result = await request('/tasks/stats');
  return result.data;
}

/**
 * Creates a new task in MongoDB via POST /api/tasks.
 */
export async function createTask(payload) {
  const result = await request('/tasks', {
    method: 'POST',
    body: payload,
  });
  return result.data;
}

/**
 * Updates an existing task via PUT /api/tasks/:id.
 */
export async function updateTask(id, payload) {
  const result = await request(`/tasks/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return result.data;
}

/**
 * Deletes a task via DELETE /api/tasks/:id.
 */
export async function deleteTask(id) {
  const result = await request(`/tasks/${id}`, {
    method: 'DELETE',
  });
  return result.data;
}
