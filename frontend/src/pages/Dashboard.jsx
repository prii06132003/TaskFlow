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
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [apiStatus, setApiStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  // Filter & sort state (sent to backend API as query params)
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [refreshTick, setRefreshTick] = useState(0);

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

  // Load tasks + statistics from the REST API whenever filters or refreshTick change
  useEffect(() => {
    let isCancelled = false;

    async function loadDashboard() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const [taskList, taskStats] = await Promise.all([
          fetchTasks({
            search: debouncedSearch,
            status: statusFilter,
            priority: priorityFilter,
            sort: sortBy,
          }),
          fetchTaskStats(),
        ]);

        if (isCancelled) return;
        setTasks(taskList);
        setStats(taskStats || EMPTY_STATS);
        setApiStatus('connected');
      } catch (error) {
        if (isCancelled) return;
        setErrorMessage(error.message || 'Failed to load tasks from server.');
        setApiStatus('error');
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadDashboard();

    return () => {
      isCancelled = true;
    };
  }, [debouncedSearch, statusFilter, priorityFilter, sortBy, refreshTick]);

  const refreshData = useCallback(() => {
    setRefreshTick((tick) => tick + 1);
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
    setErrorMessage('');
    try {
      await updateTask(taskToUpdate._id, { status: nextStatus });
      setNotice(`Status updated to "${nextStatus}".`);
      refreshData();
    } catch (error) {
      setErrorMessage(error.message || 'Could not update task status.');
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setErrorMessage('');

    try {
      await deleteTask(taskToDelete._id);
      setTaskToDelete(null);
      setNotice('Task deleted successfully.');
      refreshData();
    } catch (error) {
      setTaskToDelete(null);
      setErrorMessage(error.message || 'Could not delete task.');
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

        {errorMessage && (
          <div className="alert alert-error alert-with-action" role="alert">
            <span>{errorMessage}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshData}>
              Retry
            </button>
          </div>
        )}

        <StatsCards stats={stats} />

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
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          onEdit={openEditModal}
          onDelete={setTaskToDelete}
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
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default Dashboard;
