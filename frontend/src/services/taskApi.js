const API_BASE_URL = (
  (typeof import.meta.env !== 'undefined' && import.meta.env.VITE_API_URL)
    ? import.meta.env.VITE_API_URL
    : 'http://localhost:5000/api'
).replace(/\/+$/, '');

export function validateEnvelope(result) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error('The server returned an invalid response.');
  }
  if (!Object.prototype.hasOwnProperty.call(result, 'data')) {
    throw new Error('The server response is missing data.');
  }
  return result.data;
}

function isTask(task) {
  return Boolean(
    task &&
    typeof task === 'object' &&
    typeof task._id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.status === 'string' &&
    typeof task.priority === 'string'
  );
}

export function validateTaskList(result) {
  const data = validateEnvelope(result);
  if (!Array.isArray(data) || data.some((task) => !isTask(task))) {
    throw new Error('The server returned an invalid task list.');
  }
  return data;
}

export function validateTask(result) {
  const data = validateEnvelope(result);
  if (!isTask(data)) {
    throw new Error('The server returned an invalid task.');
  }
  return data;
}

export function validateStats(result) {
  const data = validateEnvelope(result);
  const numericFields = ['total', 'pending', 'inProgress', 'completed', 'overdue', 'completionRate'];
  if (
    !data ||
    typeof data !== 'object' ||
    numericFields.some((field) => typeof data[field] !== 'number') ||
    !data.byPriority ||
    typeof data.byPriority !== 'object' ||
    ['High', 'Medium', 'Low'].some((priority) => typeof data.byPriority[priority] !== 'number')
  ) {
    throw new Error('The server returned invalid dashboard statistics.');
  }
  return data;
}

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
  return validateTaskList(result);
}

/**
 * Fetches summary statistics computed by the backend from MongoDB.
 */
export async function fetchTaskStats() {
  const result = await request('/tasks/stats');
  return validateStats(result);
}

/**
 * Creates a new task in MongoDB via POST /api/tasks.
 */
export async function createTask(payload) {
  const result = await request('/tasks', {
    method: 'POST',
    body: payload,
  });
  return validateTask(result);
}

/**
 * Updates an existing task via PUT /api/tasks/:id.
 */
export async function updateTask(id, payload) {
  const result = await request(`/tasks/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return validateTask(result);
}

/**
 * Deletes a task via DELETE /api/tasks/:id.
 */
export async function deleteTask(id) {
  const result = await request(`/tasks/${id}`, {
    method: 'DELETE',
  });
  return validateEnvelope(result);
}
