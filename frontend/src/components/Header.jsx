function Header({ onCreateTask, apiStatus = 'loading' }) {
  const statusLabels = {
    connected: 'API Connected',
    loading: 'Connecting...',
    error: 'Backend Offline',
  };

  return (
    <header className="app-header">
      <div className="container app-header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">TaskFlow</h1>
              <span className={`api-badge api-badge--${apiStatus}`}>
                <span className="api-dot" aria-hidden="true" />
                {statusLabels[apiStatus] || statusLabels.loading}
              </span>
            </div>
            <p className="brand-subtitle">Organize priorities, track deadlines, and stay on top of your work</p>
          </div>
        </div>

        <button type="button" className="btn btn-primary" onClick={onCreateTask}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
