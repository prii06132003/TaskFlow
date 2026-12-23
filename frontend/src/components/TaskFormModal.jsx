import { useEffect, useRef, useState } from 'react';
import { toDateInputValue } from '../utils/taskHelpers.js';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Pending',
  deadline: '',
};

/**
 * Reusable modal form for BOTH creating a new task and editing an existing task.
 */
function TaskFormModal({ isOpen, task, isSubmitting = false, onClose, onSubmit }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const cardRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isEditMode = Boolean(task);

  // Sync form fields whenever modal opens or switches between create/edit
  useEffect(() => {
    if (!isOpen) return;

    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'Medium',
        status: task.status || 'Pending',
        deadline: toDateInputValue(task.deadline),
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setError('');
  }, [isOpen, task]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const focusTimer = window.setTimeout(() => {
      const firstControl = cardRef.current?.querySelector(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])'
      );
      firstControl?.focus();
    }, 0);
    return () => {
      window.clearTimeout(focusTimer);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  // Allow closing modal with Escape key and keep keyboard focus inside
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const controls = Array.from(cardRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) || []);
      if (controls.length === 0) {
        event.preventDefault();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();

    if (trimmedTitle.length < 2) {
      setError('Task title must be at least 2 characters long.');
      return;
    }

    if (trimmedTitle.length > 120) {
      setError('Task title cannot exceed 120 characters.');
      return;
    }

    if (formData.description.length > 500) {
      setError('Description cannot exceed 500 characters.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      deadline: formData.deadline ? formData.deadline : null,
    };

    try {
      await onSubmit(payload);
    } catch (submitError) {
      setError(submitError.message || 'Could not save task. Please try again.');
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={() => !isSubmitting && onClose()}
    >
      <div ref={cardRef} className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title" className="modal-title">
              {isEditMode ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="modal-subtitle">
              {isEditMode ? 'Update the details below and save your changes.' : 'Fill in the details to add a task to TaskFlow.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="task-title" className="form-label">
              Title <span className="required-mark">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              className="input"
              placeholder="e.g., Prepare REST API documentation"
              value={formData.title}
              onChange={handleChange}
              maxLength={120}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="task-description" className="form-label">
                Description
              </label>
              <span className="char-count">{formData.description.length}/500</span>
            </div>
            <textarea
              id="task-description"
              name="description"
              className="textarea"
              placeholder="Add helpful context, steps, or notes..."
              rows="3"
              value={formData.description}
              onChange={handleChange}
              maxLength={500}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-priority" className="form-label">
                Priority
              </label>
              <select
                id="task-priority"
                name="priority"
                className="select select-full"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status" className="form-label">
                Status
              </label>
              <select
                id="task-status"
                name="status"
                className="select select-full"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="task-deadline" className="form-label">
              Deadline (optional)
            </label>
            <input
              id="task-deadline"
              name="deadline"
              type="date"
              className="input"
              value={formData.deadline}
              onChange={handleChange}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskFormModal;
