import TaskCard from './TaskCard.jsx';

function TaskList({
  tasks,
  isLoading = false,
  errorMessage = '',
  onRetry,
  pendingStatusTaskId = null,
  hasActiveFilters,
  onEdit,
  onDelete,
  onStatusChange,
  onCreateTask,
  onResetFilters,
}) {
  if (isLoading) {
    return (
      <section aria-label="Loading tasks" aria-busy="true">
        <div className="task-list-meta">
          <span>Loading tasks from server...</span>
        </div>
        <div className="task-grid">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton-card">
              <div className="skeleton-row">
                <div className="skeleton skeleton-pill" />
                <div className="skeleton skeleton-pill" />
              </div>
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text short" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <div className="empty-state" role="alert">
        <h3 className="empty-title">Could not load tasks</h3>
        <p className="empty-text">{errorMessage}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="3" />
            <path d="M8 10h8M8 14h5" />
          </svg>
        </div>
        <h3 className="empty-title">
          {hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}
        </h3>
        <p className="empty-text">
          {hasActiveFilters
            ? 'Try adjusting your search text or clearing the active filters.'
            : 'Create your first task to start tracking priorities and deadlines.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onCreateTask}>
            Create First Task
          </button>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Task list">
      <div className="task-list-meta">
        <span>
          Showing <strong>{tasks.length}</strong> task{tasks.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="task-grid">
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
            isStatusPending={pendingStatusTaskId === task._id}
          />
        ))}
      </div>
    </section>
  );
}

export default TaskList;
