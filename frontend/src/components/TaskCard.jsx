import { formatDeadline, isTaskOverdue, toModifierClass } from '../utils/taskHelpers.js';

function TaskCard({ task, onEdit, onDelete, onStatusChange, isStatusPending = false }) {
  const overdue = isTaskOverdue(task);
  const priorityClass = toModifierClass(task.priority);
  const statusClass = toModifierClass(task.status);
  const isCompleted = task.status === 'Completed';

  return (
    <article className={`task-card ${isCompleted ? 'task-card--completed' : ''}`}>
      <div className="task-card-top">
        <span className={`badge badge-priority badge-priority--${priorityClass}`}>
          {task.priority} Priority
        </span>

        <select
          className={`status-select status-select--${statusClass}`}
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          disabled={isStatusPending}
          aria-label={`Change status for ${task.title}`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="task-card-body">
        <h3 className={`task-title ${isCompleted ? 'task-title--done' : ''}`}>{task.title}</h3>
        <p className="task-description">
          {task.description ? task.description : 'No description added.'}
        </p>
      </div>

      <div className="task-card-footer">
        <div className={`task-deadline ${overdue ? 'task-deadline--overdue' : ''}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{formatDeadline(task.deadline)}</span>
          {overdue && <span className="overdue-tag">Overdue</span>}
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn icon-btn--danger"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
