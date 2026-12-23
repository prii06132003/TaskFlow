function StatsCards({ stats, isLoading = false, errorMessage = '', onRetry }) {
  if (errorMessage) {
    return (
      <section className="stats-section" aria-label="Task statistics">
        <div className="empty-state" role="alert">
          <h3 className="empty-title">Could not load statistics</h3>
          <p className="empty-text">{errorMessage}</p>
          {onRetry && (
            <button type="button" className="btn btn-secondary" onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="stats-section" aria-label="Loading task statistics" aria-busy="true">
        <div className="stats-grid">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="stat-card" aria-hidden="true">
              <div className="skeleton skeleton-pill" />
              <div className="skeleton skeleton-title" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const cards = [
    { label: 'Total Tasks', value: stats.total, tone: 'total', hint: 'All tracked items' },
    { label: 'Pending', value: stats.pending, tone: 'pending', hint: 'Waiting to start' },
    { label: 'In Progress', value: stats.inProgress, tone: 'progress', hint: 'Currently active' },
    { label: 'Completed', value: stats.completed, tone: 'completed', hint: 'Finished tasks' },
    { label: 'Overdue', value: stats.overdue, tone: 'overdue', hint: 'Past deadline' },
  ];

  return (
    <section className="stats-section" aria-label="Task statistics">
      <div className="stats-grid">
        {cards.map((card) => (
          <article key={card.label} className={`stat-card stat-card--${card.tone}`}>
            <span className="stat-label">{card.label}</span>
            <strong className="stat-value">{card.value}</strong>
            <span className="stat-hint">{card.hint}</span>
          </article>
        ))}
      </div>

      <div className="progress-panel">
        <div className="progress-panel-header">
          <div>
            <h2 className="progress-title">Overall Progress</h2>
            <p className="progress-subtitle">
              {stats.completed} of {stats.total} task{stats.total === 1 ? '' : 's'} completed
            </p>
          </div>
          <span className="progress-percent">{stats.completionRate}%</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={stats.completionRate}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Task completion rate"
        >
          <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
        </div>

        <div className="priority-summary">
          <span className="priority-pill-summary priority-pill-summary--high">
            High: {stats.byPriority?.High ?? 0}
          </span>
          <span className="priority-pill-summary priority-pill-summary--medium">
            Medium: {stats.byPriority?.Medium ?? 0}
          </span>
          <span className="priority-pill-summary priority-pill-summary--low">
            Low: {stats.byPriority?.Low ?? 0}
          </span>
        </div>
      </div>
    </section>
  );
}

export default StatsCards;
