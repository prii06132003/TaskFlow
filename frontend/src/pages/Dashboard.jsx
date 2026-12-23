import { useCallback, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import StatsCards from '../components/StatsCards.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import {
  fetchTasks,
  fetchTaskStats,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskApi.js';

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
  completionRate: 0,
  byPriority: { High: 0, Medium: 0, Low: 0 },
};

/**
 * Main TaskFlow Dashboard page.
 * Communicates directly with the Express + MongoDB REST API via src/services/taskApi.js.
 */
function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);

  // Network & UI status
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState('');
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [apiStatus, setApiStatus] = useState('loading');
  const [notice, setNotice] = useState('');
  const [statusError, setStatusError] = useState('');
  const [statusRetry, setStatusRetry] = useState(null);
  const [pendingStatusTaskId, setPendingStatusTaskId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  // Filter & sort state (sent to backend API as query params)
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [refreshTick, setRefreshTick] = useState(0);
  const [statsRefreshTick, setStatsRefreshTick] = useState(0);

  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Wait 300ms after user stops typing before querying the backend
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Auto-hide success feedback banner after 3 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Load tasks independently whenever filters or refreshTick change
  useEffect(() => {
    let isCancelled = false;

    async function loadTasks() {
      setIsTasksLoading(true);
      setTasksError('');

      try {
        const taskList = await fetchTasks({
          search: debouncedSearch,
          status: statusFilter,
          priority: priorityFilter,
          sort: sortBy,
        });
        if (isCancelled) return;
        setTasks(taskList);
        setApiStatus('connected');
      } catch (error) {
        if (isCancelled) return;
        setTasksError(error.message || 'Failed to load tasks from server.');
        setApiStatus('error');
      } finally {
        if (!isCancelled) setIsTasksLoading(false);
      }
    }

    loadTasks();

    return () => {
      isCancelled = true;
    };
  }, [debouncedSearch, statusFilter, priorityFilter, sortBy, refreshTick]);

  // Load dashboard statistics independently from task filtering
  useEffect(() => {
    let isCancelled = false;

    async function loadStats() {
      setIsStatsLoading(true);
      setStatsError('');
      try {
        const taskStats = await fetchTaskStats();
        if (isCancelled) return;
        setStats(taskStats);
      } catch (error) {
        if (isCancelled) return;
        setStatsError(error.message || 'Failed to load dashboard statistics.');
      } finally {
        if (!isCancelled) setIsStatsLoading(false);
      }
    }

    loadStats();
    return () => {
      isCancelled = true;
    };
  }, [statsRefreshTick]);

  const refreshData = useCallback(() => {
    setRefreshTick((tick) => tick + 1);
    setStatsRefreshTick((tick) => tick + 1);
  }, []);

  const retryTasks = useCallback(() => {
    setRefreshTick((tick) => tick + 1);
  }, []);

  const retryStats = useCallback(() => {
    setStatsRefreshTick((tick) => tick + 1);
  }, []);

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All' || sortBy !== 'newest';

  function openCreateModal() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setIsFormOpen(false);
    setEditingTask(null);
  }

  function openDeleteModal(task) {
    setDeleteError('');
    setTaskToDelete(task);
  }

  function closeDeleteModal() {
    if (isDeleting) return;
    setDeleteError('');
    setTaskToDelete(null);
  }

  async function handleSaveTask(payload) {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setNotice('Task updated successfully.');
      } else {
        await createTask(payload);
        setNotice('Task created successfully.');
      }
      closeFormModal();
      refreshData();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickStatusChange(taskToUpdate, nextStatus) {
    setStatusError('');
    setStatusRetry(null);
    setPendingStatusTaskId(taskToUpdate._id);
    try {
      await updateTask(taskToUpdate._id, { status: nextStatus });
      setNotice(`Status updated to "${nextStatus}".`);
      refreshData();
    } catch (error) {
      setStatusError(error.message || 'Could not update task status.');
      setStatusRetry({ task: taskToUpdate, nextStatus });
    } finally {
      setPendingStatusTaskId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      await deleteTask(taskToDelete._id);
      setTaskToDelete(null);
      setNotice('Task deleted successfully.');
      refreshData();
    } catch (error) {
      setDeleteError(error.message || 'Could not delete task.');
    } finally {
      setIsDeleting(false);
    }
  }

  function handleResetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('newest');
  }

  return (
    <div className="app-shell">
      <Header onCreateTask={openCreateModal} apiStatus={apiStatus} />

      <main className="container main-content">
        {notice && (
          <div className="alert alert-success" role="status">
            {notice}
          </div>
        )}

        {statusError && (
          <div className="alert alert-error alert-with-action" role="alert">
            <span>{statusError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => statusRetry && handleQuickStatusChange(statusRetry.task, statusRetry.nextStatus)}
              disabled={!statusRetry || pendingStatusTaskId !== null}
            >
              Retry
            </button>
          </div>
        )}

        <StatsCards
          stats={stats}
          isLoading={isStatsLoading}
          errorMessage={statsError}
          onRetry={retryStats}
        />

        <TaskFilters
          search={search}
          status={statusFilter}
          priority={priorityFilter}
          sort={sortBy}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onSortChange={setSortBy}
          onReset={handleResetFilters}
        />

        <TaskList
          tasks={tasks}
          isLoading={isTasksLoading}
          errorMessage={tasksError}
          onRetry={retryTasks}
          pendingStatusTaskId={pendingStatusTaskId}
          hasActiveFilters={hasActiveFilters}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
          onStatusChange={handleQuickStatusChange}
          onCreateTask={openCreateModal}
          onResetFilters={handleResetFilters}
        />
      </main>

      <TaskFormModal
        isOpen={isFormOpen}
        task={editingTask}
        isSubmitting={isSubmitting}
        onClose={closeFormModal}
        onSubmit={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete this task?"
        message={
          taskToDelete
            ? `"${taskToDelete.title}" will be permanently removed.`
            : ''
        }
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default Dashboard;
