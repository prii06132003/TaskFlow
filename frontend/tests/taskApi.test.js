import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEnvelope,
  validateTaskList,
  validateTask,
  validateStats,
} from '../src/services/taskApi.js';

test('validateEnvelope rejects missing or invalid envelopes', () => {
  assert.throws(() => validateEnvelope(null), /invalid response/);
  assert.throws(() => validateEnvelope({ tasks: [] }), /missing data/);
  assert.deepEqual(validateEnvelope({ data: [] }), []);
});

test('validateTaskList accepts a task array and rejects malformed tasks', () => {
  const task = {
    _id: 'task-1',
    title: 'Ship frontend',
    status: 'Pending',
    priority: 'High',
  };
  assert.deepEqual(validateTaskList({ data: [task] }), [task]);
  assert.throws(
    () => validateTaskList({ data: [{ _id: 'task-1', title: 'Missing fields' }] }),
    /invalid task list/
  );
  assert.throws(() => validateTaskList({ data: {} }), /invalid task list/);
});

test('validateTask accepts a task object and rejects malformed task data', () => {
  const task = {
    _id: 'task-1',
    title: 'Ship frontend',
    status: 'In Progress',
    priority: 'Medium',
  };
  assert.deepEqual(validateTask({ data: task }), task);
  assert.throws(() => validateTask({ data: { title: 'Incomplete' } }), /invalid task/);
});

test('validateStats accepts complete numeric statistics', () => {
  const stats = {
    total: 4,
    pending: 1,
    inProgress: 1,
    completed: 2,
    overdue: 0,
    completionRate: 50,
    byPriority: { High: 1, Medium: 2, Low: 1 },
  };
  assert.deepEqual(validateStats({ data: stats }), stats);
  assert.throws(
    () => validateStats({ data: { ...stats, total: '4' } }),
    /invalid dashboard statistics/
  );
  assert.throws(() => validateStats({ data: {} }), /invalid dashboard statistics/);
});
