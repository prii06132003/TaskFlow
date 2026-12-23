/**
 * Formats an ISO date string into a friendly display date (e.g., "Dec 31, 2026").
 */
export function formatDeadline(dateString) {
  if (!dateString) return 'No deadline';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Converts an ISO date string into YYYY-MM-DD format for HTML <input type="date">.
 */
export function toDateInputValue(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

/**
 * Returns true if a task has a past deadline and is not yet Completed.
 * Compares YYYY-MM-DD strings so tasks due today are never flagged overdue across timezones.
 */
export function isTaskOverdue(task) {
  if (!task.deadline || task.status === 'Completed') return false;
  const deadline = new Date(task.deadline);
  if (Number.isNaN(deadline.getTime())) return false;

  const deadlineKey = deadline.toISOString().split('T')[0];
  const now = new Date();
  const todayKey = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  return deadlineKey < todayKey;
}

/**
 * Converts status/priority labels into safe lowercase CSS class suffixes.
 */
export function toModifierClass(label) {
  return String(label || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/**
 * Computes summary stats from an array of tasks (used during Phase 6 preview).
 * In Phase 7, stats are fetched directly from GET /api/tasks/stats.
 */
export function computeTaskStats(tasks) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'Pending').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    pending,
    inProgress,
    completed,
    overdue,
    completionRate,
    byPriority: {
      High: tasks.filter((t) => t.priority === 'High').length,
      Medium: tasks.filter((t) => t.priority === 'Medium').length,
      Low: tasks.filter((t) => t.priority === 'Low').length,
    },
  };
}
